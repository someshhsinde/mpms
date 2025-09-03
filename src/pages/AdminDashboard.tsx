import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Users, 
  Shield, 
  Activity, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Database,
  Lock,
  Camera,
  FileText,
  Settings,
  BarChart3,
  PieChart,
  UserCheck,
  UserX,
  ShieldCheck,
  ShieldAlert,
  Clock,
  CheckCircle,
  XCircle,
  Info
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { IncidentSeverity, AlertPriority, CellStatus, InmateStatus } from '@/types/entities.types';
import authService from '@/services/auth.service';

interface SystemMetric {
  label: string;
  value: number | string;
  change?: number;
  unit?: string;
  status?: 'success' | 'warning' | 'error' | 'neutral';
  icon?: React.ReactNode;
}

interface SystemHealth {
  component: string;
  status: 'operational' | 'degraded' | 'down';
  uptime: number;
  lastCheck: Date;
  message?: string;
}

export const AdminDashboard: React.FC = () => {
  const { 
    inmates, 
    incidents, 
    visitors, 
    cells, 
    alerts,
    activeIncidents,
    activeAlerts,
    unreadCount 
  } = useAppStore();

  const [systemMetrics, setSystemMetrics] = useState<SystemMetric[]>([]);
  const [systemHealth, setSystemHealth] = useState<SystemHealth[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');

  useEffect(() => {
    loadDashboardData();
  }, [selectedTimeRange]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Calculate metrics
      const totalInmates = inmates.length;
      const activeInmatesCount = inmates.filter(i => i.status === InmateStatus.ACTIVE).length;
      const occupancyRate = cells.length > 0 
        ? Math.round((cells.filter(c => c.status === CellStatus.OCCUPIED).length / cells.length) * 100)
        : 0;
      
      const criticalAlerts = alerts.filter(a => a.priority === AlertPriority.CRITICAL).length;
      const highSeverityIncidents = incidents.filter(i => i.severity === IncidentSeverity.HIGH).length;
      
      const metrics: SystemMetric[] = [
        {
          label: 'Total Inmates',
          value: totalInmates,
          change: 2.5,
          status: 'neutral',
          icon: <Users className="h-4 w-4" />
        },
        {
          label: 'Active Inmates',
          value: activeInmatesCount,
          status: 'success',
          icon: <UserCheck className="h-4 w-4" />
        },
        {
          label: 'Cell Occupancy',
          value: occupancyRate,
          unit: '%',
          status: occupancyRate > 90 ? 'warning' : 'success',
          icon: <Database className="h-4 w-4" />
        },
        {
          label: 'Active Incidents',
          value: activeIncidents.length,
          status: activeIncidents.length > 5 ? 'error' : 'success',
          icon: <AlertTriangle className="h-4 w-4" />
        },
        {
          label: 'Critical Alerts',
          value: criticalAlerts,
          status: criticalAlerts > 0 ? 'error' : 'success',
          icon: <ShieldAlert className="h-4 w-4" />
        },
        {
          label: 'Pending Visits',
          value: visitors.length,
          status: 'neutral',
          icon: <Clock className="h-4 w-4" />
        },
        {
          label: 'System Uptime',
          value: '99.9',
          unit: '%',
          status: 'success',
          icon: <Activity className="h-4 w-4" />
        },
        {
          label: 'Security Score',
          value: 92,
          unit: '/100',
          change: 5,
          status: 'success',
          icon: <ShieldCheck className="h-4 w-4" />
        }
      ];

      const health: SystemHealth[] = [
        {
          component: 'Authentication Service',
          status: 'operational',
          uptime: 99.99,
          lastCheck: new Date()
        },
        {
          component: 'Database',
          status: 'operational',
          uptime: 99.95,
          lastCheck: new Date()
        },
        {
          component: 'Surveillance System',
          status: 'operational',
          uptime: 98.5,
          lastCheck: new Date()
        },
        {
          component: 'Alert System',
          status: activeAlerts.length > 10 ? 'degraded' : 'operational',
          uptime: 99.8,
          lastCheck: new Date(),
          message: activeAlerts.length > 10 ? 'High alert volume detected' : undefined
        },
        {
          component: 'API Gateway',
          status: 'operational',
          uptime: 99.99,
          lastCheck: new Date()
        },
        {
          component: 'Backup Service',
          status: 'operational',
          uptime: 100,
          lastCheck: new Date()
        }
      ];

      setSystemMetrics(metrics);
      setSystemHealth(health);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
      case 'operational':
        return 'text-green-500';
      case 'warning':
      case 'degraded':
        return 'text-yellow-500';
      case 'error':
      case 'down':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'operational':
        return <Badge className="bg-green-500">Operational</Badge>;
      case 'degraded':
        return <Badge className="bg-yellow-500">Degraded</Badge>;
      case 'down':
        return <Badge className="bg-red-500">Down</Badge>;
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  if (!authService.hasPermission('SYSTEM_ADMIN')) {
    return (
      <Alert className="m-6">
        <ShieldAlert className="h-4 w-4" />
        <AlertTitle>Access Denied</AlertTitle>
        <AlertDescription>
          You don't have permission to access the admin dashboard.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">System overview and management</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={selectedTimeRange === '24h' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedTimeRange('24h')}
          >
            24H
          </Button>
          <Button
            variant={selectedTimeRange === '7d' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedTimeRange('7d')}
          >
            7D
          </Button>
          <Button
            variant={selectedTimeRange === '30d' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedTimeRange('30d')}
          >
            30D
          </Button>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {systemMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {metric.label}
                </CardTitle>
                <div className={getStatusColor(metric.status || 'neutral')}>
                  {metric.icon}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">
                  {metric.value}
                  {metric.unit && <span className="text-sm text-muted-foreground">{metric.unit}</span>}
                </span>
                {metric.change !== undefined && (
                  <span className={`text-sm flex items-center ${metric.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {metric.change > 0 ? <TrendingUp className="h-3 w-3 mr-1" /> : <TrendingDown className="h-3 w-3 mr-1" />}
                    {Math.abs(metric.change)}%
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList className="grid grid-cols-5 w-full max-w-2xl">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
          <TabsTrigger value="audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest system events and actions</CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className="flex items-start gap-3 pb-3 border-b last:border-0">
                        <div className={`mt-1 ${i % 3 === 0 ? 'text-green-500' : i % 3 === 1 ? 'text-yellow-500' : 'text-blue-500'}`}>
                          {i % 3 === 0 ? <CheckCircle className="h-4 w-4" /> : i % 3 === 1 ? <AlertTriangle className="h-4 w-4" /> : <Info className="h-4 w-4" />}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">
                            {i % 3 === 0 ? 'User login successful' : i % 3 === 1 ? 'High CPU usage detected' : 'Database backup completed'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(Date.now() - i * 3600000).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Resource Utilization */}
            <Card>
              <CardHeader>
                <CardTitle>Resource Utilization</CardTitle>
                <CardDescription>Current system resource usage</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>CPU Usage</span>
                    <span>45%</span>
                  </div>
                  <Progress value={45} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Memory Usage</span>
                    <span>62%</span>
                  </div>
                  <Progress value={62} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Storage Usage</span>
                    <span>78%</span>
                  </div>
                  <Progress value={78} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Network Bandwidth</span>
                    <span>35%</span>
                  </div>
                  <Progress value={35} className="h-2" />
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Database Connections</span>
                    <span>120/500</span>
                  </div>
                  <Progress value={24} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security Overview</CardTitle>
              <CardDescription>Security status and recent threats</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Failed Login Attempts</p>
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-xs text-muted-foreground">Last 24 hours</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Active Sessions</p>
                  <p className="text-2xl font-bold">248</p>
                  <p className="text-xs text-muted-foreground">Current</p>
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Security Incidents</p>
                  <p className="text-2xl font-bold">3</p>
                  <p className="text-xs text-muted-foreground">This week</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Performance Metrics</CardTitle>
              <CardDescription>Application and system performance</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium">Response Times</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>API Average</span>
                      <span className="font-mono">125ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Database Queries</span>
                      <span className="font-mono">45ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Page Load</span>
                      <span className="font-mono">1.2s</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium">Throughput</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Requests/sec</span>
                      <span className="font-mono">850</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Active Users</span>
                      <span className="font-mono">248</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Data Transfer</span>
                      <span className="font-mono">12.5 GB/h</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="health" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>System Health Status</CardTitle>
              <CardDescription>Current status of all system components</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {systemHealth.map((health, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={getStatusColor(health.status)}>
                        {health.status === 'operational' ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : health.status === 'degraded' ? (
                          <AlertTriangle className="h-5 w-5" />
                        ) : (
                          <XCircle className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{health.component}</p>
                        {health.message && (
                          <p className="text-sm text-muted-foreground">{health.message}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-sm font-medium">{health.uptime}% uptime</p>
                        <p className="text-xs text-muted-foreground">
                          Last check: {health.lastCheck.toLocaleTimeString()}
                        </p>
                      </div>
                      {getStatusBadge(health.status)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Audit Log</CardTitle>
              <CardDescription>System and user activity audit trail</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-2">
                  {[...Array(20)].map((_, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 border rounded-lg">
                      <Badge variant={i % 3 === 0 ? 'default' : i % 3 === 1 ? 'secondary' : 'outline'}>
                        {i % 3 === 0 ? 'CREATE' : i % 3 === 1 ? 'UPDATE' : 'DELETE'}
                      </Badge>
                      <div className="flex-1">
                        <p className="text-sm">
                          <span className="font-medium">admin@security.com</span>
                          {i % 3 === 0 ? ' created new user account' : i % 3 === 1 ? ' updated system configuration' : ' deleted expired session'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          IP: 192.168.1.{100 + i} • {new Date(Date.now() - i * 1800000).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
