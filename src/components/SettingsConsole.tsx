import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  Settings, 
  Plus, 
  Edit3, 
  Trash2, 
  Save, 
  Database, 
  Users, 
  Camera, 
  Shield, 
  Bell, 
  Palette, 
  Globe,
  Key,
  Code,
  Zap,
  FileText,
  Building,
  User,
  Calendar,
  Hash,
  Type,
  ToggleLeft,
  List,
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Phone
} from 'lucide-react';
import { api } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';
import { LLMAdminConsole } from './LLMAdminConsole';

interface CustomField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'boolean' | 'select' | 'textarea' | 'email' | 'tel';
  module: 'inmates' | 'visitors' | 'cells' | 'incidents' | 'staff' | 'general';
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
  createdAt: string;
  updatedAt: string;
}

interface SystemConfig {
  category: string;
  settings: {
    key: string;
    label: string;
    value: any;
    type: 'string' | 'number' | 'boolean' | 'select';
    options?: string[];
    description?: string;
  }[];
}

export function SettingsConsole() {
  const { user } = useAuth();
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [systemConfigs, setSystemConfigs] = useState<SystemConfig[]>([]);
  const [selectedModule, setSelectedModule] = useState<string>('inmates');
  const [editingField, setEditingField] = useState<CustomField | null>(null);
  const [showFieldDialog, setShowFieldDialog] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadSettingsData();
  }, []);

  const loadSettingsData = async () => {
    try {
      setLoading(true);
      
      // Load custom fields and system configurations
      const [fieldsData, configsData] = await Promise.all([
        api.getCustomFields?.() || Promise.resolve([]),
        api.getSystemConfigs?.() || Promise.resolve([])
      ]);

      setCustomFields(fieldsData);
      setSystemConfigs(configsData.length > 0 ? configsData : getDefaultConfigs());
    } catch (error) {
      console.error('Error loading settings data:', error);
      // Initialize with default data
      setCustomFields(getDefaultCustomFields());
      setSystemConfigs(getDefaultConfigs());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultCustomFields = (): CustomField[] => [
    {
      id: '1',
      name: 'emergency_contact',
      label: 'Emergency Contact',
      type: 'text',
      module: 'inmates',
      required: true,
      order: 1,
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '2',
      name: 'medical_conditions',
      label: 'Medical Conditions',
      type: 'textarea',
      module: 'inmates',
      required: false,
      order: 2,
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '3',
      name: 'security_level',
      label: 'Security Level',
      type: 'select',
      module: 'inmates',
      required: true,
      options: ['Minimum', 'Medium', 'Maximum', 'Administrative'],
      order: 3,
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '4',
      name: 'visit_relationship',
      label: 'Relationship to Inmate',
      type: 'select',
      module: 'visitors',
      required: true,
      options: ['Family', 'Friend', 'Legal Counsel', 'Religious', 'Other'],
      order: 1,
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    },
    {
      id: '5',
      name: 'cell_capacity',
      label: 'Maximum Capacity',
      type: 'number',
      module: 'cells',
      required: true,
      validation: { min: 1, max: 8 },
      order: 1,
      active: true,
      createdAt: '2024-08-20',
      updatedAt: '2024-08-20'
    }
  ];

  const getDefaultConfigs = (): SystemConfig[] => [
    {
      category: 'Security',
      settings: [
        {
          key: 'session_timeout',
          label: 'Session Timeout (minutes)',
          value: 30,
          type: 'number',
          description: 'Auto-logout after inactivity'
        },
        {
          key: 'password_complexity',
          label: 'Require Complex Passwords',
          value: true,
          type: 'boolean',
          description: 'Enforce uppercase, lowercase, numbers, and symbols'
        },
        {
          key: 'two_factor_auth',
          label: 'Two-Factor Authentication',
          value: false,
          type: 'boolean',
          description: 'Require 2FA for all users'
        },
        {
          key: 'login_attempts',
          label: 'Max Login Attempts',
          value: 5,
          type: 'number',
          description: 'Lock account after failed attempts'
        }
      ]
    },
    {
      category: 'Surveillance',
      settings: [
        {
          key: 'recording_quality',
          label: 'Default Recording Quality',
          value: '1080p',
          type: 'select',
          options: ['720p', '1080p', '4K'],
          description: 'Default video recording resolution'
        },
        {
          key: 'retention_days',
          label: 'Video Retention (days)',
          value: 90,
          type: 'number',
          description: 'How long to keep surveillance footage'
        },
        {
          key: 'ai_detection',
          label: 'Enable AI Detection',
          value: true,
          type: 'boolean',
          description: 'Use AI for automatic threat detection'
        },
        {
          key: 'motion_sensitivity',
          label: 'Motion Detection Sensitivity',
          value: 'Medium',
          type: 'select',
          options: ['Low', 'Medium', 'High'],
          description: 'Sensitivity level for motion detection'
        }
      ]
    },
    {
      category: 'Notifications',
      settings: [
        {
          key: 'email_alerts',
          label: 'Email Notifications',
          value: true,
          type: 'boolean',
          description: 'Send email alerts for incidents'
        },
        {
          key: 'sms_alerts',
          label: 'SMS Notifications',
          value: false,
          type: 'boolean',
          description: 'Send SMS alerts for critical incidents'
        },
        {
          key: 'alert_frequency',
          label: 'Alert Frequency',
          value: 'Immediate',
          type: 'select',
          options: ['Immediate', 'Every 5 minutes', 'Every 15 minutes', 'Hourly'],
          description: 'How often to send alert notifications'
        }
      ]
    },
    {
      category: 'General',
      settings: [
        {
          key: 'facility_name',
          label: 'Facility Name',
          value: 'Central Correctional Facility',
          type: 'string',
          description: 'Official name of the facility'
        },
        {
          key: 'timezone',
          label: 'Timezone',
          value: 'UTC-5',
          type: 'select',
          options: ['UTC-12', 'UTC-11', 'UTC-10', 'UTC-9', 'UTC-8', 'UTC-7', 'UTC-6', 'UTC-5', 'UTC-4', 'UTC-3', 'UTC-2', 'UTC-1', 'UTC', 'UTC+1', 'UTC+2', 'UTC+3', 'UTC+4', 'UTC+5', 'UTC+6', 'UTC+7', 'UTC+8', 'UTC+9', 'UTC+10', 'UTC+11', 'UTC+12'],
          description: 'Facility timezone'
        },
        {
          key: 'language',
          label: 'Default Language',
          value: 'English',
          type: 'select',
          options: ['English', 'Spanish', 'French', 'German'],
          description: 'Default system language'
        },
        {
          key: 'backup_frequency',
          label: 'Backup Frequency',
          value: 'Daily',
          type: 'select',
          options: ['Hourly', 'Daily', 'Weekly'],
          description: 'How often to backup system data'
        }
      ]
    }
  ];

  const handleSaveField = async (fieldData: Partial<CustomField>) => {
    try {
      setSaving(true);
      
      if (editingField) {
        // Update existing field
        const updatedField = { ...editingField, ...fieldData, updatedAt: new Date().toISOString() };
        setCustomFields(prev => prev.map(f => f.id === editingField.id ? updatedField : f));
      } else {
        // Create new field
        const newField: CustomField = {
          id: Date.now().toString(),
          ...fieldData as CustomField,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        setCustomFields(prev => [...prev, newField]);
      }

      setShowFieldDialog(false);
      setEditingField(null);
    } catch (error) {
      console.error('Error saving field:', error);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteField = async (fieldId: string) => {
    if (confirm('Are you sure you want to delete this field?')) {
      setCustomFields(prev => prev.filter(f => f.id !== fieldId));
    }
  };

  const handleConfigUpdate = async (category: string, key: string, value: any) => {
    setSystemConfigs(prev => prev.map(config => 
      config.category === category 
        ? {
            ...config,
            settings: config.settings.map(setting => 
              setting.key === key ? { ...setting, value } : setting
            )
          }
        : config
    ));
  };

  const getFieldIcon = (type: string) => {
    switch (type) {
      case 'text': return <Type className="h-4 w-4" />;
      case 'number': return <Hash className="h-4 w-4" />;
      case 'date': return <Calendar className="h-4 w-4" />;
      case 'boolean': return <ToggleLeft className="h-4 w-4" />;
      case 'select': return <List className="h-4 w-4" />;
      case 'textarea': return <FileText className="h-4 w-4" />;
      case 'email': return <Globe className="h-4 w-4" />;
      case 'tel': return <Phone className="h-4 w-4" />;
      default: return <Type className="h-4 w-4" />;
    }
  };

  const getModuleIcon = (module: string) => {
    switch (module) {
      case 'inmates': return <User className="h-4 w-4" />;
      case 'visitors': return <Users className="h-4 w-4" />;
      case 'cells': return <Building className="h-4 w-4" />;
      case 'incidents': return <AlertTriangle className="h-4 w-4" />;
      case 'staff': return <Shield className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Security': return <Shield className="h-5 w-5" />;
      case 'Surveillance': return <Camera className="h-5 w-5" />;
      case 'Notifications': return <Bell className="h-5 w-5" />;
      case 'General': return <Settings className="h-5 w-5" />;
      default: return <Settings className="h-5 w-5" />;
    }
  };

  const filteredFields = customFields.filter(field => field.module === selectedModule);

  // Check if user has admin permissions
  const hasAdminAccess = user?.role === 'admin' || user?.role === 'super_admin';

  if (!hasAdminAccess) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Settings Console</h1>
          <p className="text-muted-foreground">Access restricted to administrators</p>
        </div>
        <Alert>
          <Shield className="h-4 w-4" />
          <AlertDescription>
            You don't have permission to access the settings console. Contact your administrator for access.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Settings Console</h1>
          <p className="text-muted-foreground">Loading settings...</p>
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
          <h1 className="text-2xl font-medium mb-2">Settings Console</h1>
          <p className="text-muted-foreground">Master configuration and custom fields management</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Key className="h-3 w-3 mr-1" />
            Admin Access
          </Badge>
          <Button variant="outline" size="sm" onClick={loadSettingsData}>
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="custom-fields" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="custom-fields">Custom Fields</TabsTrigger>
          <TabsTrigger value="system-config">System Config</TabsTrigger>
          <TabsTrigger value="llm-admin">LLM Admin</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        {/* Custom Fields Management */}
        <TabsContent value="custom-fields" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Module Selector */}
            <Card>
              <CardHeader>
                <CardTitle>Modules</CardTitle>
                <CardDescription>Select module to configure</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {['inmates', 'visitors', 'cells', 'incidents', 'staff'].map((module) => (
                  <Button
                    key={module}
                    variant={selectedModule === module ? 'default' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => setSelectedModule(module)}
                  >
                    {getModuleIcon(module)}
                    <span className="ml-2 capitalize">{module}</span>
                    <Badge variant="secondary" className="ml-auto">
                      {customFields.filter(f => f.module === module).length}
                    </Badge>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Fields List */}
            <Card className="lg:col-span-3">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {getModuleIcon(selectedModule)}
                      {selectedModule.charAt(0).toUpperCase() + selectedModule.slice(1)} Fields
                    </CardTitle>
                    <CardDescription>
                      Configure custom fields for {selectedModule} module
                    </CardDescription>
                  </div>
                  <Dialog open={showFieldDialog} onOpenChange={setShowFieldDialog}>
                    <DialogTrigger asChild>
                      <Button onClick={() => setEditingField(null)}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Field
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>
                          {editingField ? 'Edit Field' : 'Add New Field'}
                        </DialogTitle>
                        <DialogDescription>
                          Configure custom field for {selectedModule} module
                        </DialogDescription>
                      </DialogHeader>
                      <FieldForm
                        field={editingField}
                        module={selectedModule}
                        onSave={handleSaveField}
                        onCancel={() => {
                          setShowFieldDialog(false);
                          setEditingField(null);
                        }}
                        saving={saving}
                      />
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {filteredFields.length === 0 ? (
                  <div className="text-center py-8">
                    <Database className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="font-medium">No Custom Fields</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      No custom fields configured for {selectedModule} module
                    </p>
                    <Button onClick={() => setShowFieldDialog(true)}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add First Field
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredFields
                      .sort((a, b) => a.order - b.order)
                      .map((field) => (
                        <div key={field.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-3">
                            {getFieldIcon(field.type)}
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{field.label}</span>
                                {field.required && (
                                  <Badge variant="secondary" className="text-xs">Required</Badge>
                                )}
                                {!field.active && (
                                  <Badge variant="outline" className="text-xs">Inactive</Badge>
                                )}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                <span className="capitalize">{field.type}</span>
                                {field.options && ` • ${field.options.length} options`}
                                {field.validation && ' • Has validation'}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">
                              Order: {field.order}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingField(field);
                                setShowFieldDialog(true);
                              }}
                            >
                              <Edit3 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteField(field.id)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* System Configuration */}
        <TabsContent value="system-config" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {systemConfigs.map((config) => (
              <Card key={config.category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getCategoryIcon(config.category)}
                    {config.category}
                  </CardTitle>
                  <CardDescription>
                    Configure {config.category.toLowerCase()} settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {config.settings.map((setting) => (
                    <div key={setting.key} className="space-y-2">
                      <Label htmlFor={setting.key}>{setting.label}</Label>
                      {setting.description && (
                        <p className="text-xs text-muted-foreground">{setting.description}</p>
                      )}
                      
                      {setting.type === 'boolean' ? (
                        <div className="flex items-center space-x-2">
                          <Switch
                            id={setting.key}
                            checked={setting.value}
                            onCheckedChange={(checked) => 
                              handleConfigUpdate(config.category, setting.key, checked)
                            }
                          />
                          <Label htmlFor={setting.key} className="text-sm">
                            {setting.value ? 'Enabled' : 'Disabled'}
                          </Label>
                        </div>
                      ) : setting.type === 'select' ? (
                        <Select 
                          value={setting.value} 
                          onValueChange={(value) => 
                            handleConfigUpdate(config.category, setting.key, value)
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {setting.options?.map((option) => (
                              <SelectItem key={option} value={option}>
                                {option}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : setting.type === 'number' ? (
                        <Input
                          id={setting.key}
                          type="number"
                          value={setting.value}
                          onChange={(e) => 
                            handleConfigUpdate(config.category, setting.key, parseInt(e.target.value))
                          }
                        />
                      ) : (
                        <Input
                          id={setting.key}
                          value={setting.value}
                          onChange={(e) => 
                            handleConfigUpdate(config.category, setting.key, e.target.value)
                          }
                        />
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* LLM Admin Console */}
        <TabsContent value="llm-admin" className="space-y-6">
          {user?.role === 'super_admin' || user?.role === 'admin' ? (
            <LLMAdminConsole />
          ) : (
            <Alert>
              <Shield className="h-4 w-4" />
              <AlertDescription>
                LLM Admin Console access is restricted to super administrators only.
              </AlertDescription>
            </Alert>
          )}
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-6">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Security settings require administrator privileges and may affect system access.
            </AlertDescription>
          </Alert>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Authentication</CardTitle>
                <CardDescription>User authentication and access control</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Session Timeout (minutes)</Label>
                  <Input type="number" defaultValue="30" />
                </div>
                <div className="space-y-2">
                  <Label>Password Policy</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked />
                      <Label className="text-sm">Require uppercase letters</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked />
                      <Label className="text-sm">Require numbers</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch defaultChecked />
                      <Label className="text-sm">Require special characters</Label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Access Control</CardTitle>
                <CardDescription>Role-based permissions and restrictions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Default Role for New Users</Label>
                  <Select defaultValue="guard">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="guard">Guard</SelectItem>
                      <SelectItem value="officer">Security Officer</SelectItem>
                      <SelectItem value="supervisor">Supervisor</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch />
                    <Label className="text-sm">Enable IP restrictions</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch />
                    <Label className="text-sm">Require approval for new accounts</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>External Systems</CardTitle>
                <CardDescription>Configure connections to external systems</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>RTSP Camera Integration</Label>
                  <div className="flex items-center space-x-2">
                    <Switch defaultChecked />
                    <Label className="text-sm">Enable RTSP streams</Label>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Emergency Alert System</Label>
                  <Input placeholder="Emergency system API endpoint" />
                </div>
                <div className="space-y-2">
                  <Label>Court System Integration</Label>
                  <Input placeholder="Court system API key" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI Services</CardTitle>
                <CardDescription>Configure AI and machine learning services</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Face Recognition API</Label>
                  <Input placeholder="API endpoint URL" />
                </div>
                <div className="space-y-2">
                  <Label>Behavior Analysis Model</Label>
                  <Select defaultValue="v4.0">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="v3.2">Version 3.2</SelectItem>
                      <SelectItem value="v4.0">Version 4.0 (Latest)</SelectItem>
                      <SelectItem value="beta">Beta Version</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Switch defaultChecked />
                    <Label className="text-sm">Enable real-time analysis</Label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Field Form Component
function FieldForm({ 
  field, 
  module, 
  onSave, 
  onCancel, 
  saving 
}: { 
  field: CustomField | null;
  module: string;
  onSave: (data: Partial<CustomField>) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [formData, setFormData] = useState({
    name: field?.name || '',
    label: field?.label || '',
    type: field?.type || 'text',
    required: field?.required || false,
    active: field?.active !== false,
    order: field?.order || 1,
    options: field?.options?.join('\n') || '',
    defaultValue: field?.defaultValue || '',
    validation: {
      min: field?.validation?.min || '',
      max: field?.validation?.max || '',
      pattern: field?.validation?.pattern || ''
    }
  });

  const handleSubmit = () => {
    const submitData: Partial<CustomField> = {
      name: formData.name,
      label: formData.label,
      type: formData.type as any,
      module: module as any,
      required: formData.required,
      active: formData.active,
      order: formData.order,
      defaultValue: formData.defaultValue
    };

    if (formData.type === 'select' && formData.options) {
      submitData.options = formData.options.split('\n').filter(o => o.trim());
    }

    if (formData.validation.min || formData.validation.max || formData.validation.pattern) {
      submitData.validation = {
        ...(formData.validation.min && { min: Number(formData.validation.min) }),
        ...(formData.validation.max && { max: Number(formData.validation.max) }),
        ...(formData.validation.pattern && { pattern: formData.validation.pattern })
      };
    }

    onSave(submitData);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Field Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="field_name"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="label">Display Label</Label>
          <Input
            id="label"
            value={formData.label}
            onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
            placeholder="Display Label"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="type">Field Type</Label>
          <Select value={formData.type} onValueChange={(value) => setFormData(prev => ({ ...prev, type: value as any }))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="text">Text</SelectItem>
              <SelectItem value="number">Number</SelectItem>
              <SelectItem value="date">Date</SelectItem>
              <SelectItem value="boolean">Boolean</SelectItem>
              <SelectItem value="select">Select</SelectItem>
              <SelectItem value="textarea">Textarea</SelectItem>
              <SelectItem value="email">Email</SelectItem>
              <SelectItem value="tel">Phone</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="order">Display Order</Label>
          <Input
            id="order"
            type="number"
            value={formData.order}
            onChange={(e) => setFormData(prev => ({ ...prev, order: parseInt(e.target.value) || 1 }))}
          />
        </div>
      </div>

      {formData.type === 'select' && (
        <div className="space-y-2">
          <Label htmlFor="options">Options (one per line)</Label>
          <Textarea
            id="options"
            value={formData.options}
            onChange={(e) => setFormData(prev => ({ ...prev, options: e.target.value }))}
            placeholder="Option 1&#10;Option 2&#10;Option 3"
            rows={4}
          />
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="defaultValue">Default Value</Label>
        <Input
          id="defaultValue"
          value={formData.defaultValue}
          onChange={(e) => setFormData(prev => ({ ...prev, defaultValue: e.target.value }))}
          placeholder="Default value (optional)"
        />
      </div>

      {(formData.type === 'number' || formData.type === 'text') && (
        <div className="space-y-2">
          <Label>Validation</Label>
          <div className="grid grid-cols-3 gap-2">
            <Input
              placeholder="Min"
              value={formData.validation.min}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                validation: { ...prev.validation, min: e.target.value }
              }))}
            />
            <Input
              placeholder="Max"
              value={formData.validation.max}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                validation: { ...prev.validation, max: e.target.value }
              }))}
            />
            <Input
              placeholder="Pattern (regex)"
              value={formData.validation.pattern}
              onChange={(e) => setFormData(prev => ({ 
                ...prev, 
                validation: { ...prev.validation, pattern: e.target.value }
              }))}
            />
          </div>
        </div>
      )}

      <div className="flex items-center space-x-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="required"
            checked={formData.required}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, required: checked }))}
          />
          <Label htmlFor="required">Required</Label>
        </div>
        <div className="flex items-center space-x-2">
          <Switch
            id="active"
            checked={formData.active}
            onCheckedChange={(checked) => setFormData(prev => ({ ...prev, active: checked }))}
          />
          <Label htmlFor="active">Active</Label>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" onClick={onCancel} disabled={saving}>
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 mr-1 animate-spin" />}
          {field ? 'Update' : 'Create'} Field
        </Button>
      </div>
    </div>
  );
}