import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { AlertTriangle, FileText, Clock, Users, Eye, Search, Filter, Plus, RefreshCw } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { api } from '../utils/api';

export function IncidentManagement() {
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [incidents, setIncidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newIncident, setNewIncident] = useState({
    type: '',
    location: '',
    description: '',
    severity: 'medium',
    reporter: 'Staff Member',
    involved: ''
  });

  const loadIncidents = async () => {
    try {
      setLoading(true);
      setError(null);

      // Initialize default incidents if needed
      await initializeIncidentsData();

      const incidentsData = await api.getIncidents({ status: filterStatus, severity: filterSeverity });
      setIncidents(incidentsData);
    } catch (err) {
      console.error('Error loading incidents:', err);
      setError('Failed to load incidents');
    } finally {
      setLoading(false);
    }
  };

  const initializeIncidentsData = async () => {
    try {
      const defaultIncidents = [
        {
          type: 'Physical Altercation',
          severity: 'high',
          status: 'investigating',
          location: 'Cell Block A - Recreation',
          reporter: 'AI Detection System',
          time: '2024-01-15 14:32:15',
          involved: ['Inmate #A2847', 'Inmate #A2903'],
          description: 'Automated violence detection triggered. Two inmates engaged in physical altercation.',
          evidence: ['Video: CAM-001', 'Audio Recording', 'Staff Report'],
          assignedTo: 'Officer Rodriguez'
        },
        {
          type: 'Contraband Discovery',
          severity: 'medium',
          status: 'resolved',
          location: 'Cell Block B - Cell 247',
          reporter: 'Officer Johnson',
          time: '2024-01-15 11:15:30',
          involved: ['Inmate #B1456'],
          description: 'Improvised weapon discovered during routine cell inspection.',
          evidence: ['Photos', 'Physical Evidence', 'Statement'],
          assignedTo: 'Investigator Smith'
        },
        {
          type: 'Medical Emergency',
          severity: 'critical',
          status: 'resolved',
          location: 'Dining Hall',
          reporter: 'AI Behavioral Analysis',
          time: '2024-01-15 08:45:22',
          involved: ['Inmate #C3421'],
          description: 'Inmate collapsed during breakfast. Medical team responded immediately.',
          evidence: ['Video: CAM-003', 'Medical Report', 'Witness Statements'],
          assignedTo: 'Medical Staff'
        },
        {
          type: 'Unauthorized Area Access',
          severity: 'medium',
          status: 'pending',
          location: 'Maintenance Corridor',
          reporter: 'Access Control System',
          time: '2024-01-14 22:18:45',
          involved: ['Inmate #A1829'],
          description: 'Inmate detected in restricted maintenance area during lockdown.',
          evidence: ['Access Logs', 'Video: CAM-007', 'Movement Tracking'],
          assignedTo: 'Officer Williams'
        },
        {
          type: 'Behavioral Anomaly',
          severity: 'low',
          status: 'monitoring',
          location: 'Cell Block C',
          reporter: 'AI Behavioral Analysis',
          time: '2024-01-14 16:30:12',
          involved: ['Inmate #C2156'],
          description: 'Unusual behavioral patterns detected. Increased agitation levels.',
          evidence: ['Behavioral Analysis Report', 'Video Compilation'],
          assignedTo: 'Psychologist Dr. Chen'
        }
      ];
      // Store these in the backend
    } catch (error) {
      console.error('Error initializing incidents data:', error);
    }
  };

  useEffect(() => {
    loadIncidents();
  }, [filterStatus, filterSeverity]);

  const handleCreateIncident = async () => {
    try {
      const incident = {
        ...newIncident,
        involved: newIncident.involved.split(',').map(s => s.trim()).filter(Boolean),
        evidence: []
      };

      const createdIncident = await api.createIncident(incident);
      setIncidents(prev => [createdIncident, ...prev]);
      setShowCreateDialog(false);
      setNewIncident({
        type: '',
        location: '',
        description: '',
        severity: 'medium',
        reporter: 'Staff Member',
        involved: ''
      });
    } catch (error) {
      console.error('Error creating incident:', error);
    }
  };

  const handleUpdateIncidentStatus = async (incidentId: string, newStatus: string) => {
    try {
      const updatedIncident = await api.updateIncident(incidentId, { status: newStatus });
      setIncidents(prev => prev.map((inc: any) => 
        inc.id === incidentId ? updatedIncident : inc
      ));
    } catch (error) {
      console.error('Error updating incident:', error);
    }
  };

  const filteredIncidents = incidents;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'secondary';
      case 'investigating': return 'destructive';
      case 'pending': return 'outline';
      case 'monitoring': return 'secondary';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Incident Management</h1>
          <p className="text-muted-foreground">Loading incidents...</p>
        </div>
        <div className="space-y-4">
          {[1,2,3].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-32 bg-muted rounded"></div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Incident Management</h1>
          <p className="text-muted-foreground">Track, investigate, and resolve security incidents</p>
        </div>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error}. <Button variant="outline" size="sm" onClick={loadIncidents} className="ml-2">
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Incident Management</h1>
          <p className="text-muted-foreground">Track, investigate, and resolve security incidents</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadIncidents}>
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </Button>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Incident
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Incident</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="type">Incident Type</Label>
                  <Input
                    id="type"
                    value={newIncident.type}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, type: e.target.value }))}
                    placeholder="e.g., Physical Altercation, Contraband"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={newIncident.location}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="e.g., Cell Block A, Recreation Area"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="severity">Severity</Label>
                  <Select value={newIncident.severity} onValueChange={(value) => setNewIncident(prev => ({ ...prev, severity: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="involved">Involved Parties</Label>
                  <Input
                    id="involved"
                    value={newIncident.involved}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, involved: e.target.value }))}
                    placeholder="Comma-separated: Inmate #A123, Staff Name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={newIncident.description}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Detailed description of the incident..."
                    rows={3}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="reporter">Reporter</Label>
                  <Input
                    id="reporter"
                    value={newIncident.reporter}
                    onChange={(e) => setNewIncident(prev => ({ ...prev, reporter: e.target.value }))}
                    placeholder="Who reported this incident"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateIncident}>
                  Create Incident
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Filters:</span>
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="investigating">Investigating</SelectItem>
              <SelectItem value="monitoring">Monitoring</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterSeverity} onValueChange={setFilterSeverity}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
      </Card>

      {/* Incidents List */}
      <div className="space-y-4">
        {filteredIncidents.map((incident) => (
          <Card key={incident.id} className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-medium">{incident.id}</h3>
                  <Badge variant={getSeverityColor(incident.severity)}>
                    {incident.severity}
                  </Badge>
                  <Badge variant={getStatusColor(incident.status)}>
                    {incident.status}
                  </Badge>
                </div>
                <p className="font-medium text-primary">{incident.type}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {incident.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-3 w-3" />
                    {incident.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {incident.involved.length} involved
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <FileText className="h-4 w-4 mr-1" />
                  Report
                </Button>
                <Select onValueChange={(value) => handleUpdateIncidentStatus(incident.id, value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue placeholder="Update" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="monitoring">Monitoring</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
                <Button size="sm">
                  <Eye className="h-4 w-4 mr-1" />
                  Investigate
                </Button>
              </div>
            </div>

            <Tabs defaultValue="details" className="w-full">
              <TabsList>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="evidence">Evidence</TabsTrigger>
                <TabsTrigger value="timeline">Timeline</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="mt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">{incident.description}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2">Involved Parties</h4>
                      <div className="space-y-1">
                        {incident.involved.map((party, index) => (
                          <p key={index} className="text-sm text-muted-foreground">{party}</p>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Assignment</h4>
                      <p className="text-sm text-muted-foreground">Assigned to: {incident.assignedTo}</p>
                      <p className="text-sm text-muted-foreground">Reported by: {incident.reporter}</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="evidence" className="mt-4">
                <div>
                  <h4 className="font-medium mb-2">Evidence Collected</h4>
                  <div className="space-y-2">
                    {incident.evidence.map((item, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-muted/50 rounded">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="timeline" className="mt-4">
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-primary rounded-full" />
                    <div>
                      <p className="text-sm font-medium">Incident Reported</p>
                      <p className="text-xs text-muted-foreground">{incident.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full" />
                    <div>
                      <p className="text-sm font-medium">Investigation Assigned</p>
                      <p className="text-xs text-muted-foreground">5 minutes later</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full" />
                    <div>
                      <p className="text-sm font-medium">Evidence Collection Started</p>
                      <p className="text-xs text-muted-foreground">15 minutes later</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        ))}
      </div>
    </div>
  );
}