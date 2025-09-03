import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Slider } from './ui/slider';
import { 
  Camera, Shield, Activity, AlertTriangle, MapPin, Users, 
  Radio, Cpu, Wifi, Battery, Signal, Thermometer,
  Heart, Hospital, TestTube, Pill, Phone, Video,
  Siren, Bell, MessageSquare, Map, Navigation, Layers,
  BookOpen, Award, Brain, BarChart3, Database, Cloud,
  Eye, Lock, Unlock, Settings, Download, Upload,
  Play, Pause, RotateCw, ZoomIn, ZoomOut, Maximize,
  Wind, Droplets, Flame, RadioIcon, AlertCircle, ShieldAlert,
  Zap, Gauge, TrendingUp, Target, Clock, Calendar,
  CheckCircle, XCircle, Info, HelpCircle, ChevronRight,
  Plane, Smartphone, Monitor, Server, HardDrive, Network
} from 'lucide-react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ComposedChart
} from 'recharts';

// Mock data for various systems
const surveillanceFeeds = [
  { id: 'CAM001', location: 'Main Entrance', status: 'active', ai: true, type: 'CCTV', resolution: '4K', fps: 30 },
  { id: 'CAM002', location: 'Cell Block A', status: 'active', ai: true, type: 'CCTV', resolution: '1080p', fps: 25 },
  { id: 'BC001', location: 'Officer Smith', status: 'recording', ai: false, type: 'Body Cam', battery: 85 },
  { id: 'DRONE01', location: 'Perimeter North', status: 'patrolling', ai: true, type: 'Drone', battery: 72, altitude: 120 },
  { id: 'CAM003', location: 'Recreation Yard', status: 'active', ai: true, type: 'CCTV', resolution: '4K', fps: 30 },
  { id: 'BC002', location: 'Officer Johnson', status: 'standby', ai: false, type: 'Body Cam', battery: 92 },
  { id: 'DRONE02', location: 'Perimeter South', status: 'charging', ai: true, type: 'Drone', battery: 15 },
  { id: 'CAM004', location: 'Medical Wing', status: 'active', ai: true, type: 'CCTV', resolution: '1080p', fps: 25 }
];

const sensorData = [
  { id: 'IOT001', type: 'Temperature', location: 'Block A', value: 22.5, unit: '°C', status: 'normal' },
  { id: 'IOT002', type: 'Humidity', location: 'Block A', value: 45, unit: '%', status: 'normal' },
  { id: 'GAS001', type: 'CO2', location: 'Kitchen', value: 400, unit: 'ppm', status: 'normal' },
  { id: 'GAS002', type: 'Methane', location: 'Block B', value: 0.2, unit: 'ppm', status: 'normal' },
  { id: 'RAD001', type: 'Radiation', location: 'Medical', value: 0.12, unit: 'μSv/h', status: 'normal' },
  { id: 'FIRE001', type: 'Smoke', location: 'Workshop', value: 0, unit: '%', status: 'normal' },
  { id: 'IOT003', type: 'Motion', location: 'Corridor 3', value: 12, unit: 'events/hr', status: 'elevated' },
  { id: 'IOT004', type: 'Sound', location: 'Cafeteria', value: 65, unit: 'dB', status: 'normal' }
];

const healthRecords = [
  { id: 'HR001', inmate: 'John Doe', tests: ['TB', 'HIV', 'Covid'], status: 'cleared', lastCheck: '2024-01-15' },
  { id: 'HR002', inmate: 'Jane Smith', tests: ['Hepatitis', 'Covid'], status: 'quarantine', lastCheck: '2024-01-18' },
  { id: 'HR003', inmate: 'Bob Johnson', tests: ['Malaria', 'TB'], status: 'treatment', lastCheck: '2024-01-17' },
  { id: 'HR004', inmate: 'Alice Brown', tests: ['Covid', 'HIV'], status: 'cleared', lastCheck: '2024-01-19' },
  { id: 'HR005', inmate: 'Charlie Wilson', tests: ['TB'], status: 'pending', lastCheck: '2024-01-20' }
];

