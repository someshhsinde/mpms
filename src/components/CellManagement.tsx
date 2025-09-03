import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { Progress } from './ui/progress';
import { Home, Users, Plus, ArrowRightLeft, AlertTriangle, CheckCircle, Building } from 'lucide-react';
import { toast } from 'sonner';

interface Cell {
  id: string;
  number: string;
  block: string;
  floor: number;
  capacity: number;
  currentOccupancy: number;
  status: 'available' | 'full' | 'maintenance' | 'isolated';
  security_level: 'minimum' | 'medium' | 'maximum';
  amenities: string[];
  lastInspection: string;
  inmates: Inmate[];
  notes?: string;
}

interface Inmate {
  id: string;
  name: string;
  inmateNumber: string;
  securityLevel: 'minimum' | 'medium' | 'maximum';
  cellId?: string;
  assignedDate?: string;
}

interface CellTransfer {
  id: string;
  inmateId: string;
  inmateName: string;
  fromCell: string;
  toCell: string;
  reason: string;
  requestedBy: string;
  requestDate: string;
  status: 'pending' | 'approved' | 'completed' | 'denied';
}

export const CellManagement: React.FC = () => {
  const { hasPermission } = useAuth();
  const [cells, setCells] = useState<Cell[]>([]);
  const [inmates, setInmates] = useState<Inmate[]>([]);
  const [transfers, setTransfers] = useState<CellTransfer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedBlock, setSelectedBlock] = useState<string>('all');
  const [selectedFloor, setSelectedFloor] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Mock data initialization
  useEffect(() => {
    const mockCells: Cell[] = [
      {
        id: 'C001',
        number: '101',
        block: 'A',
        floor: 1,
        capacity: 2,
        currentOccupancy: 2,
        status: 'full',
        security_level: 'medium',
        amenities: ['Toilet', 'Sink', 'Bed', 'Desk'],
        lastInspection: '2024-08-25',
        inmates: [
          { id: 'INM001', name: 'John Doe', inmateNumber: 'INM-2024-001', securityLevel: 'medium', cellId: 'C001' },
          { id: 'INM002', name: 'Mike Smith', inmateNumber: 'INM-2024-002', securityLevel: 'medium', cellId: 'C001' }
        ]
      },
      {
        id: 'C002',
        number: '102',
        block: 'A',
        floor: 1,
        capacity: 2,
        currentOccupancy: 1,
        status: 'available',
        security_level: 'medium',
        amenities: ['Toilet', 'Sink', 'Bed', 'Desk'],
        lastInspection: '2024-08-20',
        inmates: [
          { id: 'INM003', name: 'Robert Johnson', inmateNumber: 'INM-2024-003', securityLevel: 'medium', cellId: 'C002' }
        ]
      },
      {
        id: 'C003',
        number: '103',
        block: 'A',
        floor: 1,
        capacity: 1,
        currentOccupancy: 0,
        status: 'maintenance',
        security_level: 'maximum',
        amenities: ['Toilet', 'Sink', 'Bed'],
        lastInspection: '2024-08-15',
        inmates: [],
        notes: 'Plumbing repairs in progress'
      },
      {
        id: 'C004',
        number: '201',
        block: 'B',
        floor: 2,
        capacity: 2,
        currentOccupancy: 2,
        status: 'full',
        security_level: 'minimum',
        amenities: ['Toilet', 'Sink', 'Bed', 'Desk', 'TV'],
        lastInspection: '2024-08-28',
        inmates: [
          { id: 'INM004', name: 'David Wilson', inmateNumber: 'INM-2024-004', securityLevel: 'minimum', cellId: 'C004' },
          { id: 'INM005', name: 'James Brown', inmateNumber: 'INM-2024-005', securityLevel: 'minimum', cellId: 'C004' }
        ]
      },
    ];

    const mockTransfers: CellTransfer[] = [
      {
        id: 'T001',
        inmateId: 'INM003',
        inmateName: 'Robert Johnson',
        fromCell: 'C002',
        toCell: 'C004',
        reason: 'Security level adjustment',
        requestedBy: 'Officer Smith',
        requestDate: '2024-08-30',
        status: 'pending'
      }
    ];

    setCells(mockCells);
    setTransfers(mockTransfers);
  }, []);

  const filteredCells = cells.filter(cell => {
    const matchesBlock = selectedBlock === 'all' || cell.block === selectedBlock;
    const matchesFloor = selectedFloor === 'all' || cell.floor.toString() === selectedFloor;
    const matchesStatus = statusFilter === 'all' || cell.status === statusFilter;
    return matchesBlock && matchesFloor && matchesStatus;
  });

  const getStatusBadgeVariant = (status: Cell['status']) => {
    switch (status) {
      case 'available': return 'default';
      case 'full': return 'secondary';
      case 'maintenance': return 'destructive';
      case 'isolated': return 'outline';
      default: return 'secondary';
    }
  };

  const getSecurityLevelColor = (level: string) => {
    switch (level) {
      case 'minimum': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'maximum': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const handleCellStatusUpdate = (cellId: string, newStatus: Cell['status']) => {
    setCells(prev => prev.map(cell => 
      cell.id === cellId ? { ...cell, status: newStatus } : cell
    ));
    toast.success(`Cell status updated to ${newStatus}`);
  };

  const handleTransferRequest = (transfer: Omit<CellTransfer, 'id' | 'requestDate' | 'status'>) => {
    const newTransfer: CellTransfer = {
      ...transfer,
      id: `T${Date.now()}`,
      requestDate: new Date().toISOString().split('T')[0],
      status: 'pending'
    };
    setTransfers(prev => [...prev, newTransfer]);
    toast.success('Transfer request submitted');
  };

  const blocks = [...new Set(cells.map(cell => cell.block))];
  const floors = [...new Set(cells.map(cell => cell.floor.toString()))];
  const totalCells = cells.length;
  const availableCells = cells.filter(c => c.status === 'available').length;
  const occupancyRate = cells.reduce((acc, cell) => acc + cell.currentOccupancy, 0) / 
                       cells.reduce((acc, cell) => acc + cell.capacity, 0) * 100;

  if (!hasPermission('manage_system')) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="h-5 w-5" />
            Access Denied
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertDescription>
              You don't have permission to access cell management.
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
            <Home className="h-5 w-5" />
            Cell Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList>
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="cells">Cell Directory</TabsTrigger>
              <TabsTrigger value="transfers">Transfers ({transfers.filter(t => t.status === 'pending').length})</TabsTrigger>
              <TabsTrigger value="assignments">New Assignment</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              {/* Statistics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{totalCells}</div>
                    <p className="text-xs text-muted-foreground">Total Cells</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{availableCells}</div>
                    <p className="text-xs text-muted-foreground">Available Cells</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{occupancyRate.toFixed(1)}%</div>
                    <p className="text-xs text-muted-foreground">Occupancy Rate</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold">{cells.filter(c => c.status === 'maintenance').length}</div>
                    <p className="text-xs text-muted-foreground">In Maintenance</p>
                  </CardContent>
                </Card>
              </div>

              {/* Block Overview */}
              <div className="grid gap-4">
                <h3 className="text-lg font-medium">Block Overview</h3>
                {blocks.map(block => {
                  const blockCells = cells.filter(c => c.block === block);
                  const blockOccupancy = blockCells.reduce((acc, cell) => acc + cell.currentOccupancy, 0);
                  const blockCapacity = blockCells.reduce((acc, cell) => acc + cell.capacity, 0);
                  const blockOccupancyRate = (blockOccupancy / blockCapacity) * 100;

                  return (
                    <Card key={block}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-medium">Block {block}</h4>
                          <Badge variant="outline">{blockCells.length} cells</Badge>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Occupancy: {blockOccupancy}/{blockCapacity}</span>
                            <span>{blockOccupancyRate.toFixed(1)}%</span>
                          </div>
                          <Progress value={blockOccupancyRate} className="h-2" />
                          <div className="flex gap-2 text-xs">
                            <span className="text-green-600">
                              Available: {blockCells.filter(c => c.status === 'available').length}
                            </span>
                            <span className="text-red-600">
                              Maintenance: {blockCells.filter(c => c.status === 'maintenance').length}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="cells" className="space-y-4">
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Select value={selectedBlock} onValueChange={setSelectedBlock}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Blocks" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Blocks</SelectItem>
                    {blocks.map(block => (
                      <SelectItem key={block} value={block}>Block {block}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={selectedFloor} onValueChange={setSelectedFloor}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Floors" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Floors</SelectItem>
                    {floors.map(floor => (
                      <SelectItem key={floor} value={floor}>Floor {floor}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-48">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="full">Full</SelectItem>
                    <SelectItem value="maintenance">Maintenance</SelectItem>
                    <SelectItem value="isolated">Isolated</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Cells Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredCells.map((cell) => (
                  <Card key={cell.id} className="relative">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">Cell {cell.number}</CardTitle>
                          <p className="text-sm text-muted-foreground">
                            Block {cell.block}, Floor {cell.floor}
                          </p>
                        </div>
                        <Badge variant={getStatusBadgeVariant(cell.status)}>
                          {cell.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Occupancy</span>
                        <span className="text-sm font-medium">
                          {cell.currentOccupancy}/{cell.capacity}
                        </span>
                      </div>
                      
                      <Progress 
                        value={(cell.currentOccupancy / cell.capacity) * 100} 
                        className="h-2"
                      />
                      
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Security Level</span>
                          <span className={`font-medium ${getSecurityLevelColor(cell.security_level)}`}>
                            {cell.security_level.charAt(0).toUpperCase() + cell.security_level.slice(1)}
                          </span>
                        </div>
                        
                        <div className="text-xs text-muted-foreground">
                          Last Inspection: {new Date(cell.lastInspection).toLocaleDateString()}
                        </div>
                        
                        {cell.inmates.length > 0 && (
                          <div className="space-y-1">
                            <p className="text-xs font-medium">Current Inmates:</p>
                            {cell.inmates.map(inmate => (
                              <p key={inmate.id} className="text-xs text-muted-foreground">
                                {inmate.name} ({inmate.inmateNumber})
                              </p>
                            ))}
                          </div>
                        )}
                        
                        {cell.notes && (
                          <Alert>
                            <AlertTriangle className="h-3 w-3" />
                            <AlertDescription className="text-xs">
                              {cell.notes}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        {cell.status === 'maintenance' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleCellStatusUpdate(cell.id, 'available')}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Mark Available
                          </Button>
                        )}
                        {cell.status === 'available' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleCellStatusUpdate(cell.id, 'maintenance')}
                          >
                            <AlertTriangle className="h-4 w-4 mr-1" />
                            Maintenance
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="transfers">
              <TransferManagement 
                transfers={transfers}
                cells={cells}
                onTransferRequest={handleTransferRequest}
              />
            </TabsContent>

            <TabsContent value="assignments">
              <CellAssignment 
                cells={cells.filter(c => c.status === 'available' && c.currentOccupancy < c.capacity)}
                onAssignment={(assignment) => {
                  // Handle new assignment
                  toast.success('Inmate assigned to cell successfully');
                }}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

// Transfer Management Component
const TransferManagement: React.FC<{
  transfers: CellTransfer[];
  cells: Cell[];
  onTransferRequest: (transfer: Omit<CellTransfer, 'id' | 'requestDate' | 'status'>) => void;
}> = ({ transfers, cells, onTransferRequest }) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Cell Transfers</h3>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <ArrowRightLeft className="h-4 w-4 mr-2" />
              Request Transfer
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Cell Transfer</DialogTitle>
            </DialogHeader>
            <TransferRequestForm 
              cells={cells}
              onSubmit={(transfer) => {
                onTransferRequest(transfer);
                setIsDialogOpen(false);
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      {transfers.length === 0 ? (
        <Alert>
          <AlertDescription>No transfer requests at this time.</AlertDescription>
        </Alert>
      ) : (
        <div className="space-y-3">
          {transfers.map((transfer) => (
            <Card key={transfer.id}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <h4 className="font-medium">{transfer.inmateName}</h4>
                    <p className="text-sm text-muted-foreground">
                      From Cell {transfer.fromCell} → Cell {transfer.toCell}
                    </p>
                    <p className="text-sm">Reason: {transfer.reason}</p>
                    <p className="text-xs text-muted-foreground">
                      Requested by {transfer.requestedBy} on {new Date(transfer.requestDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={transfer.status === 'pending' ? 'secondary' : 'default'}>
                      {transfer.status}
                    </Badge>
                    {transfer.status === 'pending' && (
                      <>
                        <Button size="sm" variant="outline">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button size="sm" variant="destructive">
                          Deny
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

// Transfer Request Form
const TransferRequestForm: React.FC<{
  cells: Cell[];
  onSubmit: (transfer: Omit<CellTransfer, 'id' | 'requestDate' | 'status'>) => void;
}> = ({ cells, onSubmit }) => {
  const [formData, setFormData] = useState({
    inmateId: '',
    inmateName: '',
    fromCell: '',
    toCell: '',
    reason: '',
    requestedBy: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({
      inmateId: '',
      inmateName: '',
      fromCell: '',
      toCell: '',
      reason: '',
      requestedBy: ''
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          <Label htmlFor="inmateId">Inmate ID</Label>
          <Input
            id="inmateId"
            value={formData.inmateId}
            onChange={(e) => setFormData(prev => ({ ...prev, inmateId: e.target.value }))}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fromCell">From Cell</Label>
          <Select value={formData.fromCell} onValueChange={(value) => setFormData(prev => ({ ...prev, fromCell: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select current cell" />
            </SelectTrigger>
            <SelectContent>
              {cells.map(cell => (
                <SelectItem key={cell.id} value={cell.number}>
                  Cell {cell.number} (Block {cell.block})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="toCell">To Cell</Label>
          <Select value={formData.toCell} onValueChange={(value) => setFormData(prev => ({ ...prev, toCell: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select destination cell" />
            </SelectTrigger>
            <SelectContent>
              {cells.filter(c => c.status === 'available' && c.currentOccupancy < c.capacity).map(cell => (
                <SelectItem key={cell.id} value={cell.number}>
                  Cell {cell.number} (Block {cell.block}) - {cell.capacity - cell.currentOccupancy} available
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reason">Reason for Transfer</Label>
          <Select value={formData.reason} onValueChange={(value) => setFormData(prev => ({ ...prev, reason: value }))}>
            <SelectTrigger>
              <SelectValue placeholder="Select reason" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="security">Security Concerns</SelectItem>
              <SelectItem value="medical">Medical Needs</SelectItem>
              <SelectItem value="disciplinary">Disciplinary Action</SelectItem>
              <SelectItem value="overcrowding">Overcrowding</SelectItem>
              <SelectItem value="maintenance">Cell Maintenance</SelectItem>
              <SelectItem value="protection">Protective Custody</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="requestedBy">Requested By</Label>
          <Input
            id="requestedBy"
            value={formData.requestedBy}
            onChange={(e) => setFormData(prev => ({ ...prev, requestedBy: e.target.value }))}
            required
          />
        </div>
      </div>
      <Button type="submit" className="w-full">
        Submit Transfer Request
      </Button>
    </form>
  );
};

// Cell Assignment Component
const CellAssignment: React.FC<{
  cells: Cell[];
  onAssignment: (assignment: any) => void;
}> = ({ cells, onAssignment }) => {
  const [formData, setFormData] = useState({
    inmateId: '',
    inmateName: '',
    securityLevel: 'medium' as 'minimum' | 'medium' | 'maximum',
    cellId: ''
  });

  const availableCells = cells.filter(cell => 
    cell.currentOccupancy < cell.capacity && 
    cell.security_level === formData.securityLevel
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAssignment(formData);
    setFormData({
      inmateId: '',
      inmateName: '',
      securityLevel: 'medium',
      cellId: ''
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assign Inmate to Cell</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <Label htmlFor="inmateId">Inmate ID</Label>
              <Input
                id="inmateId"
                value={formData.inmateId}
                onChange={(e) => setFormData(prev => ({ ...prev, inmateId: e.target.value }))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="securityLevel">Security Level</Label>
              <Select 
                value={formData.securityLevel} 
                onValueChange={(value: 'minimum' | 'medium' | 'maximum') => 
                  setFormData(prev => ({ ...prev, securityLevel: value, cellId: '' }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimum">Minimum</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="maximum">Maximum</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cellId">Available Cells</Label>
              <Select value={formData.cellId} onValueChange={(value) => setFormData(prev => ({ ...prev, cellId: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select cell" />
                </SelectTrigger>
                <SelectContent>
                  {availableCells.map(cell => (
                    <SelectItem key={cell.id} value={cell.id}>
                      Cell {cell.number} (Block {cell.block}) - {cell.capacity - cell.currentOccupancy} spaces
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {availableCells.length === 0 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                No available cells for {formData.securityLevel} security level inmates.
              </AlertDescription>
            </Alert>
          )}
          
          <Button type="submit" className="w-full" disabled={!formData.cellId}>
            Assign to Cell
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};