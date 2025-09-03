import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Progress } from './ui/progress';
import { ScrollArea } from './ui/scroll-area';
import { Switch } from './ui/switch';
import { 
  Fingerprint, Eye, Scan, Shield, Lock, Unlock, UserCheck,
  Camera, Key, Smartphone, CreditCard, Activity, AlertTriangle,
  CheckCircle, XCircle, Clock, TrendingUp, Users, Building,
  DoorOpen, ShieldCheck, ShieldOff, AlertCircle, Info, Settings,
  Download, Upload, RefreshCw, Zap, Database, Network, Cpu,
  WifiOff, Wifi, MapPin, Calendar, Timer, BarChart3, PieChart,
  FileText, Search, Filter, ChevronRight, UserX, UserPlus,
  Gauge, Target, Bell, Volume2, Mic, Speaker, Radio, Tv
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell, RadialBarChart, RadialBar,
  ScatterChart, Scatter, ComposedChart
} from 'recharts';

interface BiometricProfile {
  id: string;
  userId: string;
  name: string;
  role: 'inmate' | 'staff' | 'visitor' | 'contractor';
  biometrics: {
    fingerprint: BiometricData[];
    facial: BiometricData[];
    iris: BiometricData[];
    voice: BiometricData[];
  };
  accessLevel: number;
  zones: string[];
  restrictions: string[];
  lastVerification: string;
  enrollmentDate: string;
  status: 'active' | 'suspended' | 'revoked';
}

interface BiometricData {
  id: string;
  type: string;
  template: string;
  quality: number;
  captureDate: string;
  deviceId: string;
}

interface AccessPoint {
  id: string;
  name: string;
  location: string;
  type: 'door' | 'gate' | 'turnstile' | 'elevator' | 'checkpoint';
  status: 'online' | 'offline' | 'maintenance' | 'alarm';
  securityLevel: 'public' | 'restricted' | 'secure' | 'maximum';
  biometricTypes: string[];
  lastAccess: string;
  dailyCount: number;
  device: AccessDevice;
}

interface AccessDevice {
  id: string;
  model: string;
  firmware: string;
  batteryLevel?: number;
  connected: boolean;
  lastSync: string;
}

interface AccessLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  accessPoint: string;
  method: 'fingerprint' | 'facial' | 'iris' | 'voice' | 'card' | 'pin';
  result: 'granted' | 'denied' | 'tailgating' | 'forced';
  confidence: number;
  photo?: string;
  alerts: string[];
}

interface SecurityZone {
  id: string;
  name: string;
  level: 'public' | 'restricted' | 'secure' | 'maximum';
  accessPoints: string[];
  currentOccupancy: number;
  maxOccupancy: number;
  activeAlerts: number;
  requiredAuth: string[];
}

interface AuthenticationMethod {
  type: 'fingerprint' | 'facial' | 'iris' | 'voice' | 'card' | 'pin';
  enabled: boolean;
  required: boolean;
  threshold: number;
  fallback?: string;
}

