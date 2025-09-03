import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Progress } from './ui/progress';
import { Checkbox } from './ui/checkbox';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { 
  AlertTriangle, Shield, FileText, Camera, Video, Mic,
  Users, User, Clock, Calendar, MapPin, AlertCircle,
  CheckCircle, XCircle, Info, TrendingUp, TrendingDown,
  Zap, Heart, Briefcase, Phone, Mail, Download, Upload,
  Plus, Search, Filter, Eye, Edit, Trash2, ChevronRight,
  Activity, BarChart3, PieChart, Siren, Lock, Unlock
} from 'lucide-react';

interface Incident {
  id: string;
  incidentNumber: string;
  date: string;
  time: string;
  type: 'violence' | 'contraband' | 'escape-attempt' | 'medical' | 'property-damage' | 
        'theft' | 'substance' | 'disturbance' | 'self-harm' | 'other';
  severity: 'minor' | 'moderate' | 'major' | 'critical';
  status: 'reported' | 'investigating' | 'resolved' | 'escalated' | 'closed';
  location: {
    building: string;
    area: string;
    cell?: string;
  };
  involvedParties: InvolvedParty[];
  witnesses: Witness[];
  description: string;
  immediateAction: string;
  injuries: Injury[];
  propertyDamage: PropertyDamage[];
  evidence: Evidence[];
  reportedBy: {
    name: string;
    badge: string;
    role: string;
  };
  investigator?: {
    name: string;
    badge: string;
    assignedDate: string;
  };
  disciplinaryActions: DisciplinaryAction[];
  followUpRequired: boolean;
  reviewNotes?: string;
  resolution?: {
    date: string;
    summary: string;
    approvedBy: string;
  };
}

interface InvolvedParty {
  id: string;
  type: 'inmate' | 'staff' | 'visitor' | 'other';
  name: string;
  idNumber: string;
  role: 'perpetrator' | 'victim' | 'witness' | 'other';
  injuries?: string[];
  statement?: string;
  currentStatus: string;
}

interface Witness {
  id: string;
  name: string;
  type: 'inmate' | 'staff' | 'visitor';
  idNumber: string;
  statement: string;
  contactInfo?: string;
  statementDate: string;
}

interface Injury {
  id: string;
  personId: string;
  personName: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  treatment: string;
  medicalReportId?: string;
}

interface PropertyDamage {
  id: string;
  item: string;
  location: string;
  description: string;
  estimatedCost: number;
  repairStatus: 'pending' | 'in-progress' | 'completed';
}

interface Evidence {
  id: string;
  type: 'photo' | 'video' | 'audio' | 'document' | 'physical';
  description: string;
  collectedBy: string;
  collectedDate: string;
  storageLocation?: string;
  chainOfCustody: CustodyEntry[];
}

interface CustodyEntry {
  date: string;
  time: string;
  fromPerson: string;
  toPerson: string;
  reason: string;
}

interface DisciplinaryAction {
  id: string;
  inmateId: string;
  inmateName: string;
  type: 'warning' | 'privileges-suspended' | 'solitary' | 'transfer' | 'prosecution';
  description: string;
  startDate: string;
  endDate?: string;
  authorizedBy: string;
  status: 'pending' | 'active' | 'completed' | 'appealed';
}

interface IncidentStats {
  totalIncidents: number;
  todayIncidents: number;
  weekIncidents: number;
  monthIncidents: number;
  criticalIncidents: number;
  openInvestigations: number;
  averageResolutionTime: number;
  trends: {
    violence: number;
    contraband: number;
    medical: number;
    other: number;
  };
}

interface ResponseTeam {
  id: string;
  name: string;
  role: string;
  badge: string;
  specialization: string;
  status: 'available' | 'responding' | 'off-duty';
  currentIncident?: string;
}

