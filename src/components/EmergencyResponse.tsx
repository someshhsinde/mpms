import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Checkbox } from './ui/checkbox';
import { Switch } from './ui/switch';
import { ScrollArea } from './ui/scroll-area';
import { 
  AlertTriangle, Shield, Users, Phone, Radio, Siren,
  MapPin, Clock, Activity, AlertCircle, CheckCircle,
  ChevronRight, Bell, Megaphone, UserCheck, Navigation,
  Timer, Zap, Heart, Truck, Building, Lock, Unlock,
  PhoneCall, MessageSquare, Video, Wifi, WifiOff,
  Target, ShieldAlert, UserX, Play, Pause, StopCircle,
  RefreshCw, Download, Upload, Settings, Info, Plus,
  X, Send, Mic, MicOff, Volume2, VolumeX, Eye
} from 'lucide-react';

interface EmergencyCode {
  code: string;
  name: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  color: string;
  description: string;
  protocol: string[];
  requiredTeams: string[];
}

interface ResponseTeam {
  id: string;
  name: string;
  type: 'tactical' | 'medical' | 'fire' | 'negotiation' | 'command';
  status: 'available' | 'deployed' | 'en-route' | 'off-duty';
  members: number;
  leader: string;
  location: string;
  eta?: string;
  equipment: string[];
}

interface EmergencyIncident {
  id: string;
  code: string;
  status: 'active' | 'contained' | 'resolved';
  location: string;
  startTime: string;
  description: string;
  affectedCount: number;
  threatLevel: 'critical' | 'high' | 'medium' | 'low';
  coordinator: string;
  teams: string[];
  updates: IncidentUpdate[];
}

interface IncidentUpdate {
  id: string;
  timestamp: string;
  author: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'critical';
}

interface CommunicationChannel {
  id: string;
  name: string;
  type: 'radio' | 'phone' | 'intercom' | 'pa';
  status: 'active' | 'standby' | 'offline';
  frequency?: string;
  participants: number;
}

interface EvacuationZone {
  id: string;
  name: string;
  status: 'clear' | 'evacuating' | 'locked' | 'compromised';
  population: number;
  evacuated: number;
  assemblyPoint: string;
}

interface Resource {
  id: string;
  name: string;
  type: 'medical' | 'tactical' | 'fire' | 'communication' | 'transport';
  quantity: number;
  available: number;
  location: string;
  status: 'ready' | 'deployed' | 'maintenance';
}

