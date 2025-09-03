import { useState } from 'react';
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
import { Checkbox } from './ui/checkbox';
import { 
  Truck, MapPin, Navigation, Clock, Users, Shield, AlertTriangle,
  Calendar, Route, Fuel, Settings, Activity, CheckCircle, XCircle,
  Phone, Radio, Camera, FileText, Package, DollarSign, Info,
  ChevronRight, Play, Pause, StopCircle, Navigation2, Gauge,
  UserCheck, ShieldCheck, AlertCircle, Wrench, Battery, Map,
  ThermometerSun, Wind, CloudRain, Sun, Moon, Eye, Download,
  Plus, TrendingUp, Circle, RefreshCw, Scale, Heart, Building
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Pie, Cell, RadialBarChart, RadialBar
} from 'recharts';

interface Vehicle {
  id: string;
  type: 'bus' | 'van' | 'sedan' | 'transport';
  plateNumber: string;
  capacity: number;
  status: 'available' | 'in-transit' | 'maintenance' | 'emergency';
  location: string;
  driver: string;
  mileage: number;
  fuelLevel: number;
  lastMaintenance: string;
  nextMaintenance: string;
  gpsEnabled: boolean;
  armored: boolean;
}

interface Transfer {
  id: string;
  type: 'court' | 'medical' | 'facility' | 'release';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  inmates: InmateTransfer[];
  vehicle: string;
  origin: string;
  destination: string;
  scheduledDeparture: string;
  actualDeparture?: string;
  scheduledArrival: string;
  actualArrival?: string;
  distance: number;
  route: string;
  escorts: number;
  priority: 'routine' | 'urgent' | 'emergency';
  notes?: string;
}

interface InmateTransfer {
  id: string;
  name: string;
  securityLevel: 'minimum' | 'medium' | 'maximum';
  restraintLevel: 'standard' | 'enhanced' | 'maximum';
  medicalNeeds: boolean;
  escapeRisk: 'low' | 'medium' | 'high';
}

interface Route {
  id: string;
  name: string;
  origin: string;
  destination: string;
  distance: number;
  estimatedTime: number;
  checkpoints: Checkpoint[];
  hazards: string[];
  alternateRoutes: number;
  securityLevel: 'standard' | 'enhanced' | 'maximum';
}

interface Checkpoint {
  id: string;
  name: string;
  location: string;
  type: 'security' | 'rest' | 'fuel' | 'emergency';
  estimatedArrival: string;
  actualArrival?: string;
  status: 'pending' | 'reached' | 'skipped';
}

interface Driver {
  id: string;
  name: string;
  license: string;
  certification: string[];
  status: 'available' | 'driving' | 'rest' | 'off-duty';
  hoursWorked: number;
  maxHours: number;
  lastTrip: string;
  rating: number;
  experience: string;
}

interface MaintenanceRecord {
  id: string;
  vehicleId: string;
  type: 'routine' | 'repair' | 'inspection' | 'emergency';
  date: string;
  description: string;
  cost: number;
  technician: string;
  nextDue: string;
}