const emergencyProtocols = [
  { id: 'EP001', name: 'Fire Evacuation', type: 'fire', status: 'ready', lastDrill: '2024-01-10' },
  { id: 'EP002', name: 'Riot Response', type: 'security', status: 'ready', lastDrill: '2024-01-05' },
  { id: 'EP003', name: 'Medical Emergency', type: 'medical', status: 'ready', lastDrill: '2024-01-12' },
  { id: 'EP004', name: 'Natural Disaster', type: 'disaster', status: 'updating', lastDrill: '2023-12-20' },
  { id: 'EP005', name: 'Epidemic Containment', type: 'health', status: 'ready', lastDrill: '2024-01-08' }
];

const trainingModules = [
  { id: 'TM001', name: 'Crisis Management', type: 'emergency', completion: 85, participants: 45 },
  { id: 'TM002', name: 'AI System Operation', type: 'technical', completion: 72, participants: 38 },
  { id: 'TM003', name: 'Health Protocols', type: 'medical', completion: 90, participants: 52 },
  { id: 'TM004', name: 'Drone Operations', type: 'surveillance', completion: 65, participants: 12 },
  { id: 'TM005', name: 'De-escalation Techniques', type: 'security', completion: 88, participants: 60 }
];

const systemMetrics = [
  { time: '00:00', incidents: 2, alerts: 5, responses: 3, efficiency: 85 },
  { time: '04:00', incidents: 1, alerts: 3, responses: 2, efficiency: 92 },
  { time: '08:00', incidents: 4, alerts: 8, responses: 6, efficiency: 78 },
  { time: '12:00', incidents: 3, alerts: 6, responses: 4, efficiency: 83 },
  { time: '16:00', incidents: 5, alerts: 9, responses: 7, efficiency: 75 },
  { time: '20:00', incidents: 2, alerts: 4, responses: 3, efficiency: 88 }
];

