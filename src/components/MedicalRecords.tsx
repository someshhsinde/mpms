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
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Heart, Plus, FileText, Calendar, Clock, Pill, 
  AlertTriangle, Activity, User, Stethoscope, 
  Thermometer, Syringe, Clipboard, TrendingUp,
  Search, Filter, Download, ChevronRight, 
  AlertCircle, CheckCircle, XCircle, Info
} from 'lucide-react';

interface MedicalRecord {
  id: string;
  inmateId: string;
  inmateName: string;
  inmateNumber: string;
  dateOfBirth: string;
  bloodType: string;
  allergies: string[];
  chronicConditions: string[];
  currentMedications: Medication[];
  medicalHistory: MedicalEvent[];
  appointments: Appointment[];
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  lastCheckup: string;
  nextCheckup: string;
  immunizations: Immunization[];
  mentalHealthStatus: 'stable' | 'monitoring' | 'treatment' | 'critical';
  notes: string;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  prescribedBy: string;
  reason: string;
  sideEffects?: string[];
}

interface MedicalEvent {
  id: string;
  date: string;
  type: 'checkup' | 'emergency' | 'surgery' | 'injury' | 'illness' | 'mental-health';
  description: string;
  treatment: string;
  doctor: string;
  outcome: string;
  followUpRequired: boolean;
}

interface Appointment {
  id: string;
  date: string;
  time: string;
  type: 'routine' | 'follow-up' | 'specialist' | 'emergency' | 'mental-health';
  doctor: string;
  department: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
}

interface Immunization {
  name: string;
  date: string;
  nextDue?: string;
}