export function TransportationManagement() {
  const [selectedTab, setSelectedTab] = useState('overview');
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer | null>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<string>('');
  const [trackingEnabled, setTrackingEnabled] = useState(true);

  // Mock vehicles
  const vehicles: Vehicle[] = [
    {
      id: 'VEH001',
      type: 'transport',
      plateNumber: 'DOC-2451',
      capacity: 12,
      status: 'in-transit',
      location: 'Highway 95 - Mile 42',
      driver: 'Officer Thompson',
      mileage: 45320,
      fuelLevel: 65,
      lastMaintenance: '2024-01-01',
      nextMaintenance: '2024-02-01',
      gpsEnabled: true,
      armored: true
    },
    {
      id: 'VEH002',
      type: 'bus',
      plateNumber: 'DOC-1123',
      capacity: 40,
      status: 'available',
      location: 'Main Facility',
      driver: 'Officer Garcia',
      mileage: 78900,
      fuelLevel: 90,
      lastMaintenance: '2024-01-10',
      nextMaintenance: '2024-02-10',
      gpsEnabled: true,
      armored: true
    },
    {
      id: 'VEH003',
      type: 'van',
      plateNumber: 'DOC-3367',
      capacity: 8,
      status: 'maintenance',
      location: 'Maintenance Bay 2',
      driver: '',
      mileage: 92150,
      fuelLevel: 30,
      lastMaintenance: '2024-01-15',
      nextMaintenance: '2024-01-16',
      gpsEnabled: true,
      armored: false
    },
    {
      id: 'VEH004',
      type: 'sedan',
      plateNumber: 'DOC-4489',
      capacity: 4,
      status: 'available',
      location: 'Main Facility',
      driver: 'Officer Martinez',
      mileage: 31200,
      fuelLevel: 85,
      lastMaintenance: '2024-01-05',
      nextMaintenance: '2024-02-05',
      gpsEnabled: true,
      armored: false
    }
  ];

  // Mock transfers
  const transfers: Transfer[] = [
    {
      id: 'TRF001',
      type: 'court',
      status: 'in-progress',
      inmates: [
        {
          id: 'INM001',
          name: 'John Smith',
          securityLevel: 'medium',
          restraintLevel: 'standard',
          medicalNeeds: false,
          escapeRisk: 'low'
        },
        {
          id: 'INM002',
          name: 'Michael Johnson',
          securityLevel: 'maximum',
          restraintLevel: 'enhanced',
          medicalNeeds: false,
          escapeRisk: 'medium'
        }
      ],
      vehicle: 'VEH001',
      origin: 'Main Facility',
      destination: 'County Courthouse',
      scheduledDeparture: '2024-01-15 08:00',
      actualDeparture: '2024-01-15 08:15',
      scheduledArrival: '2024-01-15 09:30',
      distance: 45,
      route: 'Route A - Highway 95',
      escorts: 3,
      priority: 'routine'
    },
    {
      id: 'TRF002',
      type: 'medical',
      status: 'scheduled',
      inmates: [
        {
          id: 'INM045',
          name: 'Robert Davis',
          securityLevel: 'minimum',
          restraintLevel: 'standard',
          medicalNeeds: true,
          escapeRisk: 'low'
        }
      ],
      vehicle: 'VEH004',
      origin: 'Main Facility',
      destination: 'Regional Hospital',
      scheduledDeparture: '2024-01-15 14:00',
      scheduledArrival: '2024-01-15 14:45',
      distance: 28,
      route: 'Route C - City Roads',
      escorts: 2,
      priority: 'urgent',
      notes: 'Dialysis appointment - time sensitive'
    },
    {
      id: 'TRF003',
      type: 'facility',
      status: 'scheduled',
      inmates: [
        {
          id: 'INM078',
          name: 'William Brown',
          securityLevel: 'medium',
          restraintLevel: 'standard',
          medicalNeeds: false,
          escapeRisk: 'low'
        },
        {
          id: 'INM089',
          name: 'James Wilson',
          securityLevel: 'medium',
          restraintLevel: 'standard',
          medicalNeeds: false,
          escapeRisk: 'low'
        },
        {
          id: 'INM090',
          name: 'David Miller',
          securityLevel: 'minimum',
          restraintLevel: 'standard',
          medicalNeeds: false,
          escapeRisk: 'low'
        }
      ],
      vehicle: 'VEH002',
      origin: 'Main Facility',
      destination: 'Minimum Security Annex',
      scheduledDeparture: '2024-01-16 10:00',
      scheduledArrival: '2024-01-16 12:30',
      distance: 120,
      route: 'Route B - Interstate',
      escorts: 4,
      priority: 'routine'
    }
  ];

  // Mock routes
  const routes: Route[] = [
    {
      id: 'RT001',
      name: 'Route A - Highway 95',
      origin: 'Main Facility',
      destination: 'County Courthouse',
      distance: 45,
      estimatedTime: 90,
      checkpoints: [
        {
          id: 'CP001',
          name: 'Security Gate',
          location: 'Main Facility Exit',
          type: 'security',
          estimatedArrival: '08:05',
          actualArrival: '08:05',
          status: 'reached'
        },
        {
          id: 'CP002',
          name: 'Highway Checkpoint',
          location: 'Mile 15',
          type: 'security',
          estimatedArrival: '08:35',
          actualArrival: '08:40',
          status: 'reached'
        },
        {
          id: 'CP003',
          name: 'Courthouse Security',
          location: 'Courthouse Entrance',
          type: 'security',
          estimatedArrival: '09:25',
          status: 'pending'
        }
      ],
      hazards: ['Construction at Mile 20', 'Heavy traffic expected 8-9 AM'],
      alternateRoutes: 2,
      securityLevel: 'enhanced'
    }
  ];

  // Mock drivers
  const drivers: Driver[] = [
    {
      id: 'DRV001',
      name: 'Officer Thompson',
      license: 'CDL-A',
      certification: ['Defensive Driving', 'Security Transport', 'First Aid'],
      status: 'driving',
      hoursWorked: 5.5,
      maxHours: 10,
      lastTrip: '2024-01-15',
      rating: 4.8,
      experience: '8 years'
    },
    {
      id: 'DRV002',
      name: 'Officer Garcia',
      license: 'CDL-B',
      certification: ['Defensive Driving', 'Security Transport'],
      status: 'available',
      hoursWorked: 0,
      maxHours: 10,
      lastTrip: '2024-01-14',
      rating: 4.6,
      experience: '5 years'
    },
    {
      id: 'DRV003',
      name: 'Officer Martinez',
      license: 'CDL-A',
      certification: ['Defensive Driving', 'Security Transport', 'Hazmat'],
      status: 'available',
      hoursWorked: 2,
      maxHours: 10,
      lastTrip: '2024-01-15',
      rating: 4.9,
      experience: '12 years'
    }
  ];

  // Analytics data
  const transferStats = [
    { month: 'Jan', court: 45, medical: 28, facility: 15, release: 22 },
    { month: 'Feb', court: 42, medical: 31, facility: 18, release: 19 },
    { month: 'Mar', court: 48, medical: 29, facility: 20, release: 25 },
    { month: 'Apr', court: 51, medical: 33, facility: 17, release: 28 },
    { month: 'May', court: 47, medical: 30, facility: 22, release: 24 },
    { month: 'Jun', court: 49, medical: 35, facility: 19, release: 26 }
  ];

  const fuelConsumption = [
    { vehicle: 'Transport', consumption: 320, cost: 1280 },
    { vehicle: 'Bus', consumption: 450, cost: 1800 },
    { vehicle: 'Van', consumption: 180, cost: 720 },
    { vehicle: 'Sedan', consumption: 120, cost: 480 }
  ];

  const securityMetrics = {
    totalTransfers: 342,
    incidentFree: 338,
    minorIncidents: 3,
    majorIncidents: 1,
    escapeAttempts: 0,
    onTimeRate: 94
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'text-green-600 bg-green-100';
      case 'in-transit': return 'text-blue-600 bg-blue-100';
      case 'in-progress': return 'text-blue-600 bg-blue-100';
      case 'maintenance': return 'text-orange-600 bg-orange-100';
      case 'emergency': return 'text-red-600 bg-red-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'scheduled': return 'text-purple-600 bg-purple-100';
      case 'cancelled': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSecurityColor = (level: string) => {
    switch (level) {
      case 'minimum': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'maximum': return 'text-red-600';
      case 'low': return 'text-green-600';
      case 'high': return 'text-red-600';
      default: return 'text-gray-600';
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Transportation Management</h1>
          <p className="text-muted-foreground">Manage inmate transfers, vehicles, and routes</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="gap-1">
            <Activity className="h-3 w-3" />
            GPS Tracking: {trackingEnabled ? 'Active' : 'Inactive'}
          </Badge>
          <Button variant="outline">
            <Map className="h-4 w-4 mr-2" />
            Live Map
          </Button>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Schedule Transfer
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Truck className="h-5 w-5 text-blue-600" />
              <Badge variant="outline">Fleet</Badge>
            </div>
            <p className="text-2xl font-bold">4/6</p>
            <p className="text-xs text-muted-foreground">Vehicles Available</p>
            <Progress value={67} className="mt-2 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Navigation className="h-5 w-5 text-green-600" />
              <Badge variant="outline">Active</Badge>
            </div>
            <p className="text-2xl font-bold">2</p>
            <p className="text-xs text-muted-foreground">Transfers In Progress</p>
            <div className="flex items-center gap-1 mt-2">
              <Clock className="h-3 w-3 text-orange-600" />
              <span className="text-xs text-orange-600">ETA: 45 min</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Users className="h-5 w-5 text-purple-600" />
              <Badge variant="outline">Today</Badge>
            </div>
            <p className="text-2xl font-bold">12</p>
            <p className="text-xs text-muted-foreground">Inmates Transferred</p>
            <div className="flex items-center gap-1 mt-2">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">All secure</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <Fuel className="h-5 w-5 text-orange-600" />
              <Badge variant="outline">Week</Badge>
            </div>
            <p className="text-2xl font-bold">$4,280</p>
            <p className="text-xs text-muted-foreground">Fuel Costs</p>
            <div className="flex items-center gap-1 mt-2">
              <TrendingUp className="h-3 w-3 text-red-600" />
              <span className="text-xs text-red-600">+8% from last</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <ShieldCheck className="h-5 w-5 text-green-600" />
              <Badge variant="outline">Safety</Badge>
            </div>
            <p className="text-2xl font-bold">99.1%</p>
            <p className="text-xs text-muted-foreground">Incident-Free Rate</p>
            <div className="flex items-center gap-1 mt-2">
              <CheckCircle className="h-3 w-3 text-green-600" />
              <span className="text-xs text-green-600">338/342 safe</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="transfers">Transfers</TabsTrigger>
          <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
          <TabsTrigger value="routes">Routes</TabsTrigger>
          <TabsTrigger value="drivers">Drivers</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Active Transfers Map */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Active Transfers</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="gap-1">
                    <Circle className="h-2 w-2 fill-green-500" />
                    Live Tracking
                  </Badge>
                  <Button size="sm" variant="outline">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-96 bg-muted rounded-lg flex items-center justify-center relative">
                <p className="text-muted-foreground">Live GPS tracking map interface</p>
                
                {/* Mock transfer positions */}
                <div className="absolute top-20 left-32 p-2 bg-blue-600 text-white rounded-lg shadow-lg">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    <span className="text-xs">VEH001 - En Route</span>
                  </div>
                </div>
                
                <div className="absolute bottom-32 right-48 p-2 bg-green-600 text-white rounded-lg shadow-lg">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span className="text-xs">Checkpoint 2 Reached</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Status Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Today's Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {transfers.slice(0, 3).map((transfer) => (
                    <div key={transfer.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          transfer.type === 'court' ? 'bg-blue-100' :
                          transfer.type === 'medical' ? 'bg-red-100' :
                          transfer.type === 'facility' ? 'bg-purple-100' :
                          'bg-green-100'
                        }`}>
                          {transfer.type === 'court' && <Scale className="h-4 w-4" />}
                          {transfer.type === 'medical' && <Heart className="h-4 w-4" />}
                          {transfer.type === 'facility' && <Building className="h-4 w-4" />}
                          {transfer.type === 'release' && <UserCheck className="h-4 w-4" />}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{transfer.destination}</p>
                          <p className="text-xs text-muted-foreground">
                            {transfer.inmates.length} inmates • {transfer.scheduledDeparture}
                          </p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(transfer.status)}>
                        {transfer.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Vehicle Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {vehicles.map((vehicle) => (
                    <div key={vehicle.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Truck className={`h-4 w-4 ${
                          vehicle.status === 'available' ? 'text-green-600' :
                          vehicle.status === 'in-transit' ? 'text-blue-600' :
                          vehicle.status === 'maintenance' ? 'text-orange-600' :
                          'text-red-600'
                        }`} />
                        <div>
                          <p className="text-sm font-medium">{vehicle.plateNumber}</p>
                          <p className="text-xs text-muted-foreground">
                            {vehicle.type} • {vehicle.capacity} capacity
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1">
                          <Fuel className="h-3 w-3" />
                          <span className="text-xs">{vehicle.fuelLevel}%</span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {vehicle.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="transfers" className="space-y-6">
          {/* Transfer List */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Transfer Schedule</CardTitle>
                <div className="flex items-center gap-2">
                  <Select defaultValue="all">
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="court">Court</SelectItem>
                      <SelectItem value="medical">Medical</SelectItem>
                      <SelectItem value="facility">Facility</SelectItem>
                      <SelectItem value="release">Release</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-1" />
                    New Transfer
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transfers.map((transfer) => (
                  <div key={transfer.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{transfer.id}</Badge>
                          <Badge className={getStatusColor(transfer.status)}>
                            {transfer.status}
                          </Badge>
                          <Badge variant={transfer.priority === 'emergency' ? 'destructive' : 
                                         transfer.priority === 'urgent' ? 'secondary' : 'outline'}>
                            {transfer.priority}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Type</p>
                            <p className="font-medium capitalize">{transfer.type}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Vehicle</p>
                            <p className="font-medium">{transfer.vehicle}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Departure</p>
                            <p className="font-medium">{transfer.scheduledDeparture}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">ETA</p>
                            <p className="font-medium">{transfer.scheduledArrival}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{transfer.origin}</span>
                            <ChevronRight className="h-4 w-4" />
                            <span className="text-sm font-medium">{transfer.destination}</span>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {transfer.distance} miles
                          </Badge>
                        </div>

                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span>{transfer.inmates.length} inmates</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Shield className="h-4 w-4 text-muted-foreground" />
                            <span>{transfer.escorts} escorts</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Route className="h-4 w-4 text-muted-foreground" />
                            <span>{transfer.route}</span>
                          </div>
                        </div>

                        {/* Inmate Details */}
                        <div className="border-t pt-3">
                          <p className="text-sm font-medium mb-2">Inmates:</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {transfer.inmates.map((inmate) => (
                              <div key={inmate.id} className="flex items-center justify-between p-2 bg-muted rounded">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm">{inmate.name}</span>
                                  <Badge variant="outline" className={`text-xs ${getSecurityColor(inmate.securityLevel)}`}>
                                    {inmate.securityLevel}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-1">
                                  {inmate.medicalNeeds && (
                                    <Heart className="h-3 w-3 text-red-600" />
                                  )}
                                  <Badge variant="outline" className={`text-xs ${getSecurityColor(inmate.escapeRisk)}`}>
                                    Risk: {inmate.escapeRisk}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {transfer.notes && (
                          <Alert>
                            <Info className="h-4 w-4" />
                            <AlertDescription className="text-sm">{transfer.notes}</AlertDescription>
                          </Alert>
                        )}
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          Track
                        </Button>
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4 mr-1" />
                          Contact
                        </Button>
                        <Button size="sm" variant="outline">
                          <FileText className="h-4 w-4 mr-1" />
                          Details
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vehicles" className="space-y-6">
          {/* Vehicle Fleet */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {vehicles.map((vehicle) => (
              <Card key={vehicle.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Truck className="h-5 w-5" />
                      <CardTitle className="text-base">{vehicle.plateNumber}</CardTitle>
                    </div>
                    <Badge className={getStatusColor(vehicle.status)}>
                      {vehicle.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Type</p>
                        <p className="font-medium capitalize">{vehicle.type}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Capacity</p>
                        <p className="font-medium">{vehicle.capacity} persons</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Driver</p>
                        <p className="font-medium">{vehicle.driver || 'Unassigned'}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Location</p>
                        <p className="font-medium">{vehicle.location}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Fuel Level</span>
                        <span>{vehicle.fuelLevel}%</span>
                      </div>
                      <Progress value={vehicle.fuelLevel} className="h-2" />
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2 border-t">
                      <div className="flex items-center gap-2">
                        <Gauge className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Mileage</p>
                          <p className="text-sm font-medium">{vehicle.mileage.toLocaleString()} mi</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wrench className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-xs text-muted-foreground">Next Service</p>
                          <p className="text-sm font-medium">{vehicle.nextMaintenance}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      {vehicle.gpsEnabled && (
                        <Badge variant="outline" className="text-xs">
                          <Navigation2 className="h-3 w-3 mr-1" />
                          GPS
                        </Badge>
                      )}
                      {vehicle.armored && (
                        <Badge variant="outline" className="text-xs">
                          <Shield className="h-3 w-3 mr-1" />
                          Armored
                        </Badge>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1" variant="outline">
                        <MapPin className="h-4 w-4 mr-1" />
                        Track
                      </Button>
                      <Button size="sm" className="flex-1" variant="outline">
                        <Settings className="h-4 w-4 mr-1" />
                        Maintain
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Maintenance Schedule */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Maintenance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-3">
                    <Wrench className="h-4 w-4" />
                    <div>
                      <p className="font-medium text-sm">VEH003 - Oil Change</p>
                      <p className="text-xs text-muted-foreground">Due: Tomorrow</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Schedule</Button>
                </div>
                <div className="flex items-center justify-between p-3 border rounded">
                  <div className="flex items-center gap-3">
                    <Wrench className="h-4 w-4" />
                    <div>
                      <p className="font-medium text-sm">VEH001 - Tire Rotation</p>
                      <p className="text-xs text-muted-foreground">Due: Next Week</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">Schedule</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="routes" className="space-y-6">
          {/* Route Management */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Approved Routes</CardTitle>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Route
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {routes.map((route) => (
                  <div key={route.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium">{route.name}</h4>
                          <Badge variant={route.securityLevel === 'maximum' ? 'destructive' :
                                         route.securityLevel === 'enhanced' ? 'secondary' : 'outline'}>
                            {route.securityLevel} security
                          </Badge>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{route.origin}</span>
                            <ChevronRight className="h-4 w-4" />
                            <span>{route.destination}</span>
                          </div>
                          <Badge variant="outline">{route.distance} miles</Badge>
                          <Badge variant="outline">{route.estimatedTime} min</Badge>
                        </div>

                        <div>
                          <p className="text-sm font-medium mb-2">Checkpoints:</p>
                          <div className="grid grid-cols-3 gap-2">
                            {route.checkpoints.map((checkpoint) => (
                              <div key={checkpoint.id} className="flex items-center gap-2 text-xs">
                                {checkpoint.status === 'reached' ? (
                                  <CheckCircle className="h-3 w-3 text-green-600" />
                                ) : checkpoint.status === 'skipped' ? (
                                  <XCircle className="h-3 w-3 text-gray-400" />
                                ) : (
                                  <Clock className="h-3 w-3 text-yellow-600" />
                                )}
                                <span>{checkpoint.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {route.hazards.length > 0 && (
                          <Alert>
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle className="text-sm">Route Hazards</AlertTitle>
                            <AlertDescription className="text-xs">
                              {route.hazards.join(' • ')}
                            </AlertDescription>
                          </Alert>
                        )}

                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{route.alternateRoutes} alternate routes available</span>
                        </div>
                      </div>

                      <Button size="sm" variant="outline">
                        <Map className="h-4 w-4 mr-1" />
                        View Map
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Weather Conditions */}
          <Card>
            <CardHeader>
              <CardTitle>Current Weather Conditions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-3 p-3 border rounded">
                  <Sun className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="font-medium">Clear</p>
                    <p className="text-sm text-muted-foreground">72°F</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded">
                  <Wind className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="font-medium">Wind</p>
                    <p className="text-sm text-muted-foreground">8 mph</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded">
                  <Eye className="h-8 w-8 text-gray-500" />
                  <div>
                    <p className="font-medium">Visibility</p>
                    <p className="text-sm text-muted-foreground">10 miles</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 border rounded">
                  <AlertCircle className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-medium">Conditions</p>
                    <p className="text-sm text-muted-foreground">Good</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="drivers" className="space-y-6">
          {/* Driver Management */}
          <Card>
            <CardHeader>
              <CardTitle>Driver Roster</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {drivers.map((driver) => (
                  <div key={driver.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className={`p-2 rounded-lg ${
                        driver.status === 'available' ? 'bg-green-100' :
                        driver.status === 'driving' ? 'bg-blue-100' :
                        driver.status === 'rest' ? 'bg-yellow-100' :
                        'bg-gray-100'
                      }`}>
                        <UserCheck className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="font-medium">{driver.name}</p>
                        <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                          <span>{driver.license}</span>
                          <span>•</span>
                          <span>{driver.experience}</span>
                          <span>•</span>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <div
                                key={i}
                                className={`h-3 w-3 ${
                                  i < Math.floor(driver.rating)
                                    ? 'text-yellow-500 fill-yellow-500'
                                    : 'text-gray-300'
                                }`}
                              >
                                ★
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          {driver.certification.map((cert) => (
                            <Badge key={cert} variant="outline" className="text-xs">
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm font-medium">{driver.hoursWorked}/{driver.maxHours} hrs</p>
                        <Progress value={(driver.hoursWorked / driver.maxHours) * 100} className="w-20 h-2 mt-1" />
                        <p className="text-xs text-muted-foreground mt-1">Hours today</p>
                      </div>
                      <Badge className={getStatusColor(driver.status)}>
                        {driver.status}
                      </Badge>
                      <Button size="sm" variant="outline">Assign</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Driver Schedule */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Driver Schedule</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Driver schedule timeline</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          {/* Transfer Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Transfer Volume by Type</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={transferStats}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area type="monotone" dataKey="court" stackId="1" stroke="#8884d8" fill="#8884d8" />
                  <Area type="monotone" dataKey="medical" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  <Area type="monotone" dataKey="facility" stackId="1" stroke="#ffc658" fill="#ffc658" />
                  <Area type="monotone" dataKey="release" stackId="1" stroke="#ff8042" fill="#ff8042" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fuel Consumption */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Fuel Consumption</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={fuelConsumption}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="vehicle" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="consumption" fill="#8884d8" name="Gallons" />
                    <Bar dataKey="cost" fill="#82ca9d" name="Cost ($)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Security Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Security Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-sm">Total Transfers</span>
                    <span className="font-medium">{securityMetrics.totalTransfers}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Incident-Free</span>
                    <span className="font-medium text-green-600">{securityMetrics.incidentFree}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Minor Incidents</span>
                    <span className="font-medium text-yellow-600">{securityMetrics.minorIncidents}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Major Incidents</span>
                    <span className="font-medium text-red-600">{securityMetrics.majorIncidents}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Escape Attempts</span>
                    <span className="font-medium text-green-600">{securityMetrics.escapeAttempts}</span>
                  </div>
                  <div className="pt-3 border-t">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium">On-Time Rate</span>
                      <span className="text-sm font-medium">{securityMetrics.onTimeRate}%</span>
                    </div>
                    <Progress value={securityMetrics.onTimeRate} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Distance/Transfer</p>
                    <p className="text-2xl font-bold">47.5 mi</p>
                  </div>
                  <Route className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Time/Transfer</p>
                    <p className="text-2xl font-bold">1.8 hrs</p>
                  </div>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-muted-foreground">Cost/Transfer</p>
                    <p className="text-2xl font-bold">$125</p>
                  </div>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-muted-foreground">Fleet Efficiency</p>
                    <p className="text-2xl font-bold">87%</p>
                  </div>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