export function BiometricAccessControl() {
  const [selectedTab, setSelectedTab] = useState('dashboard');
  const [scanningActive, setScanningActive] = useState(false);
  const [selectedZone, setSelectedZone] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [verificationInProgress, setVerificationInProgress] = useState(false);

  // Mock biometric profiles
  const profiles: BiometricProfile[] = [
    {
      id: 'BIO001',
      userId: 'USR001',
      name: 'John Smith',
      role: 'staff',
      biometrics: {
        fingerprint: [
          { id: 'FP001', type: 'right-thumb', template: 'encrypted', quality: 95, captureDate: '2024-01-10', deviceId: 'DEV001' },
          { id: 'FP002', type: 'right-index', template: 'encrypted', quality: 92, captureDate: '2024-01-10', deviceId: 'DEV001' }
        ],
        facial: [
          { id: 'FC001', type: 'front', template: 'encrypted', quality: 98, captureDate: '2024-01-10', deviceId: 'CAM001' }
        ],
        iris: [],
        voice: []
      },
      accessLevel: 4,
      zones: ['admin', 'medical', 'security', 'general'],
      restrictions: [],
      lastVerification: '2024-01-15 08:30:00',
      enrollmentDate: '2024-01-10',
      status: 'active'
    },
    {
      id: 'BIO002',
      userId: 'INM234',
      name: 'Michael Johnson',
      role: 'inmate',
      biometrics: {
        fingerprint: [
          { id: 'FP003', type: 'right-thumb', template: 'encrypted', quality: 88, captureDate: '2024-01-05', deviceId: 'DEV002' }
        ],
        facial: [
          { id: 'FC002', type: 'front', template: 'encrypted', quality: 91, captureDate: '2024-01-05', deviceId: 'CAM002' }
        ],
        iris: [],
        voice: []
      },
      accessLevel: 1,
      zones: ['cell-block-b', 'cafeteria', 'yard', 'medical'],
      restrictions: ['workshop', 'library-after-8pm'],
      lastVerification: '2024-01-15 12:00:00',
      enrollmentDate: '2024-01-05',
      status: 'active'
    }
  ];

  // Mock access points
  const accessPoints: AccessPoint[] = [
    {
      id: 'AP001',
      name: 'Main Entrance',
      location: 'Building A - Front',
      type: 'gate',
      status: 'online',
      securityLevel: 'maximum',
      biometricTypes: ['fingerprint', 'facial'],
      lastAccess: '2024-01-15 14:23:00',
      dailyCount: 234,
      device: {
        id: 'DEV001',
        model: 'SecureGate Pro X',
        firmware: 'v3.2.1',
        batteryLevel: 100,
        connected: true,
        lastSync: '2024-01-15 14:30:00'
      }
    },
    {
      id: 'AP002',
      name: 'Cell Block A Entry',
      location: 'Cell Block A',
      type: 'door',
      status: 'online',
      securityLevel: 'secure',
      biometricTypes: ['fingerprint'],
      lastAccess: '2024-01-15 14:20:00',
      dailyCount: 156,
      device: {
        id: 'DEV002',
        model: 'BioLock 500',
        firmware: 'v2.8.4',
        connected: true,
        lastSync: '2024-01-15 14:25:00'
      }
    },
    {
      id: 'AP003',
      name: 'Medical Wing',
      location: 'Building C - Level 2',
      type: 'door',
      status: 'online',
      securityLevel: 'restricted',
      biometricTypes: ['fingerprint', 'facial', 'card'],
      lastAccess: '2024-01-15 14:15:00',
      dailyCount: 89,
      device: {
        id: 'DEV003',
        model: 'MedSecure Plus',
        firmware: 'v4.1.0',
        connected: true,
        lastSync: '2024-01-15 14:28:00'
      }
    },
    {
      id: 'AP004',
      name: 'Visitor Processing',
      location: 'Admin Building',
      type: 'checkpoint',
      status: 'alarm',
      securityLevel: 'public',
      biometricTypes: ['facial', 'fingerprint'],
      lastAccess: '2024-01-15 14:10:00',
      dailyCount: 45,
      device: {
        id: 'DEV004',
        model: 'VisitorPro 2000',
        firmware: 'v3.5.2',
        connected: true,
        lastSync: '2024-01-15 14:20:00'
      }
    }
  ];

  // Mock access logs
  const accessLogs: AccessLog[] = [
    {
      id: 'LOG001',
      timestamp: '2024-01-15 14:23:00',
      userId: 'USR001',
      userName: 'John Smith',
      accessPoint: 'Main Entrance',
      method: 'fingerprint',
      result: 'granted',
      confidence: 98,
      alerts: []
    },
    {
      id: 'LOG002',
      timestamp: '2024-01-15 14:20:00',
      userId: 'INM234',
      userName: 'Michael Johnson',
      accessPoint: 'Cell Block A Entry',
      method: 'facial',
      result: 'denied',
      confidence: 45,
      alerts: ['Low confidence score', 'Retry with fingerprint']
    },
    {
      id: 'LOG003',
      timestamp: '2024-01-15 14:15:00',
      userId: 'USR045',
      userName: 'Dr. Sarah Williams',
      accessPoint: 'Medical Wing',
      method: 'card',
      result: 'granted',
      confidence: 100,
      alerts: []
    },
    {
      id: 'LOG004',
      timestamp: '2024-01-15 14:10:00',
      userId: 'VIS789',
      userName: 'Jane Doe',
      accessPoint: 'Visitor Processing',
      method: 'facial',
      result: 'tailgating',
      confidence: 85,
      alerts: ['Tailgating detected', 'Security notified']
    }
  ];

  // Mock security zones
  const securityZones: SecurityZone[] = [
    {
      id: 'ZONE001',
      name: 'Administrative Area',
      level: 'restricted',
      accessPoints: ['AP001', 'AP008', 'AP009'],
      currentOccupancy: 45,
      maxOccupancy: 100,
      activeAlerts: 0,
      requiredAuth: ['fingerprint', 'card']
    },
    {
      id: 'ZONE002',
      name: 'Cell Blocks',
      level: 'maximum',
      accessPoints: ['AP002', 'AP005', 'AP006', 'AP007'],
      currentOccupancy: 234,
      maxOccupancy: 300,
      activeAlerts: 1,
      requiredAuth: ['fingerprint', 'facial']
    },
    {
      id: 'ZONE003',
      name: 'Medical Center',
      level: 'secure',
      accessPoints: ['AP003'],
      currentOccupancy: 28,
      maxOccupancy: 50,
      activeAlerts: 0,
      requiredAuth: ['fingerprint', 'card']
    },
    {
      id: 'ZONE004',
      name: 'Visitor Area',
      level: 'public',
      accessPoints: ['AP004'],
      currentOccupancy: 15,
      maxOccupancy: 75,
      activeAlerts: 2,
      requiredAuth: ['facial']
    }
  ];

  // Analytics data
  const accessTrends = [
    { time: '00:00', successful: 45, denied: 5, alerts: 2 },
    { time: '04:00', successful: 23, denied: 2, alerts: 0 },
    { time: '08:00', successful: 156, denied: 12, alerts: 4 },
    { time: '12:00', successful: 234, denied: 18, alerts: 6 },
    { time: '16:00', successful: 198, denied: 15, alerts: 5 },
    { time: '20:00', successful: 145, denied: 10, alerts: 3 }
  ];

  const biometricUsage = [
    { method: 'Fingerprint', count: 450, percentage: 45 },
    { method: 'Facial', count: 280, percentage: 28 },
    { method: 'Card', count: 180, percentage: 18 },
    { method: 'PIN', count: 60, percentage: 6 },
    { method: 'Iris', count: 30, percentage: 3 }
  ];

  const zoneOccupancy = [
    { zone: 'Admin', current: 45, max: 100, utilization: 45 },
    { zone: 'Cells', current: 234, max: 300, utilization: 78 },
    { zone: 'Medical', current: 28, max: 50, utilization: 56 },
    { zone: 'Visitor', current: 15, max: 75, utilization: 20 },
    { zone: 'Cafeteria', current: 89, max: 150, utilization: 59 },
    { zone: 'Yard', current: 67, max: 200, utilization: 34 }
  ];

  const performanceMetrics = {
    avgVerificationTime: 1.2,
    successRate: 94.5,
    falsePositiveRate: 0.8,
    falseNegativeRate: 1.2,
    systemUptime: 99.98,
    devicesOnline: 47,
    devicesTotal: 50
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-600 bg-green-100';
      case 'offline': return 'text-gray-600 bg-gray-100';
      case 'maintenance': return 'text-yellow-600 bg-yellow-100';
      case 'alarm': return 'text-red-600 bg-red-100';
      case 'active': return 'text-green-600 bg-green-100';
      case 'suspended': return 'text-orange-600 bg-orange-100';
      case 'revoked': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSecurityColor = (level: string) => {
    switch (level) {
      case 'public': return 'text-blue-600';
      case 'restricted': return 'text-yellow-600';
      case 'secure': return 'text-orange-600';
      case 'maximum': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'granted': return 'text-green-600 bg-green-100';
      case 'denied': return 'text-red-600 bg-red-100';
      case 'tailgating': return 'text-orange-600 bg-orange-100';
      case 'forced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-card p-3 border rounded-lg shadow-lg">
          <p className="font-medium">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

  const handleVerification = () => {
    setVerificationInProgress(true);
    setTimeout(() => {
      setVerificationInProgress(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Biometric Access Control</h1>
          <p className="text-muted-foreground">Multi-factor authentication and access management system</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Activity className="h-3 w-3" />
            {scanningActive ? 'Scanning Active' : 'System Ready'}
          </Badge>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Export Logs
          </Button>
          <Button size="sm">
            <UserPlus className="h-4 w-4 mr-1" />
            Enroll User
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Fingerprint className="h-5 w-5 text-blue-600" />
              <Badge variant="outline" className="text-xs">Today</Badge>
            </div>
            <p className="text-2xl font-bold">1,234</p>
            <p className="text-xs text-muted-foreground">Verifications</p>
            <Progress value={94.5} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <ShieldCheck className="h-5 w-5 text-green-600" />
              <Badge variant="outline" className="text-xs">Rate</Badge>
            </div>
            <p className="text-2xl font-bold">94.5%</p>
            <p className="text-xs text-muted-foreground">Success Rate</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">+2.3%</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="h-5 w-5 text-purple-600" />
              <Badge variant="outline" className="text-xs">Active</Badge>
            </div>
            <p className="text-2xl font-bold">2,456</p>
            <p className="text-xs text-muted-foreground">Enrolled Users</p>
            <div className="flex items-center gap-1 mt-2">
              <UserCheck className="h-3 w-3 text-blue-600" />
              <span className="text-xs">98% verified</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <DoorOpen className="h-5 w-5 text-orange-600" />
              <Badge variant="outline" className="text-xs">Points</Badge>
            </div>
            <p className="text-2xl font-bold">47/50</p>
            <p className="text-xs text-muted-foreground">Access Points</p>
            <div className="flex items-center gap-1 mt-2">
              <Wifi className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">94% online</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <AlertTriangle className="h-5 w-5 text-red-600" />
              <Badge variant="outline" className="text-xs">24h</Badge>
            </div>
            <p className="text-2xl font-bold">12</p>
            <p className="text-xs text-muted-foreground">Security Alerts</p>
            <div className="flex items-center gap-1 mt-2">
              <AlertCircle className="h-3 w-3 text-orange-600" />
              <span className="text-xs text-orange-600">3 active</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Timer className="h-5 w-5 text-green-600" />
              <Badge variant="outline" className="text-xs">Avg</Badge>
            </div>
            <p className="text-2xl font-bold">1.2s</p>
            <p className="text-xs text-muted-foreground">Verification Time</p>
            <div className="flex items-center gap-1 mt-2">
              <Zap className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">Fast</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="access-points">Access Points</TabsTrigger>
          <TabsTrigger value="profiles">Profiles</TabsTrigger>
          <TabsTrigger value="zones">Security Zones</TabsTrigger>
          <TabsTrigger value="logs">Access Logs</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Real-time Access Monitor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Live Access Feed</CardTitle>
                  <Badge variant="outline" className="gap-1">
                    <Activity className="h-3 w-3" />
                    Live
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-80">
                  <div className="space-y-3">
                    {accessLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-3">
                          {log.method === 'fingerprint' && <Fingerprint className="h-4 w-4" />}
                          {log.method === 'facial' && <Scan className="h-4 w-4" />}
                          {log.method === 'card' && <CreditCard className="h-4 w-4" />}
                          <div>
                            <p className="font-medium text-sm">{log.userName}</p>
                            <p className="text-xs text-muted-foreground">
                              {log.accessPoint} • {log.timestamp}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={getResultColor(log.result)}>
                            {log.result}
                          </Badge>
                          {log.alerts.length > 0 && (
                            <AlertCircle className="h-4 w-4 text-orange-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Zone Occupancy</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {securityZones.map((zone) => (
                    <div key={zone.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">{zone.name}</span>
                          <Badge variant="outline" className={`text-xs ${getSecurityColor(zone.level)}`}>
                            {zone.level}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {zone.currentOccupancy}/{zone.maxOccupancy}
                        </span>
                      </div>
                      <Progress 
                        value={(zone.currentOccupancy / zone.maxOccupancy) * 100} 
                        className="h-2"
                      />
                      {zone.activeAlerts > 0 && (
                        <div className="flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3 text-orange-600" />
                          <span className="text-xs text-orange-600">
                            {zone.activeAlerts} active alert{zone.activeAlerts > 1 ? 's' : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Access Trends */}
          <Card>
            <CardHeader>
              <CardTitle>24-Hour Access Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={accessTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="successful" stackId="1" stroke="#10b981" fill="#10b981" />
                  <Area type="monotone" dataKey="denied" stackId="1" stroke="#ef4444" fill="#ef4444" />
                  <Area type="monotone" dataKey="alerts" stackId="1" stroke="#f59e0b" fill="#f59e0b" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* System Health */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">System Uptime</span>
                  <Cpu className="h-4 w-4 text-green-600" />
                </div>
                <p className="text-2xl font-bold">{performanceMetrics.systemUptime}%</p>
                <Progress value={performanceMetrics.systemUptime} className="mt-2 h-1" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Devices Online</span>
                  <Network className="h-4 w-4 text-blue-600" />
                </div>
                <p className="text-2xl font-bold">
                  {performanceMetrics.devicesOnline}/{performanceMetrics.devicesTotal}
                </p>
                <Progress 
                  value={(performanceMetrics.devicesOnline / performanceMetrics.devicesTotal) * 100} 
                  className="mt-2 h-1" 
                />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">False Positive</span>
                  <Target className="h-4 w-4 text-orange-600" />
                </div>
                <p className="text-2xl font-bold">{performanceMetrics.falsePositiveRate}%</p>
                <Progress value={100 - performanceMetrics.falsePositiveRate * 10} className="mt-2 h-1" />
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Avg Response</span>
                  <Gauge className="h-4 w-4 text-purple-600" />
                </div>
                <p className="text-2xl font-bold">{performanceMetrics.avgVerificationTime}s</p>
                <Progress value={100 - performanceMetrics.avgVerificationTime * 20} className="mt-2 h-1" />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="verification" className="space-y-6">
          {/* Live Verification Interface */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Biometric Verification Terminal</CardTitle>
                <Badge variant={verificationInProgress ? "secondary" : "outline"}>
                  {verificationInProgress ? 'Processing...' : 'Ready'}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Verification Input */}
                <div className="space-y-4">
                  <div className="aspect-video bg-black rounded-lg flex items-center justify-center relative">
                    {verificationInProgress ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="space-y-4 text-center">
                          <Scan className="h-16 w-16 text-white animate-pulse mx-auto" />
                          <p className="text-white">Scanning biometric data...</p>
                          <Progress value={65} className="w-48" />
                        </div>
                      </div>
                    ) : (
                      <div className="text-center">
                        <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-400">Position face or fingerprint</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      className="gap-2" 
                      onClick={handleVerification}
                      disabled={verificationInProgress}
                    >
                      <Fingerprint className="h-4 w-4" />
                      Fingerprint
                    </Button>
                    <Button 
                      variant="outline" 
                      className="gap-2"
                      onClick={handleVerification}
                      disabled={verificationInProgress}
                    >
                      <Scan className="h-4 w-4" />
                      Face Scan
                    </Button>
                    <Button 
                      variant="outline" 
                      className="gap-2"
                      disabled={verificationInProgress}
                    >
                      <Eye className="h-4 w-4" />
                      Iris Scan
                    </Button>
                    <Button 
                      variant="outline" 
                      className="gap-2"
                      disabled={verificationInProgress}
                    >
                      <CreditCard className="h-4 w-4" />
                      Card + PIN
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label>Manual ID Entry</Label>
                    <div className="flex gap-2">
                      <Input placeholder="Enter User ID or Badge Number" />
                      <Button>Verify</Button>
                    </div>
                  </div>
                </div>

                {/* Verification Results */}
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Verification Result</h4>
                    {verificationInProgress ? (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Quality Check</span>
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Template Matching</span>
                          <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Liveness Detection</span>
                          <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Alert>
                          <CheckCircle className="h-4 w-4" />
                          <AlertTitle>Verification Successful</AlertTitle>
                          <AlertDescription>
                            User: John Smith (USR001)<br />
                            Confidence: 98.5%<br />
                            Method: Fingerprint
                          </AlertDescription>
                        </Alert>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <p className="text-muted-foreground">Access Level</p>
                            <p className="font-medium">Level 4 - Full Access</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Last Verification</p>
                            <p className="font-medium">2 hours ago</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Zones</p>
                            <p className="font-medium">All Zones</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Restrictions</p>
                            <p className="font-medium">None</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Access Permissions</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Main Entrance</span>
                        <Badge className="bg-green-100 text-green-600">Granted</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Cell Blocks</span>
                        <Badge className="bg-green-100 text-green-600">Granted</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Medical Wing</span>
                        <Badge className="bg-green-100 text-green-600">Granted</Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Armory</span>
                        <Badge className="bg-red-100 text-red-600">Restricted</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Multi-Factor Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Multi-Factor Authentication Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { type: 'Fingerprint', icon: Fingerprint, enabled: true, required: true },
                  { type: 'Facial Recognition', icon: Scan, enabled: true, required: false },
                  { type: 'Iris Scan', icon: Eye, enabled: false, required: false },
                  { type: 'Voice Recognition', icon: Mic, enabled: false, required: false },
                  { type: 'Access Card', icon: CreditCard, enabled: true, required: false },
                  { type: 'PIN Code', icon: Key, enabled: true, required: false }
                ].map((method) => (
                  <div key={method.type} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <method.icon className="h-4 w-4" />
                        <span className="font-medium text-sm">{method.type}</span>
                      </div>
                      <Switch checked={method.enabled} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span>Required</span>
                        <Switch checked={method.required} disabled={!method.enabled} />
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span>Threshold</span>
                        <span className="font-medium">85%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access-points" className="space-y-6">
          {/* Access Points Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {accessPoints.map((point) => (
              <Card key={point.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {point.type === 'door' && <DoorOpen className="h-5 w-5" />}
                      {point.type === 'gate' && <Shield className="h-5 w-5" />}
                      {point.type === 'checkpoint' && <ShieldCheck className="h-5 w-5" />}
                      <CardTitle className="text-base">{point.name}</CardTitle>
                    </div>
                    <Badge className={getStatusColor(point.status)}>
                      {point.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium">{point.location}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Security Level</p>
                        <p className={`font-medium ${getSecurityColor(point.securityLevel)}`}>
                          {point.securityLevel}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Daily Count</p>
                        <p className="font-medium">{point.dailyCount} accesses</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Last Access</p>
                        <p className="font-medium">{point.lastAccess}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Authentication Methods</p>
                      <div className="flex gap-2">
                        {point.biometricTypes.map((type) => (
                          <Badge key={type} variant="outline" className="text-xs">
                            {type}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Device</span>
                        <span className="font-medium">{point.device.model}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm mt-1">
                        <span className="text-muted-foreground">Firmware</span>
                        <span className="font-medium">{point.device.firmware}</span>
                      </div>
                      {point.device.batteryLevel && (
                        <div className="mt-2">
                          <div className="flex justify-between text-xs mb-1">
                            <span>Battery</span>
                            <span>{point.device.batteryLevel}%</span>
                          </div>
                          <Progress value={point.device.batteryLevel} className="h-1" />
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Activity className="h-4 w-4 mr-1" />
                        Monitor
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Device Status Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Device Network Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 mb-2">
                    <Wifi className="h-6 w-6 text-green-600" />
                  </div>
                  <p className="text-2xl font-bold">47</p>
                  <p className="text-xs text-muted-foreground">Online</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-2">
                    <WifiOff className="h-6 w-6 text-gray-600" />
                  </div>
                  <p className="text-2xl font-bold">2</p>
                  <p className="text-xs text-muted-foreground">Offline</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-100 mb-2">
                    <Settings className="h-6 w-6 text-yellow-600" />
                  </div>
                  <p className="text-2xl font-bold">1</p>
                  <p className="text-xs text-muted-foreground">Maintenance</p>
                </div>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 mb-2">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <p className="text-2xl font-bold">1</p>
                  <p className="text-xs text-muted-foreground">Alarm</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profiles" className="space-y-6">
          {/* User Profiles */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Biometric Profiles</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="staff">Staff</SelectItem>
                      <SelectItem value="inmate">Inmates</SelectItem>
                      <SelectItem value="visitor">Visitors</SelectItem>
                      <SelectItem value="contractor">Contractors</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm">
                    <Search className="h-4 w-4 mr-1" />
                    Search
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {profiles.map((profile) => (
                  <div key={profile.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{profile.userId}</Badge>
                          <Badge className={getStatusColor(profile.status)}>
                            {profile.status}
                          </Badge>
                          <Badge variant="outline">
                            Level {profile.accessLevel}
                          </Badge>
                        </div>

                        <div>
                          <p className="font-medium">{profile.name}</p>
                          <p className="text-sm text-muted-foreground capitalize">{profile.role}</p>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Fingerprints</p>
                            <p className="font-medium">{profile.biometrics.fingerprint.length} enrolled</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Facial</p>
                            <p className="font-medium">{profile.biometrics.facial.length} enrolled</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Last Verification</p>
                            <p className="font-medium">{profile.lastVerification}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Enrolled</p>
                            <p className="font-medium">{profile.enrollmentDate}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Authorized Zones:</p>
                          <div className="flex flex-wrap gap-2">
                            {profile.zones.map((zone) => (
                              <Badge key={zone} variant="outline" className="text-xs">
                                {zone}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        {profile.restrictions.length > 0 && (
                          <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle className="text-sm">Restrictions</AlertTitle>
                            <AlertDescription className="text-xs">
                              {profile.restrictions.join(', ')}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button size="sm" variant="outline">
                          <Fingerprint className="h-4 w-4 mr-1" />
                          Update
                        </Button>
                        <Button size="sm" variant="outline">
                          <ShieldOff className="h-4 w-4 mr-1" />
                          Suspend
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="zones" className="space-y-6">
          {/* Security Zones Management */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {securityZones.map((zone) => (
              <Card key={zone.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">{zone.name}</CardTitle>
                    <Badge variant="outline" className={getSecurityColor(zone.level)}>
                      {zone.level}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Occupancy</span>
                      <span className="text-sm font-medium">
                        {zone.currentOccupancy}/{zone.maxOccupancy}
                      </span>
                    </div>
                    <Progress 
                      value={(zone.currentOccupancy / zone.maxOccupancy) * 100}
                      className="h-2"
                    />

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Access Points</p>
                        <p className="font-medium">{zone.accessPoints.length} active</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Active Alerts</p>
                        <p className={`font-medium ${zone.activeAlerts > 0 ? 'text-orange-600' : ''}`}>
                          {zone.activeAlerts}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-2">Required Authentication</p>
                      <div className="flex gap-2">
                        {zone.requiredAuth.map((auth) => (
                          <Badge key={auth} variant="outline" className="text-xs">
                            {auth}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Lock className="h-4 w-4 mr-1" />
                        Lockdown
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Settings className="h-4 w-4 mr-1" />
                        Configure
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Zone Activity Map */}
          <Card>
            <CardHeader>
              <CardTitle>Facility Zone Map</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Interactive zone map with real-time occupancy</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs" className="space-y-6">
          {/* Access Logs Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Access Log History</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="24h">
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1h">Last Hour</SelectItem>
                      <SelectItem value="24h">Last 24 Hours</SelectItem>
                      <SelectItem value="7d">Last 7 Days</SelectItem>
                      <SelectItem value="30d">Last 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm" variant="outline">
                    <Filter className="h-4 w-4 mr-1" />
                    Filter
                  </Button>
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4 mr-1" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {accessLogs.map((log) => (
                  <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {log.method === 'fingerprint' && <Fingerprint className="h-4 w-4" />}
                        {log.method === 'facial' && <Scan className="h-4 w-4" />}
                        {log.method === 'iris' && <Eye className="h-4 w-4" />}
                        {log.method === 'card' && <CreditCard className="h-4 w-4" />}
                        {log.method === 'pin' && <Key className="h-4 w-4" />}
                      </div>
                      <div>
                        <p className="font-medium">{log.userName}</p>
                        <p className="text-sm text-muted-foreground">{log.userId}</p>
                      </div>
                      <div>
                        <p className="text-sm">{log.accessPoint}</p>
                        <p className="text-xs text-muted-foreground">{log.timestamp}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <Badge className={getResultColor(log.result)}>
                          {log.result}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {log.confidence}% confidence
                        </p>
                      </div>
                      {log.alerts.length > 0 && (
                        <div className="flex items-center gap-1">
                          <AlertCircle className="h-4 w-4 text-orange-600" />
                          <span className="text-xs">{log.alerts.length}</span>
                        </div>
                      )}
                      <Button size="sm" variant="outline">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Analytics Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Biometric Method Usage</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <RechartsPieChart>
                    <Pie
                      data={biometricUsage}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={(entry) => `${entry.method}: ${entry.percentage}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {biometricUsage.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Zone Utilization</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={zoneOccupancy}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="zone" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="current" fill="#3b82f6" name="Current" />
                    <Bar dataKey="max" fill="#e5e7eb" name="Maximum" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Performance Metrics */}
          <Card>
            <CardHeader>
              <CardTitle>System Performance Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Success Rate</p>
                  <div className="relative inline-flex items-center justify-center">
                    <svg className="w-20 h-20">
                      <circle
                        className="text-gray-200"
                        strokeWidth="4"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                      />
                      <circle
                        className="text-green-600"
                        strokeWidth="4"
                        strokeDasharray={`${performanceMetrics.successRate * 2.26} 226`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                        transform="rotate(-90 40 40)"
                      />
                    </svg>
                    <span className="absolute text-lg font-bold">
                      {performanceMetrics.successRate}%
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">False Positive</p>
                  <div className="relative inline-flex items-center justify-center">
                    <svg className="w-20 h-20">
                      <circle
                        className="text-gray-200"
                        strokeWidth="4"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                      />
                      <circle
                        className="text-orange-600"
                        strokeWidth="4"
                        strokeDasharray={`${performanceMetrics.falsePositiveRate * 22.6} 226`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                        transform="rotate(-90 40 40)"
                      />
                    </svg>
                    <span className="absolute text-lg font-bold">
                      {performanceMetrics.falsePositiveRate}%
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">False Negative</p>
                  <div className="relative inline-flex items-center justify-center">
                    <svg className="w-20 h-20">
                      <circle
                        className="text-gray-200"
                        strokeWidth="4"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                      />
                      <circle
                        className="text-red-600"
                        strokeWidth="4"
                        strokeDasharray={`${performanceMetrics.falseNegativeRate * 22.6} 226`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                        transform="rotate(-90 40 40)"
                      />
                    </svg>
                    <span className="absolute text-lg font-bold">
                      {performanceMetrics.falseNegativeRate}%
                    </span>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-muted-foreground mb-2">Avg Time</p>
                  <div className="relative inline-flex items-center justify-center">
                    <svg className="w-20 h-20">
                      <circle
                        className="text-gray-200"
                        strokeWidth="4"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                      />
                      <circle
                        className="text-blue-600"
                        strokeWidth="4"
                        strokeDasharray={`${(performanceMetrics.avgVerificationTime / 5) * 226} 226`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="36"
                        cx="40"
                        cy="40"
                        transform="rotate(-90 40 40)"
                      />
                    </svg>
                    <span className="absolute text-lg font-bold">
                      {performanceMetrics.avgVerificationTime}s
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
