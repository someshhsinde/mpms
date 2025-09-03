import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Alert, AlertDescription } from './ui/alert';
import { Users, Plus, Calendar as CalendarIcon, Clock, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const getStatusBadgeVariant = (status: Visitor['status']) => {
  switch (status) {
    case 'approved': return 'default';
    case 'scheduled': return 'secondary';
    case 'completed': return 'default';
    case 'denied': return 'destructive';
    case 'cancelled': return 'outline';
    default: return 'secondary';
  }
};

const getSecurityBadgeVariant = (status: Visitor['securityCheck']) => {
  switch (status) {
    case 'passed': return 'default';
    case 'pending': return 'secondary';
    case 'failed': return 'destructive';
    default: return 'secondary';
  }
};

interface Visitor {
  id: string;
  name: string;
  phone: string;
  email: string;
  idNumber: string;
  relationship: string;
  inmateId: string;
  inmateName: string;
  visitDate: string;
  visitTime: string;
  duration: number;
  status: 'scheduled' | 'approved' | 'denied' | 'completed' | 'cancelled';
  securityCheck: 'pending' | 'passed' | 'failed';
  notes?: string;
  createdAt: string;
}

export const VisitorManagement: React.FC = () => {
  const { hasPermission } = useAuth();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<Date>();

  // Mock data for demonstration
  useEffect(() => {
    const mockVisitors: Visitor[] = [
      {
        id: 'V001',
        name: 'Sarah Johnson',
        phone: '(555) 123-4567',
        email: 'sarah.johnson@email.com',
        idNumber: 'DL123456789',
        relationship: 'Spouse',
        inmateId: 'INM-2024-001',
        inmateName: 'John Johnson',
        visitDate: '2024-08-31',
        visitTime: '14:00',
        duration: 60,
        status: 'approved',
        securityCheck: 'passed',
        createdAt: '2024-08-28T10:00:00Z'
      },
      {
        id: 'V002',
        name: 'Michael Brown',
        phone: '(555) 987-6543',
        email: 'michael.brown@email.com',
        idNumber: 'DL987654321',
        relationship: 'Brother',
        inmateId: 'INM-2024-002',
        inmateName: 'David Brown',
        visitDate: '2024-08-31',
        visitTime: '15:30',
        duration: 45,
        status: 'scheduled',
        securityCheck: 'pending',
        createdAt: '2024-08-29T14:30:00Z'
      },
      {
        id: 'V003',
        name: 'Lisa Wilson',
        phone: '(555) 456-7890',
        email: 'lisa.wilson@email.com',
        idNumber: 'DL456789123',
        relationship: 'Mother',
        inmateId: 'INM-2024-003',
        inmateName: 'Robert Wilson',
        visitDate: '2024-09-01',
        visitTime: '10:00',
        duration: 90,
        status: 'approved',
        securityCheck: 'passed',
        createdAt: '2024-08-27T09:15:00Z'
      },
    ];
    setVisitors(mockVisitors);
  }, []);

  const handleStatusUpdate = (visitorId: string, newStatus: Visitor['status']) => {
    setVisitors(prev => prev.map(visitor => 
      visitor.id === visitorId ? { ...visitor, status: newStatus } : visitor
    ));
    toast.success(`Visit status updated to ${newStatus}`);
  };

  const handleSecurityCheckUpdate = (visitorId: string, securityStatus: Visitor['securityCheck']) => {
    setVisitors(prev => prev.map(visitor => 
      visitor.id === visitorId ? { ...visitor, securityCheck: securityStatus } : visitor
    ));
    toast.success(`Security check updated to ${securityStatus}`);
  };

  const filteredVisitors = visitors.filter(visitor => {
    const matchesSearch = visitor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         visitor.inmateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         visitor.id.includes(searchTerm);
    const matchesStatus = statusFilter === 'all' || visitor.status === statusFilter;
    const matchesDate = !selectedDate || visitor.visitDate === selectedDate.toISOString().split('T')[0];
    return matchesSearch && matchesStatus && matchesDate;
  });



  const todaysVisits = visitors.filter(v => v.visitDate === new Date().toISOString().split('T')[0]);
  const pendingApprovals = visitors.filter(v => v.status === 'scheduled');

  if (!hasPermission('manage_visitors')) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Access Denied
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertDescription>
              You don't have permission to access visitor management.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Visitor Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="visits" className="space-y-6">
            <TabsList>
              <TabsTrigger value="visits">All Visits</TabsTrigger>
              <TabsTrigger value="pending">Pending Approval ({pendingApprovals.length})</TabsTrigger>
              <TabsTrigger value="today">Today's Visits ({todaysVisits.length})</TabsTrigger>
              <TabsTrigger value="schedule">Schedule New Visit</TabsTrigger>
            </TabsList>

            <TabsContent value="visits" className="space-y-4">
              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{visitors.length}</div>
                    <p className="text-xs text-muted-foreground">Total Visits</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{todaysVisits.length}</div>
                    <p className="text-xs text-muted-foreground">Today's Visits</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{pendingApprovals.length}</div>
                    <p className="text-xs text-muted-foreground">Pending Approval</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{visitors.filter(v => v.status === 'approved').length}</div>
                    <p className="text-xs text-muted-foreground">Approved</p>
                  </CardContent>
                </Card>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search visitors or inmates..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <div className="w-full sm:w-48">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="denied">Denied</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? format(selectedDate, 'PPP') : 'Filter by date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      initialFocus
                    />
                    <div className="p-3 border-t">
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setSelectedDate(undefined)}
                      >
                        Clear Filter
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

              {/* Visits Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Visitor</TableHead>
                      <TableHead>Inmate</TableHead>
                      <TableHead>Date & Time</TableHead>
                      <TableHead>Duration</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Security Check</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredVisitors.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          No visits found
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredVisitors.map((visitor) => (
                        <TableRow key={visitor.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{visitor.name}</div>
                              <div className="text-sm text-muted-foreground">{visitor.relationship}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className="font-medium">{visitor.inmateName}</div>
                              <div className="text-sm text-muted-foreground">{visitor.inmateId}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div>{format(new Date(visitor.visitDate), 'MMM dd, yyyy')}</div>
                              <div className="text-sm text-muted-foreground">{visitor.visitTime}</div>
                            </div>
                          </TableCell>
                          <TableCell>{visitor.duration} min</TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(visitor.status)}>
                              {visitor.status.charAt(0).toUpperCase() + visitor.status.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getSecurityBadgeVariant(visitor.securityCheck)}>
                              {visitor.securityCheck.charAt(0).toUpperCase() + visitor.securityCheck.slice(1)}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex gap-2 justify-end">
                              {visitor.status === 'scheduled' && (
                                <>
                                  <Button
                                    size="sm"
                                    onClick={() => handleStatusUpdate(visitor.id, 'approved')}
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="destructive"
                                    onClick={() => handleStatusUpdate(visitor.id, 'denied')}
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </Button>
                                </>
                              )}
                              {visitor.securityCheck === 'pending' && (
                                <Select
                                  onValueChange={(value: Visitor['securityCheck']) => 
                                    handleSecurityCheckUpdate(visitor.id, value)
                                  }
                                >
                                  <SelectTrigger className="w-24">
                                    <SelectValue placeholder="Security" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="passed">Pass</SelectItem>
                                    <SelectItem value="failed">Fail</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="pending">
              <PendingApprovals 
                visitors={pendingApprovals}
                onStatusUpdate={handleStatusUpdate}
                onSecurityUpdate={handleSecurityCheckUpdate}
              />
            </TabsContent>

            <TabsContent value="today">
              <TodaysVisits visitors={todaysVisits} />
            </TabsContent>

            <TabsContent value="schedule">
              <ScheduleVisitForm onSchedule={(visitor) => {
                setVisitors(prev => [...prev, visitor]);
                toast.success('Visit scheduled successfully');
              }} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

// Additional components for different tabs
const PendingApprovals: React.FC<{
  visitors: Visitor[];
  onStatusUpdate: (id: string, status: Visitor['status']) => void;
  onSecurityUpdate: (id: string, status: Visitor['securityCheck']) => void;
}> = ({ visitors, onStatusUpdate, onSecurityUpdate }) => (
  <div className="space-y-4">
    {visitors.length === 0 ? (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>No pending approvals at this time.</AlertDescription>
      </Alert>
    ) : (
      visitors.map((visitor) => (
        <Card key={visitor.id}>
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <h3 className="font-medium">{visitor.name} visiting {visitor.inmateName}</h3>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(visitor.visitDate), 'PPP')} at {visitor.visitTime} ({visitor.duration} minutes)
                </p>
                <p className="text-sm">Relationship: {visitor.relationship}</p>
                <p className="text-sm">ID: {visitor.idNumber}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => onStatusUpdate(visitor.id, 'approved')}
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onStatusUpdate(visitor.id, 'denied')}
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Deny
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))
    )}
  </div>
);

const TodaysVisits: React.FC<{ visitors: Visitor[] }> = ({ visitors }) => (
  <div className="space-y-4">
    {visitors.length === 0 ? (
      <Alert>
        <CalendarIcon className="h-4 w-4" />
        <AlertDescription>No visits scheduled for today.</AlertDescription>
      </Alert>
    ) : (
      <div className="grid gap-4">
        {visitors.map((visitor) => (
          <Card key={visitor.id}>
            <CardContent className="p-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-medium">{visitor.name} → {visitor.inmateName}</h3>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {visitor.visitTime} ({visitor.duration} min)
                    </span>
                    <Badge variant={getStatusBadgeVariant(visitor.status)}>
                      {visitor.status}
                    </Badge>
                  </div>
                </div>
                <Badge variant={getSecurityBadgeVariant(visitor.securityCheck)}>
                  Security: {visitor.securityCheck}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )}
  </div>
);

const ScheduleVisitForm: React.FC<{ onSchedule: (visitor: Visitor) => void }> = ({ onSchedule }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    idNumber: '',
    relationship: '',
    inmateId: '',
    inmateName: '',
    visitDate: '',
    visitTime: '',
    duration: 60,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newVisitor: Visitor = {
      id: `V${Date.now()}`,
      ...formData,
      status: 'scheduled',
      securityCheck: 'pending',
      createdAt: new Date().toISOString(),
    };
    onSchedule(newVisitor);
    setFormData({
      name: '',
      phone: '',
      email: '',
      idNumber: '',
      relationship: '',
      inmateId: '',
      inmateName: '',
      visitDate: '',
      visitTime: '',
      duration: 60,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Schedule New Visit</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Visitor Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="idNumber">ID Number</Label>
              <Input
                id="idNumber"
                value={formData.idNumber}
                onChange={(e) => setFormData(prev => ({ ...prev, idNumber: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="relationship">Relationship</Label>
              <Select 
                value={formData.relationship} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, relationship: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select relationship" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="spouse">Spouse</SelectItem>
                  <SelectItem value="parent">Parent</SelectItem>
                  <SelectItem value="child">Child</SelectItem>
                  <SelectItem value="sibling">Sibling</SelectItem>
                  <SelectItem value="friend">Friend</SelectItem>
                  <SelectItem value="lawyer">Lawyer</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="inmateId">Inmate ID</Label>
              <Input
                id="inmateId"
                value={formData.inmateId}
                onChange={(e) => setFormData(prev => ({ ...prev, inmateId: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inmateName">Inmate Name</Label>
              <Input
                id="inmateName"
                value={formData.inmateName}
                onChange={(e) => setFormData(prev => ({ ...prev, inmateName: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="visitDate">Visit Date</Label>
              <Input
                id="visitDate"
                type="date"
                value={formData.visitDate}
                onChange={(e) => setFormData(prev => ({ ...prev, visitDate: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="visitTime">Visit Time</Label>
              <Input
                id="visitTime"
                type="time"
                value={formData.visitTime}
                onChange={(e) => setFormData(prev => ({ ...prev, visitTime: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Select 
                value={formData.duration.toString()} 
                onValueChange={(value) => setFormData(prev => ({ ...prev, duration: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="90">1.5 hours</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button type="submit" className="w-full">
            Schedule Visit
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};