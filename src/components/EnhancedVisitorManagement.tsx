import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './ui/dialog';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Users, 
  Plus, 
  Calendar as CalendarIcon, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Eye,
  Edit3,
  Trash2,
  Download,
  Upload,
  Filter,
  Search,
  UserCheck,
  UserX,
  Phone,
  Mail,
  MapPin,
  FileText,
  Settings
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { DynamicFormBuilder, EnhancedDataTable } from './DynamicFormBuilder';
import { AdvancedSearch, QuickSearch } from './AdvancedSearch';
import { BulkOperations } from './BulkOperations';
import { api } from '../utils/api';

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
  updatedAt?: string;
}

interface CustomField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'textarea' | 'email' | 'tel';
  module: string;
  required: boolean;
  options?: string[];
  defaultValue?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
  order: number;
  active: boolean;
}

export const EnhancedVisitorManagement: React.FC = () => {
  const { hasPermission } = useAuth();
  const [visitors, setVisitors] = useState<Visitor[]>([]);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [selectedVisitors, setSelectedVisitors] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'view'>('create');
  const [selectedVisitor, setSelectedVisitor] = useState<Visitor | null>(null);
  const [searchFilters, setSearchFilters] = useState<any[]>([]);

  // Built-in fields for visitors
  const builtInFields: CustomField[] = [
    {
      id: 'name',
      name: 'name',
      label: 'Visitor Name',
      type: 'text',
      module: 'visitors',
      required: true,
      order: 1,
      active: true
    },
    {
      id: 'phone',
      name: 'phone',
      label: 'Phone Number',
      type: 'tel',
      module: 'visitors',
      required: true,
      order: 2,
      active: true
    },
    {
      id: 'email',
      name: 'email',
      label: 'Email Address',
      type: 'email',
      module: 'visitors',
      required: true,
      order: 3,
      active: true
    },
    {
      id: 'idNumber',
      name: 'idNumber',
      label: 'ID Number',
      type: 'text',
      module: 'visitors',
      required: true,
      order: 4,
      active: true
    },
    {
      id: 'relationship',
      name: 'relationship',
      label: 'Relationship to Inmate',
      type: 'select',
      module: 'visitors',
      required: true,
      options: ['Spouse', 'Parent', 'Child', 'Sibling', 'Friend', 'Legal Counsel', 'Other'],
      order: 5,
      active: true
    },
    {
      id: 'inmateId',
      name: 'inmateId',
      label: 'Inmate ID',
      type: 'text',
      module: 'visitors',
      required: true,
      order: 6,
      active: true
    },
    {
      id: 'inmateName',
      name: 'inmateName',
      label: 'Inmate Name',
      type: 'text',
      module: 'visitors',
      required: true,
      order: 7,
      active: true
    },
    {
      id: 'visitDate',
      name: 'visitDate',
      label: 'Visit Date',
      type: 'date',
      module: 'visitors',
      required: true,
      order: 8,
      active: true
    },
    {
      id: 'visitTime',
      name: 'visitTime',
      label: 'Visit Time',
      type: 'text',
      module: 'visitors',
      required: true,
      order: 9,
      active: true
    },
    {
      id: 'duration',
      name: 'duration',
      label: 'Duration (minutes)',
      type: 'select',
      module: 'visitors',
      required: true,
      options: ['30', '45', '60', '90', '120'],
      defaultValue: '60',
      order: 10,
      active: true
    },
    {
      id: 'notes',
      name: 'notes',
      label: 'Notes',
      type: 'textarea',
      module: 'visitors',
      required: false,
      order: 11,
      active: true
    }
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [visitorsData, fieldsData] = await Promise.all([
        api.getVisitors?.() || Promise.resolve([]),
        api.getCustomFields?.() || Promise.resolve([])
      ]);

      setVisitors(visitorsData.length > 0 ? visitorsData : getMockVisitors());
      setCustomFields(fieldsData.filter(f => f.module === 'visitors' && f.active));
    } catch (error) {
      console.error('Error loading visitor data:', error);
      setVisitors(getMockVisitors());
    } finally {
      setLoading(false);
    }
  };

  const getMockVisitors = (): Visitor[] => [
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
      relationship: 'Sibling',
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
      relationship: 'Parent',
      inmateId: 'INM-2024-003',
      inmateName: 'Robert Wilson',
      visitDate: '2024-09-01',
      visitTime: '10:00',
      duration: 90,
      status: 'approved',
      securityCheck: 'passed',
      createdAt: '2024-08-27T09:15:00Z'
    }
  ];

  const handleFormSave = async (formData: any) => {
    try {
      if (formMode === 'create') {
        const newVisitor: Visitor = {
          id: `V${Date.now()}`,
          ...formData,
          status: 'scheduled',
          securityCheck: 'pending',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        if (api.createVisitor) {
          await api.createVisitor(newVisitor);
        }
        
        setVisitors(prev => [...prev, newVisitor]);
        toast.success('Visitor record created successfully');
      } else if (formMode === 'edit' && selectedVisitor) {
        const updatedVisitor = {
          ...selectedVisitor,
          ...formData,
          updatedAt: new Date().toISOString()
        };
        
        if (api.updateVisitor) {
          await api.updateVisitor(selectedVisitor.id, formData);
        }
        
        setVisitors(prev => prev.map(v => v.id === selectedVisitor.id ? updatedVisitor : v));
        toast.success('Visitor record updated successfully');
      }
      
      setShowFormDialog(false);
      setSelectedVisitor(null);
    } catch (error) {
      console.error('Error saving visitor:', error);
      toast.error('Failed to save visitor record');
    }
  };

  const handleBulkOperation = async (operationId: string, items: Visitor[], params?: Record<string, any>) => {
    try {
      switch (operationId) {
        case 'delete':
          setVisitors(prev => prev.filter(v => !items.some(item => item.id === v.id)));
          toast.success(`${items.length} visitors deleted`);
          break;
        case 'update_status':
          const newStatus = params?.status;
          if (newStatus) {
            setVisitors(prev => prev.map(v => 
              items.some(item => item.id === v.id) ? { ...v, status: newStatus } : v
            ));
            toast.success(`Status updated for ${items.length} visitors`);
          }
          break;
        case 'approve_all':
          setVisitors(prev => prev.map(v => 
            items.some(item => item.id === v.id) ? { ...v, status: 'approved' } : v
          ));
          toast.success(`${items.length} visitors approved`);
          break;
        default:
          toast.info(`Bulk operation ${operationId} executed on ${items.length} items`);
      }
      setSelectedVisitors(new Set());
    } catch (error) {
      console.error('Bulk operation failed:', error);
      toast.error('Bulk operation failed');
    }
  };

  const handleExport = async (items: Visitor[], format: string = 'csv') => {
    try {
      const data = items.map(visitor => ({
        ID: visitor.id,
        Name: visitor.name,
        Phone: visitor.phone,
        Email: visitor.email,
        'ID Number': visitor.idNumber,
        Relationship: visitor.relationship,
        'Inmate ID': visitor.inmateId,
        'Inmate Name': visitor.inmateName,
        'Visit Date': visitor.visitDate,
        'Visit Time': visitor.visitTime,
        'Duration (min)': visitor.duration,
        Status: visitor.status,
        'Security Check': visitor.securityCheck,
        Notes: visitor.notes || '',
        Created: new Date(visitor.createdAt).toLocaleDateString()
      }));

      const csv = [
        Object.keys(data[0]).join(','),
        ...data.map(row => Object.values(row).join(','))
      ].join('\n');

      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `visitors-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast.success(`Exported ${items.length} visitor records`);
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export failed');
    }
  };

  const filteredVisitors = React.useMemo(() => {
    if (searchFilters.length === 0) return visitors;
    
    return visitors.filter(visitor => {
      return searchFilters.every(filter => {
        const value = (visitor as any)[filter.field];
        if (!value) return false;
        
        switch (filter.operator) {
          case 'equals':
            return value === filter.value;
          case 'contains':
            return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
          case 'starts_with':
            return String(value).toLowerCase().startsWith(String(filter.value).toLowerCase());
          case 'ends_with':
            return String(value).toLowerCase().endsWith(String(filter.value).toLowerCase());
          default:
            return true;
        }
      });
    });
  }, [visitors, searchFilters]);

  const tableColumns = [
    {
      key: 'name',
      label: 'Visitor',
      render: (value: string, row: Visitor) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-muted-foreground">{row.relationship}</div>
        </div>
      )
    },
    {
      key: 'inmateName',
      label: 'Inmate',
      render: (value: string, row: Visitor) => (
        <div>
          <div className="font-medium">{value}</div>
          <div className="text-sm text-muted-foreground">{row.inmateId}</div>
        </div>
      )
    },
    {
      key: 'visitDate',
      label: 'Visit Date & Time',
      render: (value: string, row: Visitor) => (
        <div>
          <div>{format(new Date(value), 'MMM dd, yyyy')}</div>
          <div className="text-sm text-muted-foreground">{row.visitTime}</div>
        </div>
      )
    },
    {
      key: 'duration',
      label: 'Duration',
      render: (value: number) => `${value} min`
    },
    {
      key: 'status',
      label: 'Status',
      type: 'badge' as const,
      render: (value: string) => {
        const variant = {
          'approved': 'default',
          'scheduled': 'secondary',
          'completed': 'default',
          'denied': 'destructive',
          'cancelled': 'outline'
        }[value] || 'secondary';
        
        return (
          <Badge variant={variant as any}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </Badge>
        );
      }
    },
    {
      key: 'securityCheck',
      label: 'Security',
      type: 'badge' as const,
      render: (value: string) => {
        const variant = {
          'passed': 'default',
          'pending': 'secondary',
          'failed': 'destructive'
        }[value] || 'secondary';
        
        return (
          <Badge variant={variant as any}>
            {value.charAt(0).toUpperCase() + value.slice(1)}
          </Badge>
        );
      }
    }
  ];

  const bulkOperations = [
    {
      id: 'approve_all',
      name: 'Approve Selected',
      description: 'Approve all selected visit requests',
      icon: <CheckCircle className="h-4 w-4" />,
      type: 'update' as const,
      confirmationRequired: true
    },
    {
      id: 'deny_all',
      name: 'Deny Selected',
      description: 'Deny all selected visit requests',
      icon: <XCircle className="h-4 w-4" />,
      type: 'update' as const,
      confirmationRequired: true
    }
  ];

  const allFields = [...builtInFields, ...customFields].sort((a, b) => a.order - b.order);
  const searchableFields = allFields.filter(f => 
    ['text', 'email', 'select', 'textarea'].includes(f.type)
  );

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

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Visitor Management</h1>
          <p className="text-muted-foreground">Loading visitor data...</p>
        </div>
        <div className="animate-pulse space-y-4">
          <Card className="h-96"></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Visitor Management</h1>
          <p className="text-muted-foreground">Manage visitor registrations and visit scheduling</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{visitors.length} total visitors</Badge>
          <Button onClick={() => {
            setFormMode('create');
            setSelectedVisitor(null);
            setShowFormDialog(true);
          }}>
            <Plus className="h-3 w-3 mr-1" />
            Schedule Visit
          </Button>
        </div>
      </div>

      <Tabs defaultValue="all" className="space-y-6">
        <TabsList>
          <TabsTrigger value="all">All Visits ({visitors.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending Approval ({pendingApprovals.length})</TabsTrigger>
          <TabsTrigger value="today">Today's Visits ({todaysVisits.length})</TabsTrigger>
          <TabsTrigger value="search">Advanced Search</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-6">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-medium">{visitors.length}</div>
                <p className="text-xs text-muted-foreground">Total Visits</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-medium">{todaysVisits.length}</div>
                <p className="text-xs text-muted-foreground">Today's Visits</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-medium">{pendingApprovals.length}</div>
                <p className="text-xs text-muted-foreground">Pending Approval</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-medium">
                  {visitors.filter(v => v.status === 'approved').length}
                </div>
                <p className="text-xs text-muted-foreground">Approved</p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Search */}
          <QuickSearch
            fields={searchableFields}
            onSearch={(query, filters) => setSearchFilters(filters)}
            placeholder="Search visitors, inmates, or visit details..."
            showFilters={true}
          />

          {/* Bulk Operations */}
          <BulkOperations
            selectedItems={Array.from(selectedVisitors).map(id => visitors.find(v => v.id === id)!).filter(Boolean)}
            operations={bulkOperations}
            onExecute={handleBulkOperation}
            onExport={handleExport}
            module="visitors"
          />

          {/* Visitors Table */}
          <EnhancedDataTable
            data={filteredVisitors}
            columns={tableColumns}
            onView={(visitor) => {
              setSelectedVisitor(visitor);
              setFormMode('view');
              setShowFormDialog(true);
            }}
            onEdit={(visitor) => {
              setSelectedVisitor(visitor);
              setFormMode('edit');
              setShowFormDialog(true);
            }}
            onDelete={(visitor) => {
              if (confirm('Are you sure you want to delete this visitor record?')) {
                setVisitors(prev => prev.filter(v => v.id !== visitor.id));
                toast.success('Visitor record deleted');
              }
            }}
            onBulkAction={handleBulkOperation}
            searchable={false} // Using QuickSearch instead
            exportable={true}
            customFields={customFields}
          />
        </TabsContent>

        <TabsContent value="pending">
          <Card>
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Visit requests awaiting approval</CardDescription>
            </CardHeader>
            <CardContent>
              {pendingApprovals.length === 0 ? (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>No pending approvals at this time.</AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  {pendingApprovals.map(visitor => (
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
                              onClick={() => {
                                setVisitors(prev => prev.map(v => 
                                  v.id === visitor.id ? { ...v, status: 'approved' } : v
                                ));
                                toast.success('Visit approved');
                              }}
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                setVisitors(prev => prev.map(v => 
                                  v.id === visitor.id ? { ...v, status: 'denied' } : v
                                ));
                                toast.success('Visit denied');
                              }}
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Deny
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="today">
          <Card>
            <CardHeader>
              <CardTitle>Today's Visits</CardTitle>
              <CardDescription>Scheduled visits for today</CardDescription>
            </CardHeader>
            <CardContent>
              {todaysVisits.length === 0 ? (
                <Alert>
                  <CalendarIcon className="h-4 w-4" />
                  <AlertDescription>No visits scheduled for today.</AlertDescription>
                </Alert>
              ) : (
                <div className="space-y-4">
                  {todaysVisits.map(visitor => (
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
                              <Badge variant={
                                visitor.status === 'approved' ? 'default' :
                                visitor.status === 'scheduled' ? 'secondary' :
                                visitor.status === 'completed' ? 'default' : 'destructive'
                              }>
                                {visitor.status}
                              </Badge>
                            </div>
                          </div>
                          <Badge variant={
                            visitor.securityCheck === 'passed' ? 'default' :
                            visitor.securityCheck === 'pending' ? 'secondary' : 'destructive'
                          }>
                            Security: {visitor.securityCheck}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="search">
          <AdvancedSearch
            fields={searchableFields}
            onSearch={setSearchFilters}
            placeholder="Search visitors..."
            module="visitors"
          />
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <Dialog open={showFormDialog} onOpenChange={setShowFormDialog}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {formMode === 'create' ? 'Schedule New Visit' :
               formMode === 'edit' ? 'Edit Visit' : 'View Visit Details'}
            </DialogTitle>
            <DialogDescription>
              {formMode === 'create' ? 'Create a new visitor registration and schedule a visit' :
               formMode === 'edit' ? 'Update visitor information and visit details' :
               'View visitor information and visit details'}
            </DialogDescription>
          </DialogHeader>
          
          <DynamicFormBuilder
            module="visitors"
            data={selectedVisitor || {}}
            onSave={handleFormSave}
            onCancel={() => setShowFormDialog(false)}
            title=""
            mode={formMode}
            showBuiltInFields={true}
            builtInFields={builtInFields}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};