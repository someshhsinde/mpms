import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription } from './ui/alert';
import { MapPin, Search, Users, Clock, AlertTriangle, Eye, Filter, RefreshCw } from 'lucide-react';
import { api } from '../utils/api';

export function InmateTracking() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterZone, setFilterZone] = useState('all');
  const [selectedInmate, setSelectedInmate] = useState(null);
  const [inmates, setInmates] = useState([]);
  const [zones, setZones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTrackingData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Initialize default data if needed
      await initializeTrackingData();

      const [inmatesData, zonesData] = await Promise.all([
        api.getInmates({ search: searchTerm, zone: filterZone }),
        api.getZones()
      ]);

      setInmates(inmatesData);
      setZones(zonesData);
    } catch (err) {
      console.error('Error loading tracking data:', err);
      setError('Failed to load tracking data');
    } finally {
      setLoading(false);
    }
  };

  const initializeTrackingData = async () => {
    try {
      // Initialize default inmates and zones data
      const defaultInmates = [
        {
          id: 'A2847',
          name: 'John Smith',
          currentZone: 'Cell Block A',
          cell: 'A-247',
          lastSeen: '2 mins ago',
          status: 'present',
          riskLevel: 'high',
          violations: 2,
          movements: [
            { zone: 'Cell Block A', time: '14:30', duration: '2h 15m' },
            { zone: 'Dining Hall', time: '12:15', duration: '45m' },
            { zone: 'Recreation Area', time: '10:30', duration: '1h 30m' },
            { zone: 'Cell Block A', time: '09:00', duration: '1h 30m' }
          ]
        },
        {
          id: 'B1456',
          name: 'Michael Johnson',
          currentZone: 'Medical Wing',
          cell: 'B-156',
          lastSeen: '5 mins ago',
          status: 'authorized',
          riskLevel: 'medium',
          violations: 0,
          movements: [
            { zone: 'Medical Wing', time: '13:45', duration: '45m' },
            { zone: 'Cell Block B', time: '11:30', duration: '2h 15m' },
            { zone: 'Recreation Area', time: '10:00', duration: '1h 30m' }
          ]
        },
        {
          id: 'C3421',
          name: 'Robert Davis',
          currentZone: 'Kitchen',
          cell: 'C-342',
          lastSeen: '1 min ago',
          status: 'work_detail',
          riskLevel: 'low',
          violations: 0,
          movements: [
            { zone: 'Kitchen', time: '13:00', duration: '1h 30m' },
            { zone: 'Cell Block C', time: '11:45', duration: '1h 15m' },
            { zone: 'Dining Hall', time: '11:00', duration: '45m' }
          ]
        },
        {
          id: 'A1829',
          name: 'James Wilson',
          currentZone: 'Unknown',
          cell: 'A-182',
          lastSeen: '15 mins ago',
          status: 'missing',
          riskLevel: 'medium',
          violations: 1,
          movements: [
            { zone: 'Recreation Area', time: '14:15', duration: '15m' },
            { zone: 'Cell Block A', time: '12:30', duration: '1h 45m' },
            { zone: 'Dining Hall', time: '11:45', duration: '45m' }
          ]
        },
        {
          id: 'C2156',
          name: 'David Brown',
          currentZone: 'Therapy Room',
          cell: 'C-215',
          lastSeen: '3 mins ago',
          status: 'authorized',
          riskLevel: 'low',
          violations: 0,
          movements: [
            { zone: 'Therapy Room', time: '14:00', duration: '30m' },
            { zone: 'Cell Block C', time: '13:15', duration: '45m' },
            { zone: 'Recreation Area', time: '11:30', duration: '1h 45m' }
          ]
        }
      ];

      const defaultZones = [
        { name: 'Cell Block A', occupancy: 234, capacity: 250, alerts: 2 },
        { name: 'Cell Block B', occupancy: 198, capacity: 250, alerts: 0 },
        { name: 'Cell Block C', occupancy: 256, capacity: 250, alerts: 1 },
        { name: 'Recreation Area', occupancy: 89, capacity: 150, alerts: 0 },
        { name: 'Dining Hall', occupancy: 312, capacity: 400, alerts: 1 },
        { name: 'Medical Wing', occupancy: 12, capacity: 25, alerts: 0 },
        { name: 'Kitchen', occupancy: 8, capacity: 15, alerts: 0 },
        { name: 'Therapy Room', occupancy: 3, capacity: 10, alerts: 0 }
      ];

      // Store in backend (for demo purposes, using the data directly)
    } catch (error) {
      console.error('Error initializing tracking data:', error);
    }
  };

  useEffect(() => {
    loadTrackingData();
  }, [searchTerm, filterZone]);

  useEffect(() => {
    // Auto-refresh every 10 seconds
    const interval = setInterval(loadTrackingData, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleLocationUpdate = async (inmateId: string, newZone: string) => {
    try {
      await api.updateInmateLocation(inmateId, { currentZone: newZone });
      loadTrackingData(); // Refresh data
    } catch (error) {
      console.error('Error updating location:', error);
    }
  };

  const filteredInmates = inmates;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'secondary';
      case 'authorized': return 'secondary';
      case 'work_detail': return 'outline';
      case 'missing': return 'destructive';
      default: return 'outline';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Inmate Tracking</h1>
          <p className="text-muted-foreground">Loading tracking data...</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-48 bg-muted rounded"></div>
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
          <h1 className="text-2xl font-medium mb-2">Inmate Tracking</h1>
          <p className="text-muted-foreground">Real-time location monitoring and movement analysis</p>
        </div>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error}. <Button variant="outline" size="sm" onClick={loadTrackingData} className="ml-2">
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
          <h1 className="text-2xl font-medium mb-2">Inmate Tracking</h1>
          <p className="text-muted-foreground">Real-time location monitoring and movement analysis</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadTrackingData}>
          <RefreshCw className="h-3 w-3 mr-1" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Zone Overview */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-medium">Zone Status</h2>
          </div>
          <div className="space-y-3">
            {zones.map((zone: any) => (
              <div key={zone.name} className="space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium">{zone.name}</p>
                  {zone.alerts > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {zone.alerts}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{zone.occupancy}/{zone.capacity}</span>
                  <span>{Math.round((zone.occupancy / zone.capacity) * 100)}%</span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${
                      zone.occupancy / zone.capacity > 0.9 ? 'bg-red-500' :
                      zone.occupancy / zone.capacity > 0.7 ? 'bg-yellow-500' : 'bg-green-500'
                    }`}
                    style={{ width: `${(zone.occupancy / zone.capacity) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Inmate List */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-medium">Inmate Locations</h2>
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <Input
                placeholder="Search inmate..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-48"
              />
              <Select value={filterZone} onValueChange={setFilterZone}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Zone" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Zones</SelectItem>
                  {zones.map((zone) => (
                    <SelectItem key={zone.name} value={zone.name}>
                      {zone.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {filteredInmates.map((inmate: any) => (
              <div
                key={inmate.id}
                className="p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                onClick={() => setSelectedInmate(inmate)}
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium">{inmate.name}</p>
                    <p className="text-sm text-muted-foreground">ID: {inmate.id} • Cell: {inmate.cell}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getRiskColor(inmate.riskLevel)}>
                      {inmate.riskLevel}
                    </Badge>
                    {inmate.violations > 0 && (
                      <Badge variant="destructive" className="text-xs">
                        {inmate.violations} violations
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {inmate.currentZone}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {inmate.lastSeen}
                    </span>
                  </div>
                  <Badge variant={getStatusColor(inmate.status)}>
                    {inmate.status.replace('_', ' ')}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Selected Inmate Details */}
        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-medium">Inmate Details</h2>
          </div>
          
          {selectedInmate ? (
            <div className="space-y-4">
              <div>
                <h3 className="font-medium mb-2">{selectedInmate.name}</h3>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>ID: {selectedInmate.id}</p>
                  <p>Cell: {selectedInmate.cell}</p>
                  <p>Current Zone: {selectedInmate.currentZone}</p>
                  <p>Last Seen: {selectedInmate.lastSeen}</p>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Movement History</h4>
                <div className="space-y-2">
                  {selectedInmate.movements.map((movement, index) => (
                    <div key={index} className="text-sm p-2 bg-muted/50 rounded">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{movement.zone}</span>
                        <span className="text-muted-foreground">{movement.time}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Duration: {movement.duration}</p>
                    </div>
                  ))}
                </div>
              </div>
              
              <Button className="w-full" size="sm">
                <Eye className="h-4 w-4 mr-2" />
                View Full Profile
              </Button>
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-8">
              <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Select an inmate to view details</p>
            </div>
          )}
        </Card>
      </div>

      {/* Alerts */}
      {filteredInmates.some(inmate => inmate.status === 'missing') && (
        <Card className="p-4 border-destructive">
          <div className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            <h3 className="font-medium">Location Alerts</h3>
          </div>
          <div className="mt-2 space-y-2">
            {filteredInmates
              .filter(inmate => inmate.status === 'missing')
              .map(inmate => (
                <div key={inmate.id} className="flex items-center justify-between">
                  <span className="text-sm">
                    {inmate.name} (ID: {inmate.id}) - Location unknown for {inmate.lastSeen}
                  </span>
                  <Button variant="destructive" size="sm">
                    Investigate
                  </Button>
                </div>
              ))}
          </div>
        </Card>
      )}
    </div>
  );
}