export function IncidentReporting() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [responseTeams, setResponseTeams] = useState<ResponseTeam[]>([]);
  const [stats, setStats] = useState<IncidentStats | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [activeTab, setActiveTab] = useState('overview');
  const [showReportDialog, setShowReportDialog] = useState(false);

  // Form states
  const [newIncident, setNewIncident] = useState({
    type: 'violence',
    severity: 'moderate',
    location: {
      building: '',
      area: ''
    },
    description: '',
    immediateAction: ''
  });

  useEffect(() => {
    loadIncidentData();
  }, []);

  const loadIncidentData = async () => {
    try {
      setLoading(true);
      // Mock data
      const mockIncidents: Incident[] = [
        {
          id: '1',
          incidentNumber: 'INC-2024-0401',
          date: '2024-04-04',
          time: '14:30',
          type: 'violence',
          severity: 'major',
          status: 'investigating',
          location: {
            building: 'Block A',
            area: 'Recreation Yard',
          },
          involvedParties: [
            {
              id: '1',
              type: 'inmate',
              name: 'John Smith',
              idNumber: 'A2847',
              role: 'perpetrator',
              injuries: ['Minor bruising on face'],
              currentStatus: 'In medical unit'
            },
            {
              id: '2',
              type: 'inmate',
              name: 'Michael Johnson',
              idNumber: 'B3521',
              role: 'victim',
              injuries: ['Laceration on arm', 'Bruised ribs'],
              currentStatus: 'In medical unit'
            }
          ],
          witnesses: [
            {
              id: '1',
              name: 'Robert Williams',
              type: 'inmate',
              idNumber: 'C1892',
              statement: 'I saw the altercation from across the yard. Smith threw the first punch.',
              statementDate: '2024-04-04'
            }
          ],
          description: 'Physical altercation between two inmates during recreation time. Fight started over a dispute regarding recreational equipment.',
          immediateAction: 'Both inmates separated and taken to medical unit. Area secured. Additional security deployed.',
          injuries: [
            {
              id: '1',
              personId: '2',
              personName: 'Michael Johnson',
              description: 'Deep laceration on left forearm, multiple contusions',
              severity: 'moderate',
              treatment: 'Wound cleaned and sutured, pain medication administered'
            }
          ],
          propertyDamage: [],
          evidence: [
            {
              id: '1',
              type: 'video',
              description: 'CCTV footage from Yard Camera 3',
              collectedBy: 'Officer Chen',
              collectedDate: '2024-04-04',
              chainOfCustody: []
            },
            {
              id: '2',
              type: 'photo',
              description: 'Photos of injuries',
              collectedBy: 'Nurse Williams',
              collectedDate: '2024-04-04',
              chainOfCustody: []
            }
          ],
          reportedBy: {
            name: 'Officer James Chen',
            badge: 'B2456',
            role: 'Correctional Officer'
          },
          investigator: {
            name: 'Lt. Sarah Martinez',
            badge: 'L1234',
            assignedDate: '2024-04-04'
          },
          disciplinaryActions: [
            {
              id: '1',
              inmateId: 'A2847',
              inmateName: 'John Smith',
              type: 'solitary',
              description: '30 days in solitary confinement pending investigation',
              startDate: '2024-04-04',
              endDate: '2024-05-04',
              authorizedBy: 'Warden Thompson',
              status: 'active'
            }
          ],
          followUpRequired: true
        },
        {
          id: '2',
          incidentNumber: 'INC-2024-0402',
          date: '2024-04-04',
          time: '09:15',
          type: 'contraband',
          severity: 'moderate',
          status: 'resolved',
          location: {
            building: 'Block C',
            area: 'Cell Block',
            cell: 'C-145'
          },
          involvedParties: [
            {
              id: '3',
              type: 'inmate',
              name: 'David Brown',
              idNumber: 'D4521',
              role: 'perpetrator',
              currentStatus: 'In administrative segregation'
            }
          ],
          witnesses: [],
          description: 'Contraband cell phone discovered during routine cell inspection. Phone was hidden inside mattress.',
          immediateAction: 'Phone confiscated and logged as evidence. Inmate placed in administrative segregation.',
          injuries: [],
          propertyDamage: [],
          evidence: [
            {
              id: '3',
              type: 'physical',
              description: 'Samsung smartphone with charger',
              collectedBy: 'Officer Johnson',
              collectedDate: '2024-04-04',
              storageLocation: 'Evidence Locker E-45',
              chainOfCustody: [
                {
                  date: '2024-04-04',
                  time: '09:30',
                  fromPerson: 'Officer Johnson',
                  toPerson: 'Evidence Tech Miller',
                  reason: 'Evidence processing'
                }
              ]
            }
          ],
          reportedBy: {
            name: 'Officer Mike Johnson',
            badge: 'B3567',
            role: 'Correctional Officer'
          },
          disciplinaryActions: [
            {
              id: '2',
              inmateId: 'D4521',
              inmateName: 'David Brown',
              type: 'privileges-suspended',
              description: 'Visitation and commissary privileges suspended for 60 days',
              startDate: '2024-04-04',
              endDate: '2024-06-03',
              authorizedBy: 'Deputy Warden Adams',
              status: 'active'
            }
          ],
          followUpRequired: false,
          resolution: {
            date: '2024-04-04',
            summary: 'Contraband confiscated, disciplinary action implemented',
            approvedBy: 'Deputy Warden Adams'
          }
        },
        {
          id: '3',
          incidentNumber: 'INC-2024-0403',
          date: '2024-04-04',
          time: '06:45',
          type: 'medical',
          severity: 'critical',
          status: 'resolved',
          location: {
            building: 'Block B',
            area: 'Cell Block',
            cell: 'B-221'
          },
          involvedParties: [
            {
              id: '4',
              type: 'inmate',
              name: 'William Garcia',
              idNumber: 'E8975',
              role: 'victim',
              currentStatus: 'Transferred to hospital'
            }
          ],
          witnesses: [
            {
              id: '2',
              name: 'Inmate Thomas Lee',
              type: 'inmate',
              idNumber: 'E8976',
              statement: 'He was having chest pains and collapsed',
              statementDate: '2024-04-04'
            }
          ],
          description: 'Inmate suffered apparent heart attack in cell. Cellmate alerted staff immediately.',
          immediateAction: 'Medical team responded. CPR administered. Inmate transported to hospital via ambulance.',
          injuries: [],
          propertyDamage: [],
          evidence: [
            {
              id: '4',
              type: 'document',
              description: 'Medical response report',
              collectedBy: 'Medical Team',
              collectedDate: '2024-04-04',
              chainOfCustody: []
            }
          ],
          reportedBy: {
            name: 'Officer Lisa Davis',
            badge: 'B4890',
            role: 'Correctional Officer'
          },
          disciplinaryActions: [],
          followUpRequired: true,
          reviewNotes: 'Inmate stable at hospital. Family notified.',
          resolution: {
            date: '2024-04-04',
            summary: 'Medical emergency handled appropriately. Inmate receiving treatment.',
            approvedBy: 'Medical Director Dr. Smith'
          }
        },
        {
          id: '4',
          incidentNumber: 'INC-2024-0404',
          date: '2024-04-03',
          time: '22:30',
          type: 'disturbance',
          severity: 'minor',
          status: 'closed',
          location: {
            building: 'Block D',
            area: 'Common Area'
          },
          involvedParties: [
            {
              id: '5',
              type: 'inmate',
              name: 'James Wilson',
              idNumber: 'F3421',
              role: 'perpetrator',
              currentStatus: 'Normal housing'
            },
            {
              id: '6',
              type: 'inmate',
              name: 'Robert Taylor',
              idNumber: 'F3422',
              role: 'perpetrator',
              currentStatus: 'Normal housing'
            }
          ],
          witnesses: [],
          description: 'Verbal altercation between inmates over TV programming. No physical contact.',
          immediateAction: 'Inmates separated and counseled. Situation de-escalated.',
          injuries: [],
          propertyDamage: [],
          evidence: [],
          reportedBy: {
            name: 'Officer Tom Anderson',
            badge: 'B5678',
            role: 'Correctional Officer'
          },
          disciplinaryActions: [
            {
              id: '3',
              inmateId: 'F3421',
              inmateName: 'James Wilson',
              type: 'warning',
              description: 'Verbal warning issued',
              startDate: '2024-04-03',
              authorizedBy: 'Shift Supervisor Brown',
              status: 'completed'
            }
          ],
          followUpRequired: false,
          resolution: {
            date: '2024-04-03',
            summary: 'Verbal dispute resolved without escalation',
            approvedBy: 'Shift Supervisor Brown'
          }
        }
      ];

      const mockResponseTeams: ResponseTeam[] = [
        {
          id: '1',
          name: 'Lt. Sarah Martinez',
          role: 'Incident Commander',
          badge: 'L1234',
          specialization: 'Crisis Response',
          status: 'available'
        },
        {
          id: '2',
          name: 'Sgt. Mike Thompson',
          role: 'CERT Leader',
          badge: 'S5678',
          specialization: 'Tactical Response',
          status: 'available'
        },
        {
          id: '3',
          name: 'Officer Chen',
          role: 'Investigator',
          badge: 'B2456',
          specialization: 'Evidence Collection',
          status: 'responding',
          currentIncident: 'INC-2024-0401'
        },
        {
          id: '4',
          name: 'Nurse Williams',
          role: 'Medical Response',
          badge: 'M9012',
          specialization: 'Emergency Medical',
          status: 'available'
        },
        {
          id: '5',
          name: 'Dr. Johnson',
          role: 'Psychologist',
          badge: 'P3456',
          specialization: 'Crisis Intervention',
          status: 'available'
        }
      ];

      const mockStats: IncidentStats = {
        totalIncidents: 127,
        todayIncidents: 4,
        weekIncidents: 18,
        monthIncidents: 42,
        criticalIncidents: 3,
        openInvestigations: 7,
        averageResolutionTime: 4.2,
        trends: {
          violence: 35,
          contraband: 28,
          medical: 22,
          other: 42
        }
      };

      setIncidents(mockIncidents);
      setResponseTeams(mockResponseTeams);
      setStats(mockStats);
    } catch (error) {
      console.error('Error loading incident data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'minor': return 'secondary';
      case 'moderate': return 'default';
      case 'major': return 'destructive';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'reported': return 'default';
      case 'investigating': return 'default';
      case 'resolved': return 'secondary';
      case 'escalated': return 'destructive';
      case 'closed': return 'outline';
      default: return 'outline';
    }
  };

  const getIncidentTypeIcon = (type: string) => {
    switch (type) {
      case 'violence': return <Zap className="h-4 w-4" />;
      case 'contraband': return <Lock className="h-4 w-4" />;
      case 'medical': return <Heart className="h-4 w-4" />;
      case 'escape-attempt': return <Unlock className="h-4 w-4" />;
      case 'property-damage': return <AlertTriangle className="h-4 w-4" />;
      case 'disturbance': return <Users className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const filteredIncidents = incidents.filter(incident => {
    const matchesSearch = 
      incident.incidentNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || incident.type === filterType;
    const matchesSeverity = filterSeverity === 'all' || incident.severity === filterSeverity;
    const matchesStatus = filterStatus === 'all' || incident.status === filterStatus;
    return matchesSearch && matchesType && matchesSeverity && matchesStatus;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-medium">Incident Reporting</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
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
          <h1 className="text-2xl font-medium mb-2">Incident Reporting & Management</h1>
          <p className="text-muted-foreground">Track, investigate, and resolve security incidents</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
            <DialogTrigger asChild>
              <Button className="bg-red-600 hover:bg-red-700">
                <Siren className="h-4 w-4 mr-2" />
                Report Incident
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Report New Incident</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <Alert className="border-red-200">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>Important</AlertTitle>
                  <AlertDescription>
                    For life-threatening emergencies, activate emergency response first before completing this form.
                  </AlertDescription>
                </Alert>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="incidentType">Incident Type</Label>
                    <Select value={newIncident.type} onValueChange={(value) => 
                      setNewIncident(prev => ({ ...prev, type: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="violence">Violence/Assault</SelectItem>
                        <SelectItem value="contraband">Contraband</SelectItem>
                        <SelectItem value="medical">Medical Emergency</SelectItem>
                        <SelectItem value="escape-attempt">Escape Attempt</SelectItem>
                        <SelectItem value="property-damage">Property Damage</SelectItem>
                        <SelectItem value="theft">Theft</SelectItem>
                        <SelectItem value="substance">Substance Abuse</SelectItem>
                        <SelectItem value="disturbance">Disturbance</SelectItem>
                        <SelectItem value="self-harm">Self Harm</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="severity">Severity Level</Label>
                    <RadioGroup value={newIncident.severity} onValueChange={(value) => 
                      setNewIncident(prev => ({ ...prev, severity: value }))}>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="minor" id="minor" />
                        <Label htmlFor="minor">Minor</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="moderate" id="moderate" />
                        <Label htmlFor="moderate">Moderate</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="major" id="major" />
                        <Label htmlFor="major">Major</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="critical" id="critical" />
                        <Label htmlFor="critical">Critical</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="building">Building/Block</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select building" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="block-a">Block A</SelectItem>
                        <SelectItem value="block-b">Block B</SelectItem>
                        <SelectItem value="block-c">Block C</SelectItem>
                        <SelectItem value="block-d">Block D</SelectItem>
                        <SelectItem value="admin">Administration</SelectItem>
                        <SelectItem value="medical">Medical Unit</SelectItem>
                        <SelectItem value="kitchen">Kitchen</SelectItem>
                        <SelectItem value="yard">Recreation Yard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="area">Specific Area/Cell</Label>
                    <Input id="area" placeholder="e.g., Cell C-145, Hallway 2" />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="description">Incident Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Provide detailed description of the incident..."
                    className="h-32"
                    value={newIncident.description}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="immediateAction">Immediate Action Taken</Label>
                  <Textarea
                    id="immediateAction"
                    placeholder="Describe actions taken to secure the scene and ensure safety..."
                    value={newIncident.immediateAction}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, immediateAction: e.target.value }))}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Involved Parties</Label>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Involved Party
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Additional Information</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="injuries" />
                      <label htmlFor="injuries" className="text-sm">Injuries reported</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="medical" />
                      <label htmlFor="medical" className="text-sm">Medical response required</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="evidence" />
                      <label htmlFor="evidence" className="text-sm">Evidence collected</label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="witnesses" />
                      <label htmlFor="witnesses" className="text-sm">Witnesses present</label>
                    </div>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label>Evidence/Attachments</Label>
                  <div className="border-2 border-dashed rounded-lg p-4 text-center">
                    <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Drag and drop files or click to upload
                    </p>
                    <Button variant="outline" size="sm" className="mt-2">
                      Select Files
                    </Button>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowReportDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  console.log('Reporting incident:', newIncident);
                  setShowReportDialog(false);
                }}>
                  Submit Report
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-7 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Today</p>
                <p className="text-2xl font-medium">{stats.todayIncidents}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">This Week</p>
                <p className="text-2xl font-medium">{stats.weekIncidents}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">This Month</p>
                <p className="text-2xl font-medium">{stats.monthIncidents}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-green-500 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Critical</p>
                <p className="text-2xl font-medium">{stats.criticalIncidents}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Investigating</p>
                <p className="text-2xl font-medium">{stats.openInvestigations}</p>
              </div>
              <Search className="h-8 w-8 text-orange-500 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Resolution</p>
                <p className="text-2xl font-medium">{stats.averageResolutionTime}h</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500 opacity-20" />
            </div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total YTD</p>
                <p className="text-2xl font-medium">{stats.totalIncidents}</p>
              </div>
              <FileText className="h-8 w-8 text-gray-500 opacity-20" />
            </div>
          </Card>
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="incidents">All Incidents</TabsTrigger>
          <TabsTrigger value="investigations">Investigations</TabsTrigger>
          <TabsTrigger value="response">Response Teams</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Recent Critical Incidents */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Critical Incidents</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {incidents.filter(i => i.severity === 'critical' || i.severity === 'major').map((incident) => (
                  <div key={incident.id} className="flex items-start justify-between p-4 border rounded-lg">
                    <div className="flex items-start gap-4">
                      <div className={`p-2 rounded-full ${
                        incident.severity === 'critical' ? 'bg-red-100' : 'bg-orange-100'
                      }`}>
                        {getIncidentTypeIcon(incident.type)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium">{incident.incidentNumber}</p>
                          <Badge variant={getSeverityColor(incident.severity)}>
                            {incident.severity}
                          </Badge>
                          <Badge variant={getStatusColor(incident.status)}>
                            {incident.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">
                          {incident.date} at {incident.time} • {incident.location.building} - {incident.location.area}
                        </p>
                        <p className="text-sm">{incident.description}</p>
                        {incident.involvedParties.length > 0 && (
                          <div className="flex items-center gap-2 mt-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {incident.involvedParties.map(p => p.name).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                    <Button size="sm" variant="outline">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Incident Type Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Incident Types (This Month)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-red-500" />
                      <span>Violence</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{stats?.trends.violence}</span>
                      <Progress value={35} className="w-24" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Lock className="h-4 w-4 text-orange-500" />
                      <span>Contraband</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{stats?.trends.contraband}</span>
                      <Progress value={28} className="w-24" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-blue-500" />
                      <span>Medical</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{stats?.trends.medical}</span>
                      <Progress value={22} className="w-24" />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4 text-gray-500" />
                      <span>Other</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{stats?.trends.other}</span>
                      <Progress value={42} className="w-24" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Response Team Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {responseTeams.slice(0, 5).map((team) => (
                    <div key={team.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">
                            {team.name.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{team.name}</p>
                          <p className="text-xs text-muted-foreground">{team.specialization}</p>
                        </div>
                      </div>
                      <Badge variant={
                        team.status === 'available' ? 'secondary' :
                        team.status === 'responding' ? 'default' : 'outline'
                      }>
                        {team.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="incidents" className="space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-4">
              <Input
                placeholder="Search incidents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="max-w-sm"
              />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="violence">Violence</SelectItem>
                  <SelectItem value="contraband">Contraband</SelectItem>
                  <SelectItem value="medical">Medical</SelectItem>
                  <SelectItem value="escape-attempt">Escape Attempt</SelectItem>
                  <SelectItem value="disturbance">Disturbance</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterSeverity} onValueChange={setFilterSeverity}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="minor">Minor</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="major">Major</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="reported">Reported</SelectItem>
                  <SelectItem value="investigating">Investigating</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </Card>

          <div className="space-y-4">
            {filteredIncidents.map((incident) => (
              <Card key={incident.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <CardTitle className="text-lg">{incident.incidentNumber}</CardTitle>
                        <Badge variant={getSeverityColor(incident.severity)}>
                          {incident.severity}
                        </Badge>
                        <Badge variant={getStatusColor(incident.status)}>
                          {incident.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {incident.date} at {incident.time} • {incident.location.building} - {incident.location.area}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {getIncidentTypeIcon(incident.type)}
                      <span className="text-sm font-medium">{incident.type}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm font-medium mb-1">Description</p>
                    <p className="text-sm text-muted-foreground">{incident.description}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-1">Immediate Action</p>
                    <p className="text-sm text-muted-foreground">{incident.immediateAction}</p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Reported By</p>
                      <p className="font-medium">{incident.reportedBy.name}</p>
                    </div>
                    {incident.investigator && (
                      <div>
                        <p className="text-muted-foreground">Investigator</p>
                        <p className="font-medium">{incident.investigator.name}</p>
                      </div>
                    )}
                    <div>
                      <p className="text-muted-foreground">Involved</p>
                      <p className="font-medium">{incident.involvedParties.length} parties</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Evidence</p>
                      <p className="font-medium">{incident.evidence.length} items</p>
                    </div>
                  </div>

                  {incident.disciplinaryActions.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Disciplinary Actions</p>
                      <div className="space-y-2">
                        {incident.disciplinaryActions.map((action) => (
                          <div key={action.id} className="flex items-center justify-between p-2 bg-muted rounded">
                            <div>
                              <p className="text-sm font-medium">{action.inmateName}</p>
                              <p className="text-xs text-muted-foreground">
                                {action.type}: {action.description}
                              </p>
                            </div>
                            <Badge variant={action.status === 'active' ? 'default' : 'outline'}>
                              {action.status}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      {incident.followUpRequired && (
                        <span className="flex items-center gap-1">
                          <AlertCircle className="h-3 w-3" />
                          Follow-up required
                        </span>
                      )}
                      {incident.injuries.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {incident.injuries.length} injuries
                        </span>
                      )}
                    </div>
                    <Button size="sm">
                      <ChevronRight className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="investigations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Investigations</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {incidents.filter(i => i.status === 'investigating').map((incident) => (
                  <div key={incident.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="font-medium">{incident.incidentNumber}</p>
                        <p className="text-sm text-muted-foreground">
                          Assigned to: {incident.investigator?.name}
                        </p>
                      </div>
                      <Badge variant="default">Investigating</Badge>
                    </div>
                    <Progress value={45} className="mb-2" />
                    <p className="text-xs text-muted-foreground">Investigation 45% complete</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="response" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {responseTeams.map((team) => (
              <Card key={team.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarFallback>
                          {team.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-base">{team.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">{team.role}</p>
                      </div>
                    </div>
                    <Badge variant={
                      team.status === 'available' ? 'secondary' :
                      team.status === 'responding' ? 'default' : 'outline'
                    }>
                      {team.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Badge</span>
                      <span>{team.badge}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Specialization</span>
                      <span>{team.specialization}</span>
                    </div>
                    {team.currentIncident && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Current Incident</span>
                        <span className="font-medium">{team.currentIncident}</span>
                      </div>
                    )}
                  </div>
                  {team.status === 'available' && (
                    <Button className="w-full mt-4" size="sm">
                      Assign to Incident
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Incident Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted rounded flex items-center justify-center">
                  <p className="text-muted-foreground">Chart: Incident trends over time</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Location Heatmap</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64 bg-muted rounded flex items-center justify-center">
                  <p className="text-muted-foreground">Heatmap: Incident locations</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