const IntegratedSurveillanceNetwork: React.FC = () => {
  const [activeTab, setActiveTab] = useState('surveillance');
  const [selectedFeed, setSelectedFeed] = useState(surveillanceFeeds[0]);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [alertLevel, setAlertLevel] = useState('normal');
  const [commandMode, setCommandMode] = useState('monitor');
  const [deploymentPhase, setDeploymentPhase] = useState('phase3');

  // Real-time simulation
  const [realTimeData, setRealTimeData] = useState({
    activeAlerts: 3,
    systemHealth: 94,
    threatLevel: 'low',
    personnelOnDuty: 42,
    inmatesMonitored: 850,
    zonesSecured: 12
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setRealTimeData(prev => ({
        ...prev,
        activeAlerts: Math.max(0, prev.activeAlerts + Math.floor(Math.random() * 3) - 1),
        systemHealth: Math.min(100, Math.max(85, prev.systemHealth + Math.random() * 4 - 2)),
        personnelOnDuty: Math.max(35, Math.min(50, prev.personnelOnDuty + Math.floor(Math.random() * 3) - 1))
      }));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const renderSurveillanceTab = () => (
    <div className="space-y-6">
      {/* Surveillance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Cameras</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {surveillanceFeeds.filter(f => f.status === 'active').length}/{surveillanceFeeds.length}
            </div>
            <Progress value={85} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">AI Analytics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="text-2xl font-bold">{aiEnabled ? 'Active' : 'Disabled'}</div>
              <Switch checked={aiEnabled} onCheckedChange={setAiEnabled} />
            </div>
            <p className="text-xs text-muted-foreground mt-2">Behavior detection enabled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Drone Coverage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2/3 Active</div>
            <div className="flex gap-2 mt-2">
              <Badge variant="default">North</Badge>
              <Badge variant="secondary">South</Badge>
              <Badge variant="outline">Charging</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">3D Mapping</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground mt-2">Facility mapped</p>
            <Button size="sm" variant="outline" className="mt-2 w-full">
              <Map className="h-3 w-3 mr-1" />
              View Map
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Camera Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Camera Feeds</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <ZoomIn className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline">
                <Maximize className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="outline">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {surveillanceFeeds.map((feed) => (
              <div
                key={feed.id}
                className={`relative border rounded-lg p-3 cursor-pointer transition-all ${
                  selectedFeed.id === feed.id ? 'border-primary ring-2 ring-primary/20' : ''
                }`}
                onClick={() => setSelectedFeed(feed)}
              >
                <div className="aspect-video bg-muted rounded mb-2 flex items-center justify-center">
                  {feed.type === 'Drone' ? (
                    <Plane className="h-8 w-8 text-muted-foreground" />
                  ) : feed.type === 'Body Cam' ? (
                    <Video className="h-8 w-8 text-muted-foreground" />
                  ) : (
                    <Camera className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium">{feed.id}</span>
                    {feed.ai && <Badge variant="secondary" className="text-xs">AI</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground">{feed.location}</p>
                  <div className="flex items-center justify-between">
                    <Badge
                      variant={feed.status === 'active' ? 'default' : feed.status === 'recording' ? 'secondary' : 'outline'}
                      className="text-xs"
                    >
                      {feed.status}
                    </Badge>
                    {feed.battery && (
                      <div className="flex items-center gap-1">
                        <Battery className="h-3 w-3" />
                        <span className="text-xs">{feed.battery}%</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Analytics Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle>AI Behavior Analytics</CardTitle>
          <CardDescription>Real-time threat detection and pattern analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Crowd Density Analysis</Label>
              <ResponsiveContainer width="100%" height={100}>
                <AreaChart data={systemMetrics}>
                  <Area type="monotone" dataKey="incidents" stroke="#8884d8" fill="#8884d8" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div>
              <Label>Anomaly Detection Rate</Label>
              <div className="flex items-center gap-2 mt-4">
                <Gauge className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">12/hr</p>
                  <p className="text-xs text-muted-foreground">Suspicious activities</p>
                </div>
              </div>
            </div>
            <div>
              <Label>Facial Recognition Matches</Label>
              <div className="flex items-center gap-2 mt-4">
                <Eye className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">847</p>
                  <p className="text-xs text-muted-foreground">Identified today</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderDetectionTab = () => (
    <div className="space-y-6">
      {/* Sensor Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">IoT Sensors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">48</div>
            <p className="text-xs text-muted-foreground">Active sensors</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Gas Detectors</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Normal</div>
            <p className="text-xs text-muted-foreground">All clear</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Radiation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0.12</div>
            <p className="text-xs text-muted-foreground">μSv/h (safe)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Fire Alarms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Ready</div>
            <p className="text-xs text-muted-foreground">All zones</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Water Quality</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground">Purity level</p>
          </CardContent>
        </Card>
      </div>

      {/* Sensor Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Multi-Sensor Network</CardTitle>
            <Button size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Data
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {sensorData.map((sensor) => (
              <div key={sensor.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {sensor.type === 'Temperature' ? <Thermometer className="h-5 w-5" /> :
                   sensor.type === 'Humidity' ? <Droplets className="h-5 w-5" /> :
                   sensor.type === 'Radiation' ? <RadioIcon className="h-5 w-5" /> :
                   sensor.type === 'Smoke' ? <Flame className="h-5 w-5" /> :
                   sensor.type === 'Motion' ? <Activity className="h-5 w-5" /> :
                   <Wifi className="h-5 w-5" />}
                  <div>
                    <p className="font-medium">{sensor.type} Sensor</p>
                    <p className="text-sm text-muted-foreground">{sensor.location} • {sensor.id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold">
                    {sensor.value} {sensor.unit}
                  </p>
                  <Badge
                    variant={sensor.status === 'normal' ? 'secondary' : 'destructive'}
                  >
                    {sensor.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Threat Detection Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>Unified Threat Detection Matrix</CardTitle>
          <CardDescription>Real-time correlation of multi-sensor data</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={[
              { subject: 'Chemical', value: 20 },
              { subject: 'Biological', value: 15 },
              { subject: 'Radiological', value: 10 },
              { subject: 'Fire', value: 5 },
              { subject: 'Environmental', value: 25 },
              { subject: 'Security', value: 30 }
            ]}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar name="Threat Level" dataKey="value" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
            </RadarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );

  const renderHealthTab = () => (
    <div className="space-y-6">
      {/* Health Management Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Tests Conducted</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">342</div>
            <p className="text-xs text-muted-foreground">This week</p>
            <Progress value={68} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Quarantine Units</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">3/10</div>
            <p className="text-xs text-muted-foreground">Occupied</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Telemedicine Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Epidemic Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">Low</div>
            <p className="text-xs text-muted-foreground">All clear</p>
          </CardContent>
        </Card>
      </div>

      {/* Health Records Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Health Screening Records</CardTitle>
            <div className="flex gap-2">
              <Button size="sm" variant="outline">
                <TestTube className="h-4 w-4 mr-2" />
                New Test
              </Button>
              <Button size="sm" variant="outline">
                <Hospital className="h-4 w-4 mr-2" />
                Telemedicine
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {healthRecords.map((record) => (
              <div key={record.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Heart className="h-5 w-5" />
                  <div>
                    <p className="font-medium">{record.inmate}</p>
                    <p className="text-sm text-muted-foreground">ID: {record.id}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex gap-1">
                    {record.tests.map((test) => (
                      <Badge key={test} variant="outline">{test}</Badge>
                    ))}
                  </div>
                  <Badge
                    variant={
                      record.status === 'cleared' ? 'secondary' :
                      record.status === 'quarantine' ? 'destructive' :
                      record.status === 'treatment' ? 'default' : 'outline'
                    }
                  >
                    {record.status}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{record.lastCheck}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Disease Pattern Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Disease Pattern Analytics</CardTitle>
          <CardDescription>Outbreak risk assessment and trending</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <ComposedChart data={[
              { month: 'Jan', tb: 4, covid: 2, hepatitis: 1, malaria: 0 },
              { month: 'Feb', tb: 3, covid: 5, hepatitis: 2, malaria: 1 },
              { month: 'Mar', tb: 2, covid: 3, hepatitis: 1, malaria: 0 },
              { month: 'Apr', tb: 3, covid: 1, hepatitis: 2, malaria: 2 },
              { month: 'May', tb: 1, covid: 0, hepatitis: 1, malaria: 0 },
              { month: 'Jun', tb: 2, covid: 1, hepatitis: 0, malaria: 1 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="tb" fill="#8884d8" name="TB" />
              <Bar dataKey="covid" fill="#82ca9d" name="COVID-19" />
              <Bar dataKey="hepatitis" fill="#ffc658" name="Hepatitis" />
              <Bar dataKey="malaria" fill="#ff7c7c" name="Malaria" />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );

  const renderCommandTab = () => (
    <div className="space-y-6">
      {/* Command Center Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Emergency Command & Control Center</CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant={commandMode === 'monitor' ? 'secondary' : 'destructive'}>
                {commandMode === 'monitor' ? 'Monitoring Mode' : 'Emergency Mode'}
              </Badge>
              <Switch
                checked={commandMode === 'emergency'}
                onCheckedChange={(checked) => setCommandMode(checked ? 'emergency' : 'monitor')}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
            <div className="text-center">
              <Shield className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Security Level</p>
              <p className="text-2xl font-bold">{alertLevel.toUpperCase()}</p>
            </div>
            <div className="text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Personnel</p>
              <p className="text-2xl font-bold">{realTimeData.personnelOnDuty}</p>
            </div>
            <div className="text-center">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Active Alerts</p>
              <p className="text-2xl font-bold">{realTimeData.activeAlerts}</p>
            </div>
            <div className="text-center">
              <Lock className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Zones Secured</p>
              <p className="text-2xl font-bold">{realTimeData.zonesSecured}/15</p>
            </div>
            <div className="text-center">
              <Radio className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">Comms Status</p>
              <p className="text-2xl font-bold text-green-600">ONLINE</p>
            </div>
            <div className="text-center">
              <Activity className="h-8 w-8 mx-auto mb-2 text-primary" />
              <p className="text-sm font-medium">System Health</p>
              <p className="text-2xl font-bold">{realTimeData.systemHealth}%</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Protocols */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Emergency Protocols</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {emergencyProtocols.map((protocol) => (
                <div key={protocol.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {protocol.type === 'fire' ? <Flame className="h-5 w-5 text-red-500" /> :
                     protocol.type === 'security' ? <Shield className="h-5 w-5 text-blue-500" /> :
                     protocol.type === 'medical' ? <Heart className="h-5 w-5 text-green-500" /> :
                     protocol.type === 'disaster' ? <AlertCircle className="h-5 w-5 text-orange-500" /> :
                     <Hospital className="h-5 w-5 text-purple-500" />}
                    <div>
                      <p className="font-medium">{protocol.name}</p>
                      <p className="text-sm text-muted-foreground">Last drill: {protocol.lastDrill}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={protocol.status === 'ready' ? 'secondary' : 'outline'}>
                      {protocol.status}
                    </Badge>
                    <Button size="sm" variant="outline">
                      <Play className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Response Coordination</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Automated Lockdown</Label>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <Label>External Agency Alert</Label>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <Label>Emergency Broadcast</Label>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <Label>Evacuation Protocol</Label>
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <Label>First Responder Dispatch</Label>
                <Switch />
              </div>
              <Button className="w-full" variant="destructive">
                <Siren className="h-4 w-4 mr-2" />
                Activate Emergency Response
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle>Real-time Operations Dashboard</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={systemMetrics}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="incidents" stroke="#ff7c7c" name="Incidents" />
              <Line type="monotone" dataKey="alerts" stroke="#ffc658" name="Alerts" />
              <Line type="monotone" dataKey="responses" stroke="#82ca9d" name="Responses" />
              <Line type="monotone" dataKey="efficiency" stroke="#8884d8" name="Efficiency %" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );

  const renderTrainingTab = () => (
    <div className="space-y-6">
      {/* Training Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Active Modules</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{trainingModules.length}</div>
            <p className="text-xs text-muted-foreground">Training programs</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Participants</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {trainingModules.reduce((sum, m) => sum + m.participants, 0)}
            </div>
            <p className="text-xs text-muted-foreground">Total enrolled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(trainingModules.reduce((sum, m) => sum + m.completion, 0) / trainingModules.length)}%
            </div>
            <p className="text-xs text-muted-foreground">Average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Certifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">186</div>
            <p className="text-xs text-muted-foreground">Issued this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Training Modules */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Training & Capacity Building</CardTitle>
            <Button size="sm">
              <BookOpen className="h-4 w-4 mr-2" />
              New Module
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {trainingModules.map((module) => (
              <div key={module.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Brain className="h-5 w-5" />
                    <div>
                      <p className="font-medium">{module.name}</p>
                      <p className="text-sm text-muted-foreground">{module.participants} participants</p>
                    </div>
                  </div>
                  <Badge>{module.type}</Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span>Completion</span>
                    <span>{module.completion}%</span>
                  </div>
                  <Progress value={module.completion} />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* VR/AR Training Simulator */}
      <Card>
        <CardHeader>
          <CardTitle>VR/AR Training Simulator</CardTitle>
          <CardDescription>Immersive scenario-based training using 3D mapping data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 border rounded-lg text-center">
              <Monitor className="h-8 w-8 mx-auto mb-2" />
              <p className="font-medium">Riot Control</p>
              <p className="text-sm text-muted-foreground">12 scenarios</p>
              <Button size="sm" className="mt-2" variant="outline">Launch</Button>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <Shield className="h-8 w-8 mx-auto mb-2" />
              <p className="font-medium">Emergency Response</p>
              <p className="text-sm text-muted-foreground">8 scenarios</p>
              <Button size="sm" className="mt-2" variant="outline">Launch</Button>
            </div>
            <div className="p-4 border rounded-lg text-center">
              <Heart className="h-8 w-8 mx-auto mb-2" />
              <p className="font-medium">Medical Emergency</p>
              <p className="text-sm text-muted-foreground">15 scenarios</p>
              <Button size="sm" className="mt-2" variant="outline">Launch</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderAnalyticsTab = () => (
    <div className="space-y-6">
      {/* System Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2.3s</div>
            <p className="text-xs text-green-600">↓ 18% improved</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">False Alarms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3%</div>
            <p className="text-xs text-green-600">↓ 65% reduced</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Cost Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$84K</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">System Uptime</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.8%</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Predictive Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Predictive Analytics Engine</CardTitle>
          <CardDescription>AI-powered incident prevention and resource optimization</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Incident Probability Heat Map</Label>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={[
                  { time: '00:00', probability: 15 },
                  { time: '04:00', probability: 10 },
                  { time: '08:00', probability: 35 },
                  { time: '12:00', probability: 45 },
                  { time: '16:00', probability: 55 },
                  { time: '20:00', probability: 30 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="probability" stroke="#8884d8" fill="#8884d8" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div>
              <Label>Resource Allocation Optimization</Label>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Security', value: 35 },
                      { name: 'Medical', value: 20 },
                      { name: 'Admin', value: 15 },
                      { name: 'Maintenance', value: 10 },
                      { name: 'Reserve', value: 20 }
                    ]}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {[0, 1, 2, 3, 4].map((index) => (
                      <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'][index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Implementation Roadmap */}
      <Card>
        <CardHeader>
          <CardTitle>Implementation Roadmap</CardTitle>
          <CardDescription>System deployment progress and milestones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Current Phase</Label>
                <Select value={deploymentPhase} onValueChange={setDeploymentPhase}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="phase1">Phase 1</SelectItem>
                    <SelectItem value="phase2">Phase 2</SelectItem>
                    <SelectItem value="phase3">Phase 3</SelectItem>
                    <SelectItem value="phase4">Phase 4</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-3">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="font-medium">Phase 1: Foundation</span>
                  </div>
                  <Badge variant="secondary">Completed</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Core surveillance infrastructure deployed</p>
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="font-medium">Phase 2: Integration</span>
                  </div>
                  <Badge variant="secondary">Completed</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Systems connected to central platform</p>
              </div>

              <div className="p-3 border rounded-lg border-primary">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-blue-600" />
                    <span className="font-medium">Phase 3: Intelligence</span>
                  </div>
                  <Badge>In Progress</Badge>
                </div>
                <p className="text-sm text-muted-foreground">AI analytics and predictive capabilities</p>
                <Progress value={75} className="mt-2" />
              </div>

              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="font-medium">Phase 4: Optimization</span>
                  </div>
                  <Badge variant="outline">Pending</Badge>
                </div>
                <p className="text-sm text-muted-foreground">Fine-tuning and full automation</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Integrated Surveillance Network</h1>
          <p className="text-muted-foreground">
            AI-powered unified security, detection, and management platform
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={realTimeData.threatLevel === 'low' ? 'secondary' : 'destructive'}>
            Threat Level: {realTimeData.threatLevel.toUpperCase()}
          </Badge>
          <Button>
            <Settings className="h-4 w-4 mr-2" />
            System Settings
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Camera className="h-8 w-8 text-primary" />
              <div className="text-right">
                <p className="text-2xl font-bold">{surveillanceFeeds.length}</p>
                <p className="text-xs text-muted-foreground">Cameras</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Wifi className="h-8 w-8 text-primary" />
              <div className="text-right">
                <p className="text-2xl font-bold">{sensorData.length}</p>
                <p className="text-xs text-muted-foreground">Sensors</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
              <div className="text-right">
                <p className="text-2xl font-bold">{realTimeData.activeAlerts}</p>
                <p className="text-xs text-muted-foreground">Alerts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Users className="h-8 w-8 text-primary" />
              <div className="text-right">
                <p className="text-2xl font-bold">{realTimeData.personnelOnDuty}</p>
                <p className="text-xs text-muted-foreground">On Duty</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Shield className="h-8 w-8 text-primary" />
              <div className="text-right">
                <p className="text-2xl font-bold">{realTimeData.zonesSecured}</p>
                <p className="text-xs text-muted-foreground">Secured</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <Activity className="h-8 w-8 text-green-600" />
              <div className="text-right">
                <p className="text-2xl font-bold">{realTimeData.systemHealth}%</p>
                <p className="text-xs text-muted-foreground">Health</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="surveillance">Surveillance</TabsTrigger>
          <TabsTrigger value="detection">Detection</TabsTrigger>
          <TabsTrigger value="health">Health</TabsTrigger>
          <TabsTrigger value="command">Command</TabsTrigger>
          <TabsTrigger value="training">Training</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="surveillance">{renderSurveillanceTab()}</TabsContent>
        <TabsContent value="detection">{renderDetectionTab()}</TabsContent>
        <TabsContent value="health">{renderHealthTab()}</TabsContent>
        <TabsContent value="command">{renderCommandTab()}</TabsContent>
        <TabsContent value="training">{renderTrainingTab()}</TabsContent>
        <TabsContent value="analytics">{renderAnalyticsTab()}</TabsContent>
      </Tabs>
    </div>
  );
};

export { IntegratedSurveillanceNetwork };
export default IntegratedSurveillanceNetwork;
