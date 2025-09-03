import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { 
  AlertTriangle, 
  Bell, 
  X, 
  Eye, 
  Phone, 
  MessageSquare, 
  Clock, 
  MapPin, 
  Users, 
  Shield,
  Volume2,
  VolumeX,
  Zap,
  Radio,
  Siren
} from 'lucide-react';
import { RTCNotificationService } from '../utils/webrtc';
import { cn } from './ui/utils';
import { toast } from 'sonner';

interface RealTimeAlert {
  id: string;
  type: 'violence' | 'medical' | 'security' | 'fire' | 'contraband' | 'escape' | 'maintenance';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  location: string;
  camera?: string;
  timestamp: string;
  acknowledged: boolean;
  assignedTo?: string;
  estimatedResponse?: string;
  evidence?: string[];
  relatedPersons?: string[];
}

interface BroadcastMessage {
  id: string;
  from: string;
  message: string;
  timestamp: string;
  priority: 'emergency' | 'urgent' | 'normal';
  channels: string[];
}

export function RealTimeAlerts() {
  const [alerts, setAlerts] = useState<RealTimeAlert[]>([]);
  const [broadcasts, setBroadcasts] = useState<BroadcastMessage[]>([]);
  const [showAllAlerts, setShowAllAlerts] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [notificationService] = useState(new RTCNotificationService());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Initialize real-time notification service
    initializeNotifications();
    
    // Add some mock alerts for demonstration
    addMockAlerts();

    return () => {
      notificationService.disconnect();
    };
  }, []);

  const initializeNotifications = () => {
    // WebSocket connection for real-time alerts
    notificationService.onConnected = () => {
      setIsConnected(true);
      toast.success('Connected to real-time alert system');
    };

    notificationService.onDisconnected = () => {
      setIsConnected(false);
      toast.error('Disconnected from alert system');
    };

    notificationService.onMessage = (data) => {
      handleIncomingAlert(data);
    };

    // Simulate WebSocket connection
    setTimeout(() => {
      notificationService.onConnected?.();
    }, 1000);
  };

  const addMockAlerts = () => {
    const mockAlerts: RealTimeAlert[] = [
      {
        id: 'ALT-001',
        type: 'violence',
        severity: 'critical',
        title: 'Physical Altercation Detected',
        description: 'AI system detected aggressive behavior between two inmates',
        location: 'Cell Block A - Recreation Area',
        camera: 'CAM-001',
        timestamp: new Date().toISOString(),
        acknowledged: false,
        relatedPersons: ['Inmate #A2847', 'Inmate #A2903'],
        estimatedResponse: '2 minutes'
      },
      {
        id: 'ALT-002',
        type: 'medical',
        severity: 'high',
        title: 'Medical Emergency',
        description: 'Inmate collapsed, medical assistance required immediately',
        location: 'Dining Hall',
        camera: 'CAM-003',
        timestamp: new Date(Date.now() - 300000).toISOString(),
        acknowledged: true,
        assignedTo: 'Medical Team Alpha',
        relatedPersons: ['Inmate #C3421'],
        estimatedResponse: 'In progress'
      },
      {
        id: 'ALT-003',
        type: 'security',
        severity: 'medium',
        title: 'Unauthorized Access Attempt',
        description: 'Motion detected in restricted area during lockdown',
        location: 'Maintenance Corridor',
        camera: 'CAM-007',
        timestamp: new Date(Date.now() - 900000).toISOString(),
        acknowledged: false,
        estimatedResponse: '5 minutes'
      }
    ];

    const mockBroadcasts: BroadcastMessage[] = [
      {
        id: 'BC-001',
        from: 'Control Room',
        message: 'All units respond to Cell Block A - Code Orange in effect',
        timestamp: new Date().toISOString(),
        priority: 'emergency',
        channels: ['Security', 'Medical', 'Administration']
      },
      {
        id: 'BC-002',
        from: 'Warden Office',
        message: 'Facility inspection scheduled for 15:00 - prepare all documentation',
        timestamp: new Date(Date.now() - 1800000).toISOString(),
        priority: 'normal',
        channels: ['All Staff']
      }
    ];

    setAlerts(mockAlerts);
    setBroadcasts(mockBroadcasts);
  };

  const handleIncomingAlert = (alertData: any) => {
    const newAlert: RealTimeAlert = {
      ...alertData,
      id: `ALT-${Date.now()}`,
      timestamp: new Date().toISOString(),
      acknowledged: false
    };

    setAlerts(prev => [newAlert, ...prev]);

    // Show toast notification
    const toastOptions = {
      duration: alertData.severity === 'critical' ? 10000 : 5000,
      action: {
        label: 'View',
        onClick: () => setShowAllAlerts(true)
      }
    };

    switch (newAlert.severity) {
      case 'critical':
        toast.error(`CRITICAL: ${newAlert.title}`, toastOptions);
        break;
      case 'high':
        toast.warning(`HIGH: ${newAlert.title}`, toastOptions);
        break;
      default:
        toast.info(newAlert.title, toastOptions);
    }

    // Play audio alert if enabled
    if (audioEnabled && newAlert.severity === 'critical') {
      playAlertSound();
    }
  };

  const playAlertSound = () => {
    // Create audio context and play alert tone
    try {
      const audioContext = new AudioContext();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.5);
    } catch (error) {
      console.error('Error playing alert sound:', error);
    }
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
    toast.success('Alert acknowledged');
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const getAlertIcon = (type: RealTimeAlert['type']) => {
    switch (type) {
      case 'violence':
        return <Shield className="w-4 h-4" />;
      case 'medical':
        return <Users className="w-4 h-4" />;
      case 'security':
        return <AlertTriangle className="w-4 h-4" />;
      case 'fire':
        return <Siren className="w-4 h-4" />;
      case 'escape':
        return <Radio className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getAlertColor = (severity: RealTimeAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-50 dark:bg-red-950';
      case 'high':
        return 'border-orange-500 bg-orange-50 dark:bg-orange-950';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'low':
        return 'border-blue-500 bg-blue-50 dark:bg-blue-950';
    }
  };

  const getBroadcastColor = (priority: BroadcastMessage['priority']) => {
    switch (priority) {
      case 'emergency':
        return 'border-red-500 bg-red-50 dark:bg-red-950';
      case 'urgent':
        return 'border-orange-500 bg-orange-50 dark:bg-orange-950';
      default:
        return 'border-gray-300 bg-gray-50 dark:bg-gray-950';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  const unacknowledgedAlerts = alerts.filter(alert => !alert.acknowledged);
  const criticalAlerts = alerts.filter(alert => alert.severity === 'critical');

  return (
    <div className="space-y-4">
      {/* Connection Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-2 h-2 rounded-full",
            isConnected ? "bg-green-500 animate-pulse" : "bg-red-500"
          )} />
          <span className="text-sm text-muted-foreground">
            {isConnected ? 'Connected to alert system' : 'Disconnected'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setAudioEnabled(!audioEnabled)}
          >
            {audioEnabled ? (
              <Volume2 className="w-4 h-4" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </Button>
          <Dialog open={showAllAlerts} onOpenChange={setShowAllAlerts}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">
                <Bell className="w-4 h-4 mr-1" />
                All Alerts ({alerts.length})
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>All Security Alerts</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                {alerts.map(alert => (
                  <AlertCard key={alert.id} alert={alert} onAcknowledge={acknowledgeAlert} onDismiss={dismissAlert} />
                ))}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Critical Alerts - Always Visible */}
      {criticalAlerts.length > 0 && (
        <Card className="border-red-500 bg-red-50 dark:bg-red-950">
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Siren className="w-5 h-5 text-red-600 animate-pulse" />
              <h3 className="font-medium text-red-600">CRITICAL ALERTS</h3>
              <Badge variant="destructive">{criticalAlerts.length}</Badge>
            </div>
            <div className="space-y-2">
              {criticalAlerts.slice(0, 2).map(alert => (
                <AlertCard key={alert.id} alert={alert} onAcknowledge={acknowledgeAlert} onDismiss={dismissAlert} compact />
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Recent Unacknowledged Alerts */}
      {unacknowledgedAlerts.length > 0 && (
        <Card>
          <div className="p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium">Unacknowledged Alerts</h3>
              <Badge variant="destructive">{unacknowledgedAlerts.length}</Badge>
            </div>
            <div className="space-y-2">
              {unacknowledgedAlerts.slice(0, 3).map(alert => (
                <AlertCard key={alert.id} alert={alert} onAcknowledge={acknowledgeAlert} onDismiss={dismissAlert} compact />
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Recent Broadcasts */}
      {broadcasts.length > 0 && (
        <Card>
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Radio className="w-4 h-4" />
              <h3 className="font-medium">Recent Broadcasts</h3>
            </div>
            <div className="space-y-2">
              {broadcasts.slice(0, 2).map(broadcast => (
                <div key={broadcast.id} className={cn("p-3 border rounded-lg", getBroadcastColor(broadcast.priority))}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium">{broadcast.from}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant={broadcast.priority === 'emergency' ? 'destructive' : 'outline'} className="text-xs">
                        {broadcast.priority.toUpperCase()}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{formatTime(broadcast.timestamp)}</span>
                    </div>
                  </div>
                  <p className="text-sm">{broadcast.message}</p>
                  <div className="flex items-center gap-1 mt-2">
                    {broadcast.channels.map(channel => (
                      <Badge key={channel} variant="outline" className="text-xs">
                        {channel}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

// Alert Card Component
interface AlertCardProps {
  alert: RealTimeAlert;
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
  compact?: boolean;
}

function AlertCard({ alert, onAcknowledge, onDismiss, compact = false }: AlertCardProps) {
  const getAlertIcon = (type: RealTimeAlert['type']) => {
    switch (type) {
      case 'violence':
        return <Shield className="w-4 h-4" />;
      case 'medical':
        return <Users className="w-4 h-4" />;
      case 'security':
        return <AlertTriangle className="w-4 h-4" />;
      case 'fire':
        return <Siren className="w-4 h-4" />;
      case 'escape':
        return <Radio className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getAlertColor = (severity: RealTimeAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-50 dark:bg-red-950';
      case 'high':
        return 'border-orange-500 bg-orange-50 dark:bg-orange-950';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'low':
        return 'border-blue-500 bg-blue-50 dark:bg-blue-950';
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  if (compact) {
    return (
      <div className={cn("p-3 border rounded-lg", getAlertColor(alert.severity))}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getAlertIcon(alert.type)}
            <div>
              <p className="text-sm font-medium">{alert.title}</p>
              <p className="text-xs text-muted-foreground">{alert.location}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {!alert.acknowledged && (
              <Button size="sm" variant="outline" onClick={() => onAcknowledge(alert.id)}>
                <Eye className="w-3 h-3" />
              </Button>
            )}
            <Button size="sm" variant="ghost" onClick={() => onDismiss(alert.id)}>
              <X className="w-3 h-3" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("p-4 border rounded-lg", getAlertColor(alert.severity))}>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          {getAlertIcon(alert.type)}
          <div>
            <h4 className="font-medium">{alert.title}</h4>
            <p className="text-sm text-muted-foreground">{alert.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Badge variant={alert.severity === 'critical' ? 'destructive' : 'outline'}>
            {alert.severity.toUpperCase()}
          </Badge>
          <Button size="sm" variant="ghost" onClick={() => onDismiss(alert.id)}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
        <div className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          <span>{alert.location}</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{formatTime(alert.timestamp)}</span>
        </div>
      </div>

      {alert.relatedPersons && alert.relatedPersons.length > 0 && (
        <div className="mb-3">
          <p className="text-sm font-medium mb-1">Related Persons:</p>
          <div className="flex gap-1">
            {alert.relatedPersons.map(person => (
              <Badge key={person} variant="outline" className="text-xs">
                {person}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {!alert.acknowledged && (
            <Button size="sm" onClick={() => onAcknowledge(alert.id)}>
              <Eye className="w-4 h-4 mr-1" />
              Acknowledge
            </Button>
          )}
          <Button size="sm" variant="outline">
            <Phone className="w-4 h-4 mr-1" />
            Call Response
          </Button>
          {alert.camera && (
            <Button size="sm" variant="outline">
              View Camera
            </Button>
          )}
        </div>
        {alert.estimatedResponse && (
          <span className="text-xs text-muted-foreground">
            ETA: {alert.estimatedResponse}
          </span>
        )}
      </div>
    </div>
  );
}