export function MedicalRecords() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRisk, setFilterRisk] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  // Form states
  const [newAppointment, setNewAppointment] = useState({
    inmateId: '',
    date: '',
    time: '',
    type: 'routine',
    doctor: '',
    department: '',
    notes: ''
  });

  const [newMedication, setNewMedication] = useState({
    name: '',
    dosage: '',
    frequency: '',
    reason: '',
    prescribedBy: ''
  });

  useEffect(() => {
    loadMedicalRecords();
  }, []);

  const loadMedicalRecords = async () => {
    try {
      setLoading(true);
      // Mock data
      const mockRecords: MedicalRecord[] = [
        {
          id: '1',
          inmateId: 'INM001',
          inmateName: 'John Smith',
          inmateNumber: 'A2847',
          dateOfBirth: '1985-03-15',
          bloodType: 'O+',
          allergies: ['Penicillin', 'Peanuts'],
          chronicConditions: ['Hypertension', 'Type 2 Diabetes'],
          currentMedications: [
            {
              id: '1',
              name: 'Metformin',
              dosage: '500mg',
              frequency: 'Twice daily',
              startDate: '2024-01-01',
              prescribedBy: 'Dr. Sarah Chen',
              reason: 'Diabetes management',
              sideEffects: ['Nausea', 'Dizziness']
            },
            {
              id: '2',
              name: 'Lisinopril',
              dosage: '10mg',
              frequency: 'Once daily',
              startDate: '2024-01-15',
              prescribedBy: 'Dr. Sarah Chen',
              reason: 'Blood pressure control'
            }
          ],
          medicalHistory: [
            {
              id: '1',
              date: '2024-02-15',
              type: 'checkup',
              description: 'Routine health checkup',
              treatment: 'Blood tests, physical examination',
              doctor: 'Dr. Sarah Chen',
              outcome: 'Stable condition, continue current medication',
              followUpRequired: true
            },
            {
              id: '2',
              date: '2024-01-20',
              type: 'emergency',
              description: 'Chest pain and shortness of breath',
              treatment: 'ECG, chest X-ray, medication adjustment',
              doctor: 'Dr. Michael Johnson',
              outcome: 'Anxiety attack, no cardiac issues',
              followUpRequired: true
            }
          ],
          appointments: [
            {
              id: '1',
              date: '2024-03-20',
              time: '10:00 AM',
              type: 'routine',
              doctor: 'Dr. Sarah Chen',
              department: 'General Medicine',
              status: 'scheduled',
              notes: 'Follow-up for diabetes management'
            }
          ],
          emergencyContact: {
            name: 'Mary Smith',
            phone: '+1 234-567-8901',
            relationship: 'Spouse'
          },
          riskLevel: 'medium',
          lastCheckup: '2024-02-15',
          nextCheckup: '2024-03-20',
          immunizations: [
            { name: 'COVID-19', date: '2023-12-01', nextDue: '2024-12-01' },
            { name: 'Flu Shot', date: '2023-10-15', nextDue: '2024-10-15' },
            { name: 'Hepatitis B', date: '2023-06-01' }
          ],
          mentalHealthStatus: 'stable',
          notes: 'Patient requires regular monitoring for chronic conditions'
        },
        {
          id: '2',
          inmateId: 'INM002',
          inmateName: 'Michael Johnson',
          inmateNumber: 'B3521',
          dateOfBirth: '1990-07-22',
          bloodType: 'A-',
          allergies: ['Latex'],
          chronicConditions: ['Asthma'],
          currentMedications: [
            {
              id: '3',
              name: 'Albuterol',
              dosage: '90mcg',
              frequency: 'As needed',
              startDate: '2023-06-01',
              prescribedBy: 'Dr. Emily Wilson',
              reason: 'Asthma control'
            }
          ],
          medicalHistory: [
            {
              id: '3',
              date: '2024-02-01',
              type: 'illness',
              description: 'Severe asthma attack',
              treatment: 'Nebulizer treatment, steroids',
              doctor: 'Dr. Emily Wilson',
              outcome: 'Recovered, medication adjusted',
              followUpRequired: true
            }
          ],
          appointments: [],
          emergencyContact: {
            name: 'Linda Johnson',
            phone: '+1 234-567-8902',
            relationship: 'Mother'
          },
          riskLevel: 'low',
          lastCheckup: '2024-02-01',
          nextCheckup: '2024-05-01',
          immunizations: [
            { name: 'COVID-19', date: '2024-01-15' },
            { name: 'Flu Shot', date: '2023-11-01', nextDue: '2024-11-01' }
          ],
          mentalHealthStatus: 'stable',
          notes: 'Asthma well-controlled with current medication'
        },
        {
          id: '3',
          inmateId: 'INM003',
          inmateName: 'Robert Williams',
          inmateNumber: 'C1892',
          dateOfBirth: '1978-11-08',
          bloodType: 'B+',
          allergies: [],
          chronicConditions: ['Depression', 'PTSD'],
          currentMedications: [
            {
              id: '4',
              name: 'Sertraline',
              dosage: '100mg',
              frequency: 'Once daily',
              startDate: '2023-09-01',
              prescribedBy: 'Dr. James Martinez',
              reason: 'Depression treatment'
            }
          ],
          medicalHistory: [
            {
              id: '4',
              date: '2024-02-10',
              type: 'mental-health',
              description: 'Psychiatric evaluation',
              treatment: 'Therapy session, medication review',
              doctor: 'Dr. James Martinez',
              outcome: 'Showing improvement, continue treatment',
              followUpRequired: true
            }
          ],
          appointments: [
            {
              id: '2',
              date: '2024-03-15',
              time: '2:00 PM',
              type: 'mental-health',
              doctor: 'Dr. James Martinez',
              department: 'Psychiatry',
              status: 'scheduled',
              notes: 'Monthly psychiatric evaluation'
            }
          ],
          emergencyContact: {
            name: 'Susan Williams',
            phone: '+1 234-567-8903',
            relationship: 'Sister'
          },
          riskLevel: 'high',
          lastCheckup: '2024-02-10',
          nextCheckup: '2024-03-15',
          immunizations: [
            { name: 'COVID-19', date: '2023-08-01' },
            { name: 'Flu Shot', date: '2023-10-01', nextDue: '2024-10-01' }
          ],
          mentalHealthStatus: 'treatment',
          notes: 'Requires regular mental health monitoring and support'
        }
      ];
      setRecords(mockRecords);
    } catch (error) {
      console.error('Error loading medical records:', error);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'secondary';
      case 'medium': return 'default';
      case 'high': return 'destructive';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getMentalHealthColor = (status: string) => {
    switch (status) {
      case 'stable': return 'secondary';
      case 'monitoring': return 'default';
      case 'treatment': return 'outline';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const filteredRecords = records.filter(record => {
    const matchesSearch = 
      record.inmateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.inmateNumber.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRisk = filterRisk === 'all' || record.riskLevel === filterRisk;
    return matchesSearch && matchesRisk;
  });

  // Statistics
  const stats = {
    totalPatients: records.length,
    highRisk: records.filter(r => r.riskLevel === 'high' || r.riskLevel === 'critical').length,
    scheduledAppointments: records.reduce((acc, r) => 
      acc + r.appointments.filter(a => a.status === 'scheduled').length, 0),
    activeMedications: records.reduce((acc, r) => acc + r.currentMedications.length, 0),
    mentalHealthCases: records.filter(r => r.mentalHealthStatus !== 'stable').length
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-medium">Medical Records</h1>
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
          <h1 className="text-2xl font-medium mb-2">Medical Records Management</h1>
          <p className="text-muted-foreground">Comprehensive healthcare tracking and management</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Records
          </Button>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Appointment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Schedule New Appointment</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="inmate">Select Inmate</Label>
                  <Select value={newAppointment.inmateId} onValueChange={(value) => 
                    setNewAppointment(prev => ({ ...prev, inmateId: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select inmate" />
                    </SelectTrigger>
                    <SelectContent>
                      {records.map(record => (
                        <SelectItem key={record.id} value={record.inmateId}>
                          {record.inmateName} ({record.inmateNumber})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={newAppointment.date}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="time">Time</Label>
                    <Input
                      id="time"
                      type="time"
                      value={newAppointment.time}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, time: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Appointment Type</Label>
                  <Select value={newAppointment.type} onValueChange={(value) => 
                    setNewAppointment(prev => ({ ...prev, type: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="routine">Routine Checkup</SelectItem>
                      <SelectItem value="follow-up">Follow-up</SelectItem>
                      <SelectItem value="specialist">Specialist</SelectItem>
                      <SelectItem value="mental-health">Mental Health</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="doctor">Doctor</Label>
                  <Input
                    id="doctor"
                    value={newAppointment.doctor}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, doctor: e.target.value }))}
                    placeholder="Dr. Name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="department">Department</Label>
                  <Input
                    id="department"
                    value={newAppointment.department}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, department: e.target.value }))}
                    placeholder="e.g., General Medicine"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    value={newAppointment.notes}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, notes: e.target.value }))}
                    placeholder="Additional notes..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => {
                  console.log('Scheduling appointment:', newAppointment);
                  setShowAddDialog(false);
                }}>
                  Schedule Appointment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Total Patients</p>
              <p className="text-2xl font-medium">{stats.totalPatients}</p>
            </div>
            <User className="h-8 w-8 text-primary opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">High Risk</p>
              <p className="text-2xl font-medium">{stats.highRisk}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-red-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Appointments</p>
              <p className="text-2xl font-medium">{stats.scheduledAppointments}</p>
            </div>
            <Calendar className="h-8 w-8 text-blue-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Medications</p>
              <p className="text-2xl font-medium">{stats.activeMedications}</p>
            </div>
            <Pill className="h-8 w-8 text-green-500 opacity-20" />
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Mental Health</p>
              <p className="text-2xl font-medium">{stats.mentalHealthCases}</p>
            </div>
            <Activity className="h-8 w-8 text-purple-500 opacity-20" />
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <Input
            placeholder="Search by name or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="max-w-sm"
          />
          <Select value={filterRisk} onValueChange={setFilterRisk}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Risk Level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Risks</SelectItem>
              <SelectItem value="low">Low Risk</SelectItem>
              <SelectItem value="medium">Medium Risk</SelectItem>
              <SelectItem value="high">High Risk</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            More Filters
          </Button>
        </div>
      </Card>

      {/* Medical Records List */}
      <div className="grid grid-cols-1 gap-6">
        {filteredRecords.map((record) => (
          <Card key={record.id} className="overflow-hidden">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-12 w-12">
                    <AvatarFallback>
                      {record.inmateName.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-lg">{record.inmateName}</CardTitle>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                      <span>ID: {record.inmateNumber}</span>
                      <span>DOB: {record.dateOfBirth}</span>
                      <span>Blood Type: {record.bloodType}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getRiskColor(record.riskLevel)}>
                    Risk: {record.riskLevel}
                  </Badge>
                  <Badge variant={getMentalHealthColor(record.mentalHealthStatus)}>
                    Mental: {record.mentalHealthStatus}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="medications">Medications</TabsTrigger>
                  <TabsTrigger value="history">History</TabsTrigger>
                  <TabsTrigger value="appointments">Appointments</TabsTrigger>
                  <TabsTrigger value="immunizations">Immunizations</TabsTrigger>
                </TabsList>
                
                <TabsContent value="overview" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Chronic Conditions</h4>
                      <div className="flex flex-wrap gap-2">
                        {record.chronicConditions.length > 0 ? (
                          record.chronicConditions.map((condition, index) => (
                            <Badge key={index} variant="outline">
                              {condition}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">None</span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Allergies</h4>
                      <div className="flex flex-wrap gap-2">
                        {record.allergies.length > 0 ? (
                          record.allergies.map((allergy, index) => (
                            <Badge key={index} variant="destructive">
                              {allergy}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-sm text-muted-foreground">None</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Last Checkup</h4>
                      <p className="text-sm text-muted-foreground">{record.lastCheckup}</p>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Next Checkup</h4>
                      <p className="text-sm text-muted-foreground">{record.nextCheckup}</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Emergency Contact</h4>
                    <p className="text-sm text-muted-foreground">
                      {record.emergencyContact.name} ({record.emergencyContact.relationship}) - {record.emergencyContact.phone}
                    </p>
                  </div>
                  {record.notes && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>{record.notes}</AlertDescription>
                    </Alert>
                  )}
                </TabsContent>

                <TabsContent value="medications" className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Current Medications</h4>
                    <Button size="sm" variant="outline">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Medication
                    </Button>
                  </div>
                  {record.currentMedications.length > 0 ? (
                    <div className="space-y-3">
                      {record.currentMedications.map((med) => (
                        <div key={med.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Pill className="h-4 w-4 text-muted-foreground" />
                                <p className="font-medium">{med.name}</p>
                                <Badge variant="outline">{med.dosage}</Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {med.frequency} • Prescribed by {med.prescribedBy}
                              </p>
                              <p className="text-sm">Reason: {med.reason}</p>
                              {med.sideEffects && (
                                <p className="text-xs text-muted-foreground">
                                  Side effects: {med.sideEffects.join(', ')}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-muted-foreground">Since {med.startDate}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No active medications</p>
                  )}
                </TabsContent>

                <TabsContent value="history" className="space-y-4">
                  <h4 className="font-medium">Medical History</h4>
                  {record.medicalHistory.length > 0 ? (
                    <div className="space-y-3">
                      {record.medicalHistory.map((event) => (
                        <div key={event.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Badge variant={event.type === 'emergency' ? 'destructive' : 'outline'}>
                                  {event.type}
                                </Badge>
                                <p className="font-medium">{event.description}</p>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                Treatment: {event.treatment}
                              </p>
                              <p className="text-sm">
                                Outcome: {event.outcome}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                                <span>Doctor: {event.doctor}</span>
                                <span>Date: {event.date}</span>
                                {event.followUpRequired && (
                                  <Badge variant="outline" className="text-xs">
                                    Follow-up Required
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No medical history recorded</p>
                  )}
                </TabsContent>

                <TabsContent value="appointments" className="space-y-4">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="font-medium">Scheduled Appointments</h4>
                    <Button size="sm" variant="outline">
                      <Calendar className="h-4 w-4 mr-1" />
                      Schedule
                    </Button>
                  </div>
                  {record.appointments.length > 0 ? (
                    <div className="space-y-3">
                      {record.appointments.map((apt) => (
                        <div key={apt.id} className="border rounded-lg p-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-muted-foreground" />
                                <p className="font-medium">
                                  {apt.date} at {apt.time}
                                </p>
                                <Badge variant={apt.status === 'scheduled' ? 'default' : 'outline'}>
                                  {apt.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {apt.type} • {apt.department}
                              </p>
                              <p className="text-sm">Doctor: {apt.doctor}</p>
                              {apt.notes && (
                                <p className="text-xs text-muted-foreground">{apt.notes}</p>
                              )}
                            </div>
                            <Button size="sm" variant="outline">
                              <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No scheduled appointments</p>
                  )}
                </TabsContent>

                <TabsContent value="immunizations" className="space-y-4">
                  <h4 className="font-medium">Immunization Records</h4>
                  {record.immunizations.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {record.immunizations.map((vaccine, index) => (
                        <div key={index} className="border rounded-lg p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Syringe className="h-4 w-4 text-muted-foreground" />
                              <div>
                                <p className="font-medium text-sm">{vaccine.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  Given: {vaccine.date}
                                </p>
                              </div>
                            </div>
                            {vaccine.nextDue && (
                              <Badge variant="outline" className="text-xs">
                                Due: {vaccine.nextDue}
                              </Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No immunization records</p>
                  )}
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-1" />
                  Full Report
                </Button>
                <Button size="sm" onClick={() => setSelectedRecord(record)}>
                  <Stethoscope className="h-4 w-4 mr-1" />
                  View Details
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
