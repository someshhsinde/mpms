import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import { 
  Users, Plus, Edit, Trash2, Shield, Clock, Calendar, 
  MapPin, Phone, Mail, Award, TrendingUp, AlertTriangle,
  CheckCircle, XCircle, BarChart, UserCheck, UserX, Star, Settings
} from 'lucide-react';
import { api } from '../utils/api';

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  shift: string;
  status: 'active' | 'on-leave' | 'suspended' | 'off-duty';
  joinDate: string;
  performance: number;
  certifications: string[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  attendance: {
    present: number;
    absent: number;
    late: number;
  };
  avatar?: string;
}

export function StaffManagement() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Form state for new staff
  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    phone: '',
    role: '',
    department: '',
    shift: 'day'
  });

  useEffect(() => {
    loadStaffData();
  }, []);

  const loadStaffData = async () => {
    try {
      setLoading(true);
      // Mock data for demonstration
      const mockStaff: StaffMember[] = [
        {
          id: '1',
          name: 'Captain James Rodriguez',
          email: 'j.rodriguez@prison.gov',
          phone: '+1 234-567-8901',
          role: 'Security Captain',
          department: 'Security',
          shift: 'Day Shift',
          status: 'active',
          joinDate: '2019-03-15',
          performance: 92,
          certifications: ['Crisis Management', 'First Aid', 'Firearms'],
          emergencyContact: {
            name: 'Maria Rodriguez',
            phone: '+1 234-567-8902',
            relationship: 'Spouse'
          },
          attendance: {
            present: 245,
            absent: 5,
            late: 3
          }
        },
        {
          id: '2',
          name: 'Dr. Sarah Chen',
          email: 's.chen@prison.gov',
          phone: '+1 234-567-8903',
          role: 'Chief Medical Officer',
          department: 'Medical',
          shift: 'On-Call',
          status: 'active',
          joinDate: '2020-01-10',
          performance: 95,
          certifications: ['Medical License', 'Emergency Medicine', 'Psychiatry'],
          emergencyContact: {
            name: 'Michael Chen',
            phone: '+1 234-567-8904',
            relationship: 'Brother'
          },
          attendance: {
            present: 230,
            absent: 10,
            late: 5
          }
        },
        {
          id: '3',
          name: 'Officer Mike Johnson',
          email: 'm.johnson@prison.gov',
          phone: '+1 234-567-8905',
          role: 'Correctional Officer',
          department: 'Security',
          shift: 'Night Shift',
          status: 'active',
          joinDate: '2021-06-20',
          performance: 88,
          certifications: ['Basic Security', 'CPR'],
          emergencyContact: {
            name: 'Linda Johnson',
            phone: '+1 234-567-8906',
            relationship: 'Mother'
          },
          attendance: {
            present: 180,
            absent: 3,
            late: 7
          }
        },
        {
          id: '4',
          name: 'Lisa Anderson',
          email: 'l.anderson@prison.gov',
          phone: '+1 234-567-8907',
          role: 'Administrative Manager',
          department: 'Administration',
          shift: 'Day Shift',
          status: 'on-leave',
          joinDate: '2018-11-05',
          performance: 90,
          certifications: ['Management', 'HR Certification'],
          emergencyContact: {
            name: 'John Anderson',
            phone: '+1 234-567-8908',
            relationship: 'Spouse'
          },
          attendance: {
            present: 260,
            absent: 15,
            late: 2
          }
        }
      ];
      setStaff(mockStaff);
    } catch (error) {
      console.error('Error loading staff data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddStaff = async () => {
    try {
      const staffMember: StaffMember = {
        id: Date.now().toString(),
        ...newStaff,
        status: 'active',
        joinDate: new Date().toISOString().split('T')[0],
        performance: 0,
        certifications: [],
        emergencyContact: {
          name: '',
          phone: '',
          relationship: ''
        },
        attendance: {
          present: 0,
          absent: 0,
          late: 0
        }
      };
      
      setStaff(prev => [...prev, staffMember]);
      setShowAddDialog(false);
      setNewStaff({
        name: '',
        email: '',
        phone: '',
        role: '',
        department: '',
        shift: 'day'
      });
    } catch (error) {
      console.error('Error adding staff member:', error);
    }
  };

  const handleDeleteStaff = (id: string) => {
    setStaff(prev => prev.filter(s => s.id !== id));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'secondary';
      case 'on-leave': return 'outline';
      case 'suspended': return 'destructive';
      case 'off-duty': return 'default';
      default: return 'outline';
    }
  };

  const filteredStaff = staff.filter(member => {
    const matchesDepartment = filterDepartment === 'all' || member.department === filterDepartment;
    const matchesStatus = filterStatus === 'all' || member.status === filterStatus;
    const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         member.role.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDepartment && matchesStatus && matchesSearch;
  });

  // Calculate department statistics
  const departmentStats = {
    security: staff.filter(s => s.department === 'Security').length,
    medical: staff.filter(s => s.department === 'Medical').length,
    administration: staff.filter(s => s.department === 'Administration').length,
    maintenance: staff.filter(s => s.department === 'Maintenance').length
  };

  const activeStaff = staff.filter(s => s.status === 'active').length;
  const avgPerformance = staff.reduce((acc, s) => acc + s.performance, 0) / staff.length || 0;

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-medium">Staff Management</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-20 bg-muted rounded"></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Staff Management</h1>
          <p className="text-muted-foreground">Manage prison staff, shifts, and performance</p>
        </div>
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Staff Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, email: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={newStaff.phone}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, phone: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <Input
                  id="role"
                  value={newStaff.role}
                  onChange={(e) => setNewStaff(prev => ({ ...prev, role: e.target.value }))}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Select value={newStaff.department} onValueChange={(value) => setNewStaff(prev => ({ ...prev, department: value }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Security">Security</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                    <SelectItem value="Administration">Administration</SelectItem>
                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shift">Shift</Label>
                <Select value={newStaff.shift} onValueChange={(value) => setNewStaff(prev => ({ ...prev, shift: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Day Shift</SelectItem>
                    <SelectItem value="night">Night Shift</SelectItem>
                    <SelectItem value="swing">Swing Shift</SelectItem>
                    <SelectItem value="on-call">On-Call</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddStaff}>
                Add Staff Member
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Staff</p>
              <p className="text-2xl font-medium">{staff.length}</p>
              <p className="text-xs text-green-500 mt-1">+5% from last month</p>
            </div>
            <Users className="h-8 w-8 text-primary opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Active Staff</p>
              <p className="text-2xl font-medium">{activeStaff}</p>
              <p className="text-xs text-muted-foreground mt-1">{Math.round((activeStaff / staff.length) * 100)}% on duty</p>
            </div>
            <UserCheck className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Avg Performance</p>
              <p className="text-2xl font-medium">{avgPerformance.toFixed(1)}%</p>
              <p className="text-xs text-blue-500 mt-1">Above target</p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Departments</p>
              <p className="text-2xl font-medium">4</p>
              <p className="text-xs text-muted-foreground mt-1">All operational</p>
            </div>
            <Shield className="h-8 w-8 text-primary opacity-20" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <Input
            placeholder="Search staff..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
          <Select value={filterDepartment} onValueChange={setFilterDepartment}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Departments</SelectItem>
              <SelectItem value="Security">Security</SelectItem>
              <SelectItem value="Medical">Medical</SelectItem>
              <SelectItem value="Administration">Administration</SelectItem>
              <SelectItem value="Maintenance">Maintenance</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="on-leave">On Leave</SelectItem>
              <SelectItem value="suspended">Suspended</SelectItem>
              <SelectItem value="off-duty">Off Duty</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredStaff.map((member) => (
          <Card key={member.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={member.avatar} />
                    <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-base">{member.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{member.role}</p>
                  </div>
                </div>
                <Badge variant={getStatusColor(member.status)}>
                  {member.status}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Shield className="h-4 w-4" />
                  {member.department}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {member.shift}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  {member.email}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4" />
                  {member.phone}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Performance</span>
                  <span className="font-medium">{member.performance}%</span>
                </div>
                <Progress value={member.performance} className="h-2" />
              </div>

              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-1">
                  <Award className="h-4 w-4 text-yellow-500" />
                  <span>{member.certifications.length} Certifications</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>Since {new Date(member.joinDate).getFullYear()}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => setSelectedStaff(member)}
                  className="flex-1"
                >
                  <Edit className="h-4 w-4 mr-1" />
                  View Details
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => handleDeleteStaff(member.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Department Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Department Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <Shield className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <p className="text-2xl font-medium">{departmentStats.security}</p>
              <p className="text-sm text-muted-foreground">Security</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Plus className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-medium">{departmentStats.medical}</p>
              <p className="text-sm text-muted-foreground">Medical</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Users className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <p className="text-2xl font-medium">{departmentStats.administration}</p>
              <p className="text-sm text-muted-foreground">Administration</p>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <Settings className="h-8 w-8 text-orange-500 mx-auto mb-2" />
              <p className="text-2xl font-medium">{departmentStats.maintenance}</p>
              <p className="text-sm text-muted-foreground">Maintenance</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
