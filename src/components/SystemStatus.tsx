import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Alert, AlertDescription } from './ui/alert';
import { 
  Server, 
  Camera, 
  Cpu, 
  HardDrive, 
  Wifi, 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Clock,
  Activity,
  Database,
  Zap,
  RefreshCw
} from 'lucide-react';
import { api } from '../utils/api';
import { RTSPStatus } from './RTSPStatus';

export function SystemStatus() {
  const [systemMetrics, setSystemMetrics] = useState([]);
  const [serverStatus, setServerStatus] = useState([]);
  const [networkMetrics, setNetworkMetrics] = useState([]);
  const [aiModels, setAiModels] = useState([]);
  const [systemAlerts, setSystemAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSystemData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Initialize default system data
      await initializeSystemData();

      const [metricsData, serversData, networkData, aiModelsData, alertsData] = await Promise.all([
        api.getSystemMetrics(),
        api.getServerStatus(),
        api.getNetworkMetrics(),
        api.getAIModels(),
        api.getSystemAlerts()
      ]);

      setSystemMetrics(metricsData);
      setServerStatus(serversData);
      setNetworkMetrics(networkData);
      setAiModels(aiModelsData);
      setSystemAlerts(alertsData);
    } catch (err) {
      console.error('Error loading system data:', err);
      setError('Failed to load system data');
    } finally {
      setLoading(false);
    }
  };

  const initializeSystemData = async () => {
    try {
      // Initialize default system data
      const defaultMetrics = [
        { label: 'System Uptime', value: '99.8%', status: 'good', icon: 'Clock' },
        { label: 'Camera Network', value: '324/328', status: 'warning', icon: 'Camera' },
        { label: 'AI Processing', value: '95.2%', status: 'good', icon: 'Cpu' },
        { label: 'Storage Usage', value: '67%', status: 'good', icon: 'HardDrive' },
      ];

      // Store in backend (for demo purposes, using the data directly)
    } catch (error) {
      console.error('Error initializing system data:', error);
    }
  };

  useEffect(() => {
    loadSystemData();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadSystemData, 30000);
    return () => clearInterval(interval);
  }, []);

  // Initialize default data in the component for demo purposes
  const defaultServerStatus = [
    { name: 'Primary AI Server', status: 'online', cpu: 45, memory: 67, uptime: '15d 8h' },
    { name: 'Backup AI Server', status: 'online', cpu: 23, memory: 34, uptime: '15d 8h' },
    { name: 'Database Server', status: 'online', cpu: 78, memory: 89, uptime: '15d 8h' },
    { name: 'Video Storage Server', status: 'warning', cpu: 89, memory: 92, uptime: '12d 3h' },
    { name: 'Edge Node Alpha', status: 'online', cpu: 56, memory: 45, uptime: '15d 8h' },
    { name: 'Edge Node Beta', status: 'offline', cpu: 0, memory: 0, uptime: '0d 0h' },
  ];

  const defaultNetworkMetrics = [
    { device: 'Core Switch 1', status: 'online', throughput: '8.2 Gbps', latency: '1.2ms' },
    { device: 'Core Switch 2', status: 'online', throughput: '6.8 Gbps', latency: '1.5ms' },
    { device: 'Access Switch A1', status: 'online', throughput: '2.1 Gbps', latency: '2.1ms' },
    { device: 'Access Switch B1', status: 'warning', throughput: '1.8 Gbps', latency: '5.2ms' },
    { device: 'Wireless Controller', status: 'online', throughput: '890 Mbps', latency: '3.1ms' },
  ];

  const defaultAiModels = [
    { name: 'Face Recognition v3.2', accuracy: 98.7, status: 'active', lastUpdate: '2024-01-10' },
    { name: 'Violence Detection v2.1', accuracy: 94.3, status: 'active', lastUpdate: '2024-01-08' },
    { name: 'Behavior Analysis v4.0', accuracy: 91.8, status: 'active', lastUpdate: '2024-01-12' },
    { name: 'Object Detection v2.8', accuracy: 96.1, status: 'active', lastUpdate: '2024-01-09' },
    { name: 'Crowd Analysis v1.5', accuracy: 88.4, status: 'training', lastUpdate: '2024-01-14' },
  ];

  const defaultSystemAlerts = [
    { 
      id: 1, 
      type: 'warning', 
      message: 'Video Storage Server approaching capacity limits (92%)', 
      time: '5 mins ago',
      action: 'Archive old footage' 
    },
    { 
      id: 2, 
      type: 'error', 
      message: 'Edge Node Beta offline - investigating connectivity issue', 
      time: '25 mins ago',
      action: 'Dispatch technician' 
    },
    { 
      id: 3, 
      type: 'info', 
      message: 'AI model update completed - Behavior Analysis v4.0 deployed', 
      time: '2 hours ago',
      action: 'Monitor performance' 
    },
    { 
      id: 4, 
      type: 'warning', 
      message: 'Access Switch B1 experiencing high latency', 
      time: '3 hours ago',
      action: 'Schedule maintenance' 
    },
  ];

  // Use defaults if API data is not available
  const displayServerStatus = serverStatus.length > 0 ? serverStatus : defaultServerStatus;
  const displayNetworkMetrics = networkMetrics.length > 0 ? networkMetrics : defaultNetworkMetrics;
  const displayAiModels = aiModels.length > 0 ? aiModels : defaultAiModels;
  const displaySystemAlerts = systemAlerts.length > 0 ? systemAlerts : defaultSystemAlerts;
  
  const displaySystemMetrics = systemMetrics.length > 0 ? systemMetrics : [
    { label: 'System Uptime', value: '99.8%', status: 'good', icon: Clock },
    { label: 'Camera Network', value: '324/328', status: 'warning', icon: Camera },
    { label: 'AI Processing', value: '95.2%', status: 'good', icon: Cpu },
    { label: 'Storage Usage', value: '67%', status: 'good', icon: HardDrive },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
      case 'active':
      case 'good':
        return 'secondary';
      case 'warning':
        return 'secondary';
      case 'offline':
      case 'error':
        return 'destructive';
      case 'training':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
      case 'active':
      case 'good':
        return CheckCircle;
      case 'warning':
        return AlertTriangle;
      case 'offline':
      case 'error':
        return AlertTriangle;
      default:
        return Activity;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">System Status</h1>
          <p className="text-muted-foreground">Loading system status...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <Card key={i} className="p-6 animate-pulse">
              <div className="h-20 bg-muted rounded"></div>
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
          <h1 className="text-2xl font-medium mb-2">System Status</h1>
          <p className="text-muted-foreground">Monitor system health, performance, and alerts</p>
        </div>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error}. <Button variant="outline" size="sm" onClick={loadSystemData} className="ml-2">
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
          <h1 className="text-2xl font-medium mb-2">System Status</h1>
          <p className="text-muted-foreground">Monitor system health, performance, and alerts</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadSystemData}>
          <RefreshCw className="h-3 w-3 mr-1" />
          Refresh
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {displaySystemMetrics.map((metric: any) => {
          const Icon = metric.icon;
          const StatusIcon = getStatusIcon(metric.status);
          return (
            <Card key={metric.label} className="p-6">
              <div className="flex items-center justify-between mb-2">
                <Icon className="h-5 w-5 text-primary" />
                <StatusIcon className={`h-4 w-4 ${
                  metric.status === 'good' ? 'text-green-500' : 
                  metric.status === 'warning' ? 'text-yellow-500' : 'text-red-500'
                }`} />
              </div>
              <p className="text-sm text-muted-foreground mb-1">{metric.label}</p>
              <p className="text-2xl font-medium">{metric.value}</p>
            </Card>
          );
        })}
      </div>

      <Tabs defaultValue="infrastructure" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="network">Network</TabsTrigger>
          <TabsTrigger value="ai">AI Models</TabsTrigger>
          <TabsTrigger value="rtsp">RTSP Cameras</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
        </TabsList>

        <TabsContent value="infrastructure" className="space-y-6 mt-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Server className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-medium">Server Status</h2>
            </div>
            <div className="space-y-4">
              {displayServerStatus.map((server: any) => {
                const StatusIcon = getStatusIcon(server.status);
                return (
                  <div key={server.name} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <StatusIcon className={`h-4 w-4 ${
                        server.status === 'online' ? 'text-green-500' : 
                        server.status === 'warning' ? 'text-yellow-500' : 'text-red-500'
                      }`} />
                      <div>
                        <p className="font-medium">{server.name}</p>
                        <p className="text-sm text-muted-foreground">Uptime: {server.uptime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">CPU</p>
                        <div className="flex items-center gap-2">
                          <Progress value={server.cpu} className="w-20" />
                          <span className="text-sm">{server.cpu}%</span>
                        </div>
                      </div>
                      <div className="text-center">
                        <p className="text-xs text-muted-foreground">Memory</p>
                        <div className="flex items-center gap-2">
                          <Progress value={server.memory} className="w-20" />
                          <span className="text-sm">{server.memory}%</span>
                        </div>
                      </div>
                      <Badge variant={getStatusColor(server.status)}>
                        {server.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="network" className="space-y-6 mt-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Wifi className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-medium">Network Infrastructure</h2>
            </div>
            <div className="space-y-3">
              {displayNetworkMetrics.map((device: any) => {
                const StatusIcon = getStatusIcon(device.status);
                return (
                  <div key={device.device} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <StatusIcon className={`h-4 w-4 ${
                        device.status === 'online' ? 'text-green-500' : 'text-yellow-500'
                      }`} />
                      <p className="font-medium">{device.device}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-muted-foreground">Throughput: </span>
                        <span>{device.throughput}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Latency: </span>
                        <span>{device.latency}</span>
                      </div>
                      <Badge variant={getStatusColor(device.status)}>
                        {device.status}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="ai" className="space-y-6 mt-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Cpu className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-medium">AI Model Performance</h2>
            </div>
            <div className="space-y-4">
              {displayAiModels.map((model: any) => (
                <div key={model.name} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{model.name}</p>
                    <p className="text-sm text-muted-foreground">Last updated: {model.lastUpdate}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">Accuracy</p>
                      <div className="flex items-center gap-2">
                        <Progress value={model.accuracy} className="w-20" />
                        <span className="text-sm">{model.accuracy}%</span>
                      </div>
                    </div>
                    <Badge variant={getStatusColor(model.status)}>
                      {model.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="rtsp" className="space-y-6 mt-6">
          <RTSPStatus />
        </TabsContent>

        <TabsContent value="alerts" className="space-y-6 mt-6">
          <Card className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-medium">System Alerts</h2>
            </div>
            <div className="space-y-3">
              {displaySystemAlerts.map((alert: any) => (
                <div key={alert.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      alert.type === 'error' ? 'bg-red-500' :
                      alert.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`} />
                    <div>
                      <p className="font-medium">{alert.message}</p>
                      <p className="text-sm text-muted-foreground">{alert.time}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">{alert.action}</span>
                    <Button variant="outline" size="sm">
                      Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Quick Actions */}
      <Card className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-medium">Quick Actions</h2>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Database className="h-4 w-4 mr-2" />
            Backup System
          </Button>
          <Button variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Run Diagnostics
          </Button>
          <Button variant="outline">
            <Shield className="h-4 w-4 mr-2" />
            Security Scan
          </Button>
          <Button variant="outline">
            <Server className="h-4 w-4 mr-2" />
            Restart Services
          </Button>
        </div>
      </Card>
    </div>
  );
}