export function EmergencyResponse() {
  const [activeEmergency, setActiveEmergency] = useState<string | null>('INC-001');
  const [selectedTab, setSelectedTab] = useState('command');
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState<string>('all');
  const [alertLevel, setAlertLevel] = useState<string>('yellow');
  const [commandMessage, setCommandMessage] = useState('');
  const [broadcastActive, setBroadcastActive] = useState(false);

  // Emergency codes
  const emergencyCodes: EmergencyCode[] = [
    {
      code: 'CODE RED',
      name: 'Fire Emergency',
      severity: 'critical',
      color: 'bg-red-600',
      description: 'Fire or smoke detected in facility',
      protocol: ['Activate fire suppression', 'Evacuate affected areas', 'Contact fire department', 'Account for all personnel'],
      requiredTeams: ['Fire Response', 'Medical', 'Evacuation']
    },
    {
      code: 'CODE BLUE',
      name: 'Medical Emergency',
      severity: 'high',
      color: 'bg-blue-600',
      description: 'Life-threatening medical situation',
      protocol: ['Deploy medical team', 'Clear path for EMS', 'Prepare medical bay', 'Notify hospital'],
      requiredTeams: ['Medical', 'Security Escort']
    },
    {
      code: 'CODE YELLOW',
      name: 'Security Breach',
      severity: 'high',
      color: 'bg-yellow-600',
      description: 'Unauthorized access or escape attempt',
      protocol: ['Lock down affected area', 'Deploy tactical teams', 'Initiate pursuit', 'Notify law enforcement'],
      requiredTeams: ['Tactical', 'K9 Unit', 'Perimeter']
    },
    {
      code: 'CODE BLACK',
      name: 'Hostage Situation',
      severity: 'critical',
      color: 'bg-gray-900',
      description: 'Hostage or barricade situation',
      protocol: ['Establish perimeter', 'Deploy negotiation team', 'Evacuate adjacent areas', 'Prepare tactical response'],
      requiredTeams: ['Negotiation', 'Tactical', 'Medical Standby']
    },
    {
      code: 'CODE WHITE',
      name: 'Mass Disturbance',
      severity: 'critical',
      color: 'bg-gray-600',
      description: 'Riot or large-scale disorder',
      protocol: ['Deploy riot control', 'Secure critical areas', 'Isolate instigators', 'Prepare mass casualties'],
      requiredTeams: ['Riot Control', 'Tactical', 'Medical']
    },
    {
      code: 'CODE GREEN',
      name: 'All Clear',
      severity: 'low',
      color: 'bg-green-600',
      description: 'Emergency resolved, resume normal operations',
      protocol: ['Stand down emergency teams', 'Conduct headcount', 'Document incident', 'Begin recovery'],
      requiredTeams: ['All Teams']
    }
  ];

  // Active incidents
  const activeIncidents: EmergencyIncident[] = [
    {
      id: 'INC-001',
      code: 'CODE YELLOW',
      status: 'active',
      location: 'Cell Block D - Level 2',
      startTime: '14:32',
      description: 'Potential escape attempt detected. Two inmates unaccounted for during count.',
      affectedCount: 2,
      threatLevel: 'high',
      coordinator: 'Captain Miller',
      teams: ['Tactical-1', 'K9-Unit', 'Perimeter-Team'],
      updates: [
        {
          id: '1',
          timestamp: '14:32',
          author: 'Officer Johnson',
          message: 'Initial alert - 2 inmates missing from count',
          type: 'warning'
        },
        {
          id: '2',
          timestamp: '14:35',
          author: 'Captain Miller',
          message: 'Lockdown initiated. Search teams deployed.',
          type: 'info'
        },
        {
          id: '3',
          timestamp: '14:38',
          author: 'K9 Handler Smith',
          message: 'K9 unit tracking scent near maintenance area',
          type: 'info'
        },
        {
          id: '4',
          timestamp: '14:41',
          author: 'Tactical-1',
          message: 'One subject located in ventilation shaft',
          type: 'success'
        }
      ]
    }
  ];

  // Response teams
  const responseTeams: ResponseTeam[] = [
    {
      id: 'tactical-1',
      name: 'Tactical Team Alpha',
      type: 'tactical',
      status: 'deployed',
      members: 8,
      leader: 'Sgt. Williams',
      location: 'Cell Block D',
      eta: '2 min',
      equipment: ['Riot shields', 'Less-lethal weapons', 'Breaching tools']
    },
    {
      id: 'medical-1',
      name: 'Medical Response Unit',
      type: 'medical',
      status: 'available',
      members: 4,
      leader: 'Dr. Chen',
      location: 'Medical Bay',
      equipment: ['Trauma kit', 'Defibrillator', 'Stretchers']
    },
    {
      id: 'k9-unit',
      name: 'K9 Search Unit',
      type: 'tactical',
      status: 'deployed',
      members: 3,
      leader: 'Officer Smith',
      location: 'Maintenance Area',
      eta: 'On scene',
      equipment: ['Tracking dogs', 'Detection equipment']
    },
    {
      id: 'negotiation',
      name: 'Crisis Negotiation Team',
      type: 'negotiation',
      status: 'available',
      members: 2,
      leader: 'Lt. Anderson',
      location: 'Command Center',
      equipment: ['Communication devices', 'Recording equipment']
    },
    {
      id: 'fire-team',
      name: 'Fire Suppression Unit',
      type: 'fire',
      status: 'available',
      members: 6,
      leader: 'Chief Rodriguez',
      location: 'Fire Station',
      equipment: ['Fire extinguishers', 'Breathing apparatus', 'Hoses']
    }
  ];

  // Communication channels
  const channels: CommunicationChannel[] = [
    {
      id: '1',
      name: 'Command Channel',
      type: 'radio',
      status: 'active',
      frequency: '155.475 MHz',
      participants: 12
    },
    {
      id: '2',
      name: 'Tactical Net',
      type: 'radio',
      status: 'active',
      frequency: '154.650 MHz',
      participants: 8
    },
    {
      id: '3',
      name: 'Medical Dispatch',
      type: 'phone',
      status: 'active',
      participants: 3
    },
    {
      id: '4',
      name: 'Facility PA System',
      type: 'pa',
      status: 'standby',
      participants: 0
    },
    {
      id: '5',
      name: 'Emergency Hotline',
      type: 'phone',
      status: 'active',
      participants: 2
    }
  ];

  // Evacuation zones
  const evacuationZones: EvacuationZone[] = [
    {
      id: '1',
      name: 'Cell Block A',
      status: 'clear',
      population: 200,
      evacuated: 0,
      assemblyPoint: 'North Yard'
    },
    {
      id: '2',
      name: 'Cell Block B',
      status: 'clear',
      population: 200,
      evacuated: 0,
      assemblyPoint: 'North Yard'
    },
    {
      id: '3',
      name: 'Cell Block C',
      status: 'clear',
      population: 200,
      evacuated: 0,
      assemblyPoint: 'South Yard'
    },
    {
      id: '4',
      name: 'Cell Block D',
      status: 'locked',
      population: 200,
      evacuated: 0,
      assemblyPoint: 'South Yard'
    },
    {
      id: '5',
      name: 'Administrative Wing',
      status: 'evacuating',
      population: 50,
      evacuated: 35,
      assemblyPoint: 'Main Entrance'
    },
    {
      id: '6',
      name: 'Medical Wing',
      status: 'clear',
      population: 30,
      evacuated: 0,
      assemblyPoint: 'Emergency Exit B'
    }
  ];

  // Emergency resources
  const resources: Resource[] = [
    {
      id: '1',
      name: 'Riot Shields',
      type: 'tactical',
      quantity: 50,
      available: 35,
      location: 'Armory',
      status: 'ready'
    },
    {
      id: '2',
      name: 'First Aid Kits',
      type: 'medical',
      quantity: 100,
      available: 92,
      location: 'Multiple',
      status: 'ready'
    },
    {
      id: '3',
      name: 'Fire Extinguishers',
      type: 'fire',
      quantity: 200,
      available: 200,
      location: 'All Zones',
      status: 'ready'
    },
    {
      id: '4',
      name: 'Emergency Radios',
      type: 'communication',
      quantity: 75,
      available: 45,
      location: 'Command Center',
      status: 'ready'
    },
    {
      id: '5',
      name: 'Transport Vehicles',
      type: 'transport',
      quantity: 10,
      available: 8,
      location: 'Motor Pool',
      status: 'ready'
    },
    {
      id: '6',
      name: 'Tear Gas Canisters',
      type: 'tactical',
      quantity: 100,
      available: 100,
      location: 'Armory',
      status: 'ready'
    }
  ];

  const sendCommand = () => {
    if (commandMessage.trim()) {
      console.log('Sending command:', commandMessage);
      setCommandMessage('');
    }
  };

  const activateEmergencyCode = (code: string) => {
    console.log('Activating emergency code:', code);
    setAlertLevel(code === 'CODE RED' || code === 'CODE BLACK' ? 'red' : 
                  code === 'CODE YELLOW' || code === 'CODE BLUE' ? 'yellow' : 
                  code === 'CODE GREEN' ? 'green' : 'yellow');
  };

  const deployTeam = (teamId: string) => {
    console.log('Deploying team:', teamId);
  };

  useEffect(() => {
    if (isLiveMode) {
      const interval = setInterval(() => {
        console.log('Updating emergency status...');
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [isLiveMode]);

  return (
    <div className="space-y-6">
      {/* Emergency Header */}
      <div className={`p-4 rounded-lg ${
        alertLevel === 'red' ? 'bg-red-600' : 
        alertLevel === 'yellow' ? 'bg-yellow-600' : 
        'bg-green-600'
      } text-white`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Siren className="h-6 w-6 animate-pulse" />
            <div>
              <h1 className="text-2xl font-bold">Emergency Response Center</h1>
              <p className="text-white/90">
                {activeEmergency ? `Active Emergency: ${activeIncidents[0]?.code}` : 'No Active Emergencies'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-white text-black">
              <Clock className="h-3 w-3 mr-1" />
              {new Date().toLocaleTimeString()}
            </Badge>
            <div className="flex items-center gap-2 px-3 py-1 bg-white/20 rounded-lg">
              <Switch
                checked={isLiveMode}
                onCheckedChange={setIsLiveMode}
                id="live-mode"
              />
              <Label htmlFor="live-mode" className="text-sm text-white">
                {isLiveMode ? 'LIVE' : 'TRAINING'}
              </Label>
            </div>
            {isLiveMode && (
              <div className="flex items-center gap-1">
                <div className="h-2 w-2 bg-white rounded-full animate-pulse" />
                <span className="text-xs">Recording</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-2">
        {emergencyCodes.map((code) => (
          <Button
            key={code.code}
            variant={code.severity === 'critical' ? 'destructive' : 
                    code.severity === 'high' ? 'secondary' : 
                    'outline'}
            className="h-20"
            onClick={() => activateEmergencyCode(code.code)}
          >
            <div className="text-center">
              <div className={`w-4 h-4 rounded-full ${code.color} mx-auto mb-1`} />
              <p className="font-bold text-xs">{code.code}</p>
              <p className="text-xs opacity-90">{code.name}</p>
            </div>
          </Button>
        ))}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="command">Command</TabsTrigger>
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="communications">Comms</TabsTrigger>
          <TabsTrigger value="evacuation">Evacuation</TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
          <TabsTrigger value="protocols">Protocols</TabsTrigger>
        </TabsList>

        <TabsContent value="command" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Active Incident */}
            <Card className="md:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Active Incident</CardTitle>
                  <Badge variant="destructive" className="animate-pulse">
                    <Activity className="h-3 w-3 mr-1" />
                    ACTIVE
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                {activeIncidents.map((incident) => (
                  <div key={incident.id} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Location</p>
                        <p className="font-medium flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {incident.location}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Started</p>
                        <p className="font-medium flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          {incident.startTime}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Coordinator</p>
                        <p className="font-medium flex items-center gap-1">
                          <UserCheck className="h-4 w-4" />
                          {incident.coordinator}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Affected</p>
                        <p className="font-medium flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {incident.affectedCount} persons
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Description</p>
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{incident.description}</AlertDescription>
                      </Alert>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Deployed Teams</p>
                      <div className="flex flex-wrap gap-2">
                        {incident.teams.map((team) => (
                          <Badge key={team} variant="secondary">
                            <Shield className="h-3 w-3 mr-1" />
                            {team}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Live Updates */}
                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Live Updates</p>
                      <ScrollArea className="h-48 border rounded-lg p-3">
                        <div className="space-y-2">
                          {incident.updates.map((update) => (
                            <div key={update.id} className="flex gap-2 text-sm">
                              <span className="text-muted-foreground">{update.timestamp}</span>
                              <div className="flex-1">
                                <span className="font-medium">{update.author}:</span>
                                <span className="ml-1">{update.message}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Command Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Command Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Button className="w-full" variant="destructive">
                    <Lock className="h-4 w-4 mr-2" />
                    Initiate Full Lockdown
                  </Button>
                  <Button className="w-full" variant="secondary">
                    <Megaphone className="h-4 w-4 mr-2" />
                    Facility-Wide Broadcast
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Phone className="h-4 w-4 mr-2" />
                    Contact External Agencies
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    Recall Off-Duty Staff
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label>Quick Command</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter command..."
                      value={commandMessage}
                      onChange={(e) => setCommandMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && sendCommand()}
                    />
                    <Button size="icon" onClick={sendCommand}>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Broadcast Message</Label>
                  <Textarea
                    placeholder="Enter broadcast message..."
                    className="h-20"
                  />
                  <div className="flex gap-2">
                    <Button 
                      variant={broadcastActive ? "destructive" : "default"}
                      className="flex-1"
                      onClick={() => setBroadcastActive(!broadcastActive)}
                    >
                      {broadcastActive ? (
                        <>
                          <MicOff className="h-4 w-4 mr-2" />
                          Stop Broadcast
                        </>
                      ) : (
                        <>
                          <Mic className="h-4 w-4 mr-2" />
                          Start Broadcast
                        </>
                      )}
                    </Button>
                    <Button size="icon" variant="outline">
                      <Volume2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Situation Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Situation Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-600">1</div>
                  <p className="text-sm text-muted-foreground">Active Incidents</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">3</div>
                  <p className="text-sm text-muted-foreground">Teams Deployed</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-600">1</div>
                  <p className="text-sm text-muted-foreground">Zones Locked</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">35</div>
                  <p className="text-sm text-muted-foreground">Staff On Scene</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">0</div>
                  <p className="text-sm text-muted-foreground">Casualties</p>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">18</div>
                  <p className="text-sm text-muted-foreground">Minutes Elapsed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="teams" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {responseTeams.map((team) => (
              <Card key={team.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{team.name}</CardTitle>
                    <Badge variant={
                      team.status === 'deployed' ? 'destructive' :
                      team.status === 'en-route' ? 'secondary' :
                      team.status === 'available' ? 'outline' :
                      'secondary'
                    }>
                      {team.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Leader</p>
                        <p className="font-medium">{team.leader}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Members</p>
                        <p className="font-medium">{team.members} personnel</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium">{team.location}</p>
                      </div>
                      {team.eta && (
                        <div>
                          <p className="text-muted-foreground">ETA</p>
                          <p className="font-medium">{team.eta}</p>
                        </div>
                      )}
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Equipment</p>
                      <div className="flex flex-wrap gap-1">
                        {team.equipment.map((item, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      {team.status === 'available' && (
                        <Button size="sm" className="flex-1" onClick={() => deployTeam(team.id)}>
                          <Navigation className="h-4 w-4 mr-1" />
                          Deploy
                        </Button>
                      )}
                      {team.status === 'deployed' && (
                        <Button size="sm" variant="secondary" className="flex-1">
                          <UserCheck className="h-4 w-4 mr-1" />
                          Recall
                        </Button>
                      )}
                      <Button size="sm" variant="outline">
                        <Phone className="h-4 w-4 mr-1" />
                        Contact
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Team Coordination */}
          <Card>
            <CardHeader>
              <CardTitle>Team Coordination Matrix</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div className="font-medium">Team Type</div>
                  <div className="font-medium text-center">Available</div>
                  <div className="font-medium text-center">Deployed</div>
                  <div className="font-medium text-center">Total</div>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>Tactical</div>
                  <div className="text-center">2</div>
                  <div className="text-center text-orange-600">2</div>
                  <div className="text-center">4</div>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>Medical</div>
                  <div className="text-center">3</div>
                  <div className="text-center text-orange-600">0</div>
                  <div className="text-center">3</div>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>Fire Response</div>
                  <div className="text-center">2</div>
                  <div className="text-center text-orange-600">0</div>
                  <div className="text-center">2</div>
                </div>
                <div className="grid grid-cols-4 gap-4 text-sm">
                  <div>Negotiation</div>
                  <div className="text-center">1</div>
                  <div className="text-center text-orange-600">0</div>
                  <div className="text-center">1</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communications" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Active Channels */}
            <Card>
              <CardHeader>
                <CardTitle>Communication Channels</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {channels.map((channel) => (
                    <div key={channel.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        {channel.type === 'radio' && <Radio className="h-5 w-5" />}
                        {channel.type === 'phone' && <Phone className="h-5 w-5" />}
                        {channel.type === 'intercom' && <MessageSquare className="h-5 w-5" />}
                        {channel.type === 'pa' && <Megaphone className="h-5 w-5" />}
                        <div>
                          <p className="font-medium">{channel.name}</p>
                          {channel.frequency && (
                            <p className="text-xs text-muted-foreground">{channel.frequency}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {channel.participants > 0 && (
                          <Badge variant="outline">
                            <Users className="h-3 w-3 mr-1" />
                            {channel.participants}
                          </Badge>
                        )}
                        <Badge variant={channel.status === 'active' ? 'default' : 'secondary'}>
                          {channel.status === 'active' ? (
                            <Wifi className="h-3 w-3 mr-1" />
                          ) : (
                            <WifiOff className="h-3 w-3 mr-1" />
                          )}
                          {channel.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Emergency Contacts */}
            <Card>
              <CardHeader>
                <CardTitle>Emergency Contacts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Local Police</p>
                      <p className="text-sm text-muted-foreground">911</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <PhoneCall className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Fire Department</p>
                      <p className="text-sm text-muted-foreground">555-0102</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <PhoneCall className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Hospital EMS</p>
                      <p className="text-sm text-muted-foreground">555-0103</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <PhoneCall className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">State Police</p>
                      <p className="text-sm text-muted-foreground">555-0104</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <PhoneCall className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">DOC Headquarters</p>
                      <p className="text-sm text-muted-foreground">555-0105</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <PhoneCall className="h-4 w-4 mr-1" />
                      Call
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Communication Log */}
          <Card>
            <CardHeader>
              <CardTitle>Communication Log</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-64">
                <div className="space-y-2 text-sm">
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">14:45:32</span>
                    <span className="font-medium">[COMMAND]</span>
                    <span>All units, maintain current positions</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">14:44:18</span>
                    <span className="font-medium">[TACTICAL-1]</span>
                    <span>Subject in custody, requesting medical</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">14:43:45</span>
                    <span className="font-medium">[K9-UNIT]</span>
                    <span>Second subject located, pursuing</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">14:42:10</span>
                    <span className="font-medium">[MEDICAL]</span>
                    <span>Medical team standing by at checkpoint</span>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-muted-foreground">14:41:22</span>
                    <span className="font-medium">[PERIMETER]</span>
                    <span>Perimeter secure, no breaches detected</span>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="evacuation" className="space-y-6">
          {/* Evacuation Status */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Facility Evacuation Status</CardTitle>
                <div className="flex gap-2">
                  <Button size="sm" variant="destructive">
                    <Siren className="h-4 w-4 mr-1" />
                    Evacuate All
                  </Button>
                  <Button size="sm" variant="outline">
                    <Bell className="h-4 w-4 mr-1" />
                    Sound Alarm
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {evacuationZones.map((zone) => (
                  <div key={zone.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`h-3 w-3 rounded-full ${
                        zone.status === 'clear' ? 'bg-green-600' :
                        zone.status === 'evacuating' ? 'bg-yellow-600' :
                        zone.status === 'locked' ? 'bg-red-600' :
                        'bg-gray-600'
                      }`} />
                      <div>
                        <p className="font-medium">{zone.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Assembly: {zone.assemblyPoint}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {zone.evacuated}/{zone.population}
                        </p>
                        <p className="text-xs text-muted-foreground">evacuated</p>
                      </div>
                      <Badge variant={
                        zone.status === 'clear' ? 'outline' :
                        zone.status === 'evacuating' ? 'secondary' :
                        zone.status === 'locked' ? 'destructive' :
                        'secondary'
                      }>
                        {zone.status === 'locked' && <Lock className="h-3 w-3 mr-1" />}
                        {zone.status === 'evacuating' && <Users className="h-3 w-3 mr-1" />}
                        {zone.status.toUpperCase()}
                      </Badge>
                      <Select defaultValue="no-action">
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no-action">No Action</SelectItem>
                          <SelectItem value="evacuate">Evacuate</SelectItem>
                          <SelectItem value="lockdown">Lockdown</SelectItem>
                          <SelectItem value="clear">Clear</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold">35</p>
                    <p className="text-sm text-muted-foreground">Total Evacuated</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">1,275</p>
                    <p className="text-sm text-muted-foreground">Remaining</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">2.7%</p>
                    <p className="text-sm text-muted-foreground">Complete</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Evacuation Routes */}
          <Card>
            <CardHeader>
              <CardTitle>Evacuation Routes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Facility evacuation map</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="space-y-6">
          {/* Available Resources */}
          <Card>
            <CardHeader>
              <CardTitle>Emergency Resources</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {resources.map((resource) => (
                  <div key={resource.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {resource.type === 'medical' && <Heart className="h-5 w-5 text-red-600" />}
                      {resource.type === 'tactical' && <Shield className="h-5 w-5 text-blue-600" />}
                      {resource.type === 'fire' && <Truck className="h-5 w-5 text-orange-600" />}
                      {resource.type === 'communication' && <Radio className="h-5 w-5 text-purple-600" />}
                      {resource.type === 'transport' && <Truck className="h-5 w-5 text-green-600" />}
                      <div>
                        <p className="font-medium">{resource.name}</p>
                        <p className="text-sm text-muted-foreground">{resource.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">{resource.available}/{resource.quantity}</p>
                        <Progress value={(resource.available / resource.quantity) * 100} className="w-20 h-2" />
                      </div>
                      <Badge variant={resource.status === 'ready' ? 'outline' : 'secondary'}>
                        {resource.status}
                      </Badge>
                      <Button size="sm" variant="outline">Deploy</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Resource Requests */}
          <Card>
            <CardHeader>
              <CardTitle>Resource Requests</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Tactical-1 Request</AlertTitle>
                  <AlertDescription>
                    Requesting 10 additional riot shields and tear gas canisters
                  </AlertDescription>
                  <div className="flex gap-2 mt-2">
                    <Button size="sm">Approve</Button>
                    <Button size="sm" variant="outline">Deny</Button>
                  </div>
                </Alert>
                <Alert>
                  <Heart className="h-4 w-4" />
                  <AlertTitle>Medical Team Request</AlertTitle>
                  <AlertDescription>
                    Requesting ambulance standby at north gate
                  </AlertDescription>
                  <div className="flex gap-2 mt-2">
                    <Button size="sm">Approve</Button>
                    <Button size="sm" variant="outline">Deny</Button>
                  </div>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="protocols" className="space-y-6">
          {/* Emergency Protocols */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {emergencyCodes.map((code) => (
              <Card key={code.code}>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full ${code.color}`} />
                    <CardTitle className="text-base">{code.code}: {code.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Description</p>
                      <p className="text-sm">{code.description}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Protocol Steps</p>
                      <ol className="space-y-1">
                        {code.protocol.map((step, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <span className="font-medium">{idx + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Required Teams</p>
                      <div className="flex flex-wrap gap-1">
                        {code.requiredTeams.map((team) => (
                          <Badge key={team} variant="outline" className="text-xs">
                            {team}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button size="sm" className="w-full" onClick={() => activateEmergencyCode(code.code)}>
                      Activate {code.code}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Protocol Checklist */}
          <Card>
            <CardHeader>
              <CardTitle>Active Protocol Checklist</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Checkbox id="lockdown" defaultChecked />
                  <Label htmlFor="lockdown">Facility lockdown initiated</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="count" defaultChecked />
                  <Label htmlFor="count">Inmate count in progress</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="teams" defaultChecked />
                  <Label htmlFor="teams">Response teams deployed</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="external" />
                  <Label htmlFor="external">External agencies notified</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="medical" />
                  <Label htmlFor="medical">Medical team on standby</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="command" defaultChecked />
                  <Label htmlFor="command">Command center activated</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="recording" defaultChecked />
                  <Label htmlFor="recording">Incident recording started</Label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
