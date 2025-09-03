import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Alert, AlertDescription } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Wrench, 
  Database, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  HardDrive, 
  Cpu, 
  HardDrive as MemoryIcon, 
  Network,
  Shield,
  Activity,
  Zap,
  FileText,
  Archive,
  Download,
  Upload,
  Settings
} from 'lucide-react';

interface SystemCheck {
  id: string;
  name: string;
  status: 'passed' | 'warning' | 'failed' | 'running';
  description: string;
  details?: string;
  recommendation?: string;
  lastCheck: string;
}

interface MaintenanceTask {
  id: string;
  name: string;
  description: string;
  type: 'cleanup' | 'optimization' | 'backup' | 'update' | 'repair';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedDuration: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress?: number;
  lastRun?: string;
}

export function SystemMaintenance() {
  const [systemChecks, setSystemChecks] = useState<SystemCheck[]>([]);
  const [maintenanceTasks, setMaintenanceTasks] = useState<MaintenanceTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningCheck, setRunningCheck] = useState<string | null>(null);
  const [runningTask, setRunningTask] = useState<string | null>(null);

  useEffect(() => {
    loadMaintenanceData();
  }, []);

  const loadMaintenanceData = async () => {
    try {
      setLoading(true);
      
      // Initialize system checks
      setSystemChecks([
        {
          id: 'database',
          name: 'Database Health',
          status: 'passed',
          description: 'Database connectivity and performance',
          details: 'All database connections active, average query time: 23ms',
          lastCheck: new Date().toISOString()
        },
        {
          id: 'storage',
          name: 'Storage Space',
          status: 'warning',
          description: 'Available storage space check',
          details: 'Video storage at 78% capacity (234GB remaining)',
          recommendation: 'Consider archiving footage older than 90 days',
          lastCheck: new Date().toISOString()
        },
        {
          id: 'cameras',
          name: 'Camera Network',
          status: 'passed',
          description: 'Camera connectivity and status',
          details: '324/328 cameras online (98.8% availability)',
          lastCheck: new Date().toISOString()
        },
        {
          id: 'ai_models',
          name: 'AI Model Status',
          status: 'passed',
          description: 'AI model performance and accuracy',
          details: 'All models operational, average accuracy: 94.7%',
          lastCheck: new Date().toISOString()
        },
        {
          id: 'security',
          name: 'Security Protocols',
          status: 'passed',
          description: 'Security configuration and compliance',
          details: 'All security protocols active, no vulnerabilities detected',
          lastCheck: new Date().toISOString()
        },
        {
          id: 'backup',
          name: 'Backup System',
          status: 'failed',
          description: 'Automated backup status',
          details: 'Last backup failed on 2024-08-29 at 03:00 UTC',
          recommendation: 'Check backup storage connectivity and retry',
          lastCheck: new Date().toISOString()
        }
      ]);

      // Initialize maintenance tasks
      setMaintenanceTasks([
        {
          id: 'cleanup_logs',
          name: 'Log File Cleanup',
          description: 'Remove old log files to free up storage space',
          type: 'cleanup',
          priority: 'medium',
          estimatedDuration: '15 minutes',
          status: 'pending',
          lastRun: '2024-08-25T10:30:00Z'
        },
        {
          id: 'optimize_database',
          name: 'Database Optimization',
          description: 'Optimize database indexes and clean up unused data',
          type: 'optimization',
          priority: 'high',
          estimatedDuration: '45 minutes',
          status: 'pending',
          lastRun: '2024-08-20T02:00:00Z'
        },
        {
          id: 'backup_full',
          name: 'Full System Backup',
          description: 'Complete backup of all system data and configurations',
          type: 'backup',
          priority: 'critical',
          estimatedDuration: '2 hours',
          status: 'pending',
          lastRun: '2024-08-28T01:00:00Z'
        },
        {
          id: 'update_ai_models',
          name: 'AI Model Update',
          description: 'Update AI models to latest versions',
          type: 'update',
          priority: 'medium',
          estimatedDuration: '30 minutes',
          status: 'pending',
          lastRun: '2024-08-22T14:00:00Z'
        },
        {
          id: 'camera_calibration',
          name: 'Camera Calibration',
          description: 'Recalibrate camera settings for optimal performance',
          type: 'optimization',
          priority: 'low',
          estimatedDuration: '1 hour',
          status: 'pending',
          lastRun: '2024-08-15T16:00:00Z'
        },
        {
          id: 'security_scan',
          name: 'Security Vulnerability Scan',
          description: 'Comprehensive security audit and vulnerability assessment',
          type: 'repair',
          priority: 'high',
          estimatedDuration: '20 minutes',
          status: 'completed',
          lastRun: '2024-08-29T09:00:00Z'
        }
      ]);

    } catch (error) {
      console.error('Error loading maintenance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const runSystemCheck = async (checkId: string) => {
    setRunningCheck(checkId);
    
    // Simulate running check
    setTimeout(() => {
      setSystemChecks(prev => prev.map(check => 
        check.id === checkId 
          ? { ...check, status: 'passed', lastCheck: new Date().toISOString() }
          : check
      ));
      setRunningCheck(null);
    }, 3000);
  };

  const runMaintenanceTask = async (taskId: string) => {
    setRunningTask(taskId);
    
    // Simulate running task with progress
    setMaintenanceTasks(prev => prev.map(task => 
      task.id === taskId 
        ? { ...task, status: 'running', progress: 0 }
        : task
    ));

    const progressInterval = setInterval(() => {
      setMaintenanceTasks(prev => prev.map(task => {
        if (task.id === taskId && task.status === 'running') {
          const newProgress = (task.progress || 0) + 10;
          if (newProgress >= 100) {
            clearInterval(progressInterval);
            setRunningTask(null);
            return { 
              ...task, 
              status: 'completed', 
              progress: 100, 
              lastRun: new Date().toISOString() 
            };
          }
          return { ...task, progress: newProgress };
        }
        return task;
      }));
    }, 500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-500" />;
      case 'running':
        return <RefreshCw className="h-4 w-4 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
      case 'completed':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'warning':
        return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'failed':
        return 'text-red-600 bg-red-50 border-red-200';
      case 'running':
        return 'text-blue-600 bg-blue-50 border-blue-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'text-red-700 bg-red-100 border-red-300';
      case 'high':
        return 'text-orange-700 bg-orange-100 border-orange-300';
      case 'medium':
        return 'text-yellow-700 bg-yellow-100 border-yellow-300';
      case 'low':
        return 'text-green-700 bg-green-100 border-green-300';
      default:
        return 'text-gray-700 bg-gray-100 border-gray-300';
    }
  };

  const getTaskIcon = (type: string) => {
    switch (type) {
      case 'cleanup': return <Archive className="h-4 w-4" />;
      case 'optimization': return <Zap className="h-4 w-4" />;
      case 'backup': return <Download className="h-4 w-4" />;
      case 'update': return <Upload className="h-4 w-4" />;
      case 'repair': return <Wrench className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">System Maintenance</h1>
          <p className="text-muted-foreground">Loading maintenance data...</p>
        </div>
        <div className="animate-pulse space-y-4">
          <Card className="h-96"></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">System Maintenance</h1>
          <p className="text-muted-foreground">Monitor system health and perform maintenance tasks</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
            <Activity className="h-3 w-3 mr-1" />
            System Online
          </Badge>
          <Button variant="outline" size="sm" onClick={loadMaintenanceData}>
            <RefreshCw className="h-3 w-3 mr-1" />
            Refresh
          </Button>
        </div>
      </div>

      <Tabs defaultValue="health-checks" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="health-checks">Health Checks</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance Tasks</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
        </TabsList>

        {/* Health Checks */}
        <TabsContent value="health-checks" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {systemChecks.map((check) => (
              <Card key={check.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      {getStatusIcon(check.status)}
                      {check.name}
                    </CardTitle>
                    <Badge className={getStatusColor(check.status)}>
                      {check.status.toUpperCase()}
                    </Badge>
                  </div>
                  <CardDescription>{check.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-sm">
                    <p><strong>Details:</strong> {check.details}</p>
                    {check.recommendation && (
                      <p className="text-yellow-700 mt-2">
                        <strong>Recommendation:</strong> {check.recommendation}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Last checked: {new Date(check.lastCheck).toLocaleString()}</span>
                  </div>

                  <Button 
                    size="sm" 
                    variant="outline" 
                    onClick={() => runSystemCheck(check.id)}
                    disabled={runningCheck === check.id}
                    className="w-full"
                  >
                    {runningCheck === check.id ? (
                      <>
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                        Running Check...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Run Check
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Maintenance Tasks */}
        <TabsContent value="maintenance" className="space-y-6">
          <div className="space-y-4">
            {maintenanceTasks.map((task) => (
              <Card key={task.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      {getTaskIcon(task.type)}
                      <div>
                        <h3 className="font-medium">{task.name}</h3>
                        <p className="text-sm text-muted-foreground">{task.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(task.priority)}>
                        {task.priority.toUpperCase()}
                      </Badge>
                      <Badge className={getStatusColor(task.status)}>
                        {task.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>

                  {task.status === 'running' && task.progress !== undefined && (
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span>{task.progress}%</span>
                      </div>
                      <Progress value={task.progress} className="w-full" />
                    </div>
                  )}

                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <span>Estimated duration: {task.estimatedDuration}</span>
                    {task.lastRun && (
                      <span>Last run: {new Date(task.lastRun).toLocaleString()}</span>
                    )}
                  </div>

                  <Button
                    size="sm"
                    onClick={() => runMaintenanceTask(task.id)}
                    disabled={task.status === 'running' || runningTask !== null}
                    className="w-full"
                  >
                    {task.status === 'running' ? (
                      <>
                        <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                        Running...
                      </>
                    ) : task.status === 'completed' ? (
                      <>
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Run Again
                      </>
                    ) : (
                      <>
                        {getTaskIcon(task.type)}
                        <span className="ml-1">Run Task</span>
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Performance Metrics */}
        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
                <Cpu className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium">67%</div>
                <Progress value={67} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  Average across all servers
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
                <MemoryIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium">74%</div>
                <Progress value={74} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  18.5 GB of 25 GB used
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Storage</CardTitle>
                <HardDrive className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium">78%</div>
                <Progress value={78} className="mt-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  1.56 TB of 2 TB used
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Network</CardTitle>
                <Network className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-medium">8.2 Gbps</div>
                <p className="text-xs text-muted-foreground mt-2">
                  Current throughput
                </p>
                <p className="text-xs text-muted-foreground">
                  Latency: 1.3ms
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Diagnostics */}
        <TabsContent value="diagnostics" className="space-y-6">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              System diagnostics provide detailed information about system health and performance.
              Use these tools to troubleshoot issues and optimize performance.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>System Logs</CardTitle>
                <CardDescription>Recent system events and errors</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span className="text-muted-foreground">08:30</span>
                    <span>AI model update completed successfully</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-3 w-3 text-yellow-500" />
                    <span className="text-muted-foreground">08:25</span>
                    <span>High CPU usage detected on server-02</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <XCircle className="h-3 w-3 text-red-500" />
                    <span className="text-muted-foreground">08:20</span>
                    <span>Backup job failed - storage connection timeout</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full">
                  <FileText className="h-3 w-3 mr-1" />
                  View Full Logs
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Network Diagnostics</CardTitle>
                <CardDescription>Network connectivity and performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Gateway Response</span>
                    <Badge variant="secondary">1.2ms</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>DNS Resolution</span>
                    <Badge variant="secondary">15ms</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>External Connectivity</span>
                    <Badge variant="secondary" className="bg-green-50 text-green-700">Online</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Camera Network</span>
                    <Badge variant="secondary" className="bg-green-50 text-green-700">98.8%</Badge>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full">
                  <Network className="h-3 w-3 mr-1" />
                  Run Network Test
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}