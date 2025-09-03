/**
 * Advanced Notification System Component
 * Real-time notification management with priority handling
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  Bell, X, Check, AlertTriangle, Info, CheckCircle, 
  XCircle, Clock, Volume2, VolumeX, Settings, Filter,
  Download, Trash2, Eye, EyeOff, ChevronDown, ChevronUp,
  Shield, Siren, Heart, Camera, Users, AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ScrollArea } from './ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Switch } from './ui/switch';
import { Label } from './ui/label';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from './ui/dropdown-menu';
import { useWebSocket, useAlertSubscription, useEmergencySubscription } from '@/hooks/useWebSocket';
import { useAppStore, useAlertStore, useEmergencyStore } from '@/store';
import { formatDate, getRelativeTime } from '@/utils/helpers';
import { cn } from './ui/utils';

interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'emergency';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  source?: string;
  actions?: NotificationAction[];
  metadata?: Record<string, any>;
}

interface NotificationAction {
  label: string;
  action: () => void;
  variant?: 'default' | 'destructive' | 'outline' | 'secondary';
}

const NotificationSystem: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'emergency'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [desktopNotifications, setDesktopNotifications] = useState(true);
  const [groupByType, setGroupByType] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  
  const notificationSound = useRef<HTMLAudioElement | null>(null);
  const emergencySound = useRef<HTMLAudioElement | null>(null);
  
  const { isConnected, subscribe } = useWebSocket();
  const { notificationsEnabled, setNotificationsEnabled } = useAppStore();
  const { criticalAlerts, highPriorityAlerts } = useAlertStore();
  const { isEmergencyMode } = useEmergencyStore();

  // Initialize audio elements
  useEffect(() => {
    notificationSound.current = new Audio('/sounds/notification.mp3');
    emergencySound.current = new Audio('/sounds/emergency.mp3');
    
    notificationSound.current.volume = 0.5;
    emergencySound.current.volume = 0.8;
  }, []);

  // Subscribe to real-time alerts
  useAlertSubscription(
    (alert) => addNotification({
      id: alert.id,
      type: alert.priority === 'critical' ? 'error' : 'warning',
      title: 'New Alert',
      message: alert.title,
      timestamp: new Date(alert.timestamp),
      read: false,
      priority: alert.priority,
      source: alert.source,
      actions: [
        {
          label: 'View Details',
          action: () => console.log('View alert:', alert.id)
        },
        {
          label: 'Acknowledge',
          action: () => acknowledgeNotification(alert.id)
        }
      ]
    }),
    undefined,
    undefined
  );

  // Subscribe to emergency events
  useEmergencySubscription(
    (protocol) => addNotification({
      id: `emergency-${Date.now()}`,
      type: 'emergency',
      title: 'EMERGENCY PROTOCOL ACTIVATED',
      message: `${protocol} protocol has been activated. Follow emergency procedures immediately.`,
      timestamp: new Date(),
      read: false,
      priority: 'critical',
      source: 'Emergency System',
      actions: [
        {
          label: 'View Protocol',
          action: () => console.log('View protocol:', protocol),
          variant: 'destructive'
        }
      ]
    }),
    (zones) => addNotification({
      id: `lockdown-${Date.now()}`,
      type: 'emergency',
      title: 'LOCKDOWN INITIATED',
      message: `Zones ${zones.join(', ')} are now in lockdown. All personnel follow lockdown procedures.`,
      timestamp: new Date(),
      read: false,
      priority: 'critical',
      source: 'Security System'
    }),
    (zones) => addNotification({
      id: `evacuation-${Date.now()}`,
      type: 'emergency',
      title: 'EVACUATION ORDER',
      message: `Evacuate zones ${zones.join(', ')} immediately. Follow evacuation routes.`,
      timestamp: new Date(),
      read: false,
      priority: 'critical',
      source: 'Emergency System'
    })
  );

  // Listen for app notifications
  useEffect(() => {
    const handleAppNotification = (event: CustomEvent) => {
      const { title, message, type } = event.detail;
      addNotification({
        id: `app-${Date.now()}`,
        type: type || 'info',
        title,
        message,
        timestamp: new Date(),
        read: false,
        priority: type === 'error' ? 'high' : 'medium',
        source: 'System'
      });
    };

    window.addEventListener('app:notification', handleAppNotification as EventListener);
    return () => {
      window.removeEventListener('app:notification', handleAppNotification as EventListener);
    };
  }, []);

  // Add notification
  const addNotification = useCallback((notification: Notification) => {
    setNotifications(prev => [notification, ...prev.slice(0, 99)]);
    
    // Play sound
    if (soundEnabled && notificationsEnabled) {
      if (notification.type === 'emergency') {
        emergencySound.current?.play().catch(console.error);
      } else {
        notificationSound.current?.play().catch(console.error);
      }
    }
    
    // Show desktop notification
    if (desktopNotifications && notificationsEnabled && 'Notification' in window) {
      if (Notification.permission === 'granted') {
        const desktopNotif = new Notification(notification.title, {
          body: notification.message,
          icon: `/icons/${notification.type}.png`,
          tag: notification.id,
          requireInteraction: notification.priority === 'critical'
        });
        
        desktopNotif.onclick = () => {
          window.focus();
          setIsOpen(true);
          desktopNotif.close();
        };
      }
    }
  }, [soundEnabled, desktopNotifications, notificationsEnabled]);

  // Mark as read
  const markAsRead = useCallback((id: string) => {
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }, []);

  // Acknowledge notification
  const acknowledgeNotification = useCallback((id: string) => {
    markAsRead(id);
    // Additional acknowledge logic here
  }, [markAsRead]);

  // Delete notification
  const deleteNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Clear all notifications
  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Filter notifications
  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'emergency') return n.type === 'emergency' || n.priority === 'critical';
    return true;
  });

  // Group notifications by type
  const groupedNotifications = groupByType
    ? filteredNotifications.reduce((acc, notif) => {
        const key = notif.type;
        if (!acc[key]) acc[key] = [];
        acc[key].push(notif);
        return acc;
      }, {} as Record<string, Notification[]>)
    : { all: filteredNotifications };

  // Toggle group expansion
  const toggleGroup = (group: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(group)) {
        next.delete(group);
      } else {
        next.add(group);
      }
      return next;
    });
  };

  // Get icon for notification type
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'emergency': return <Siren className="h-5 w-5 text-red-500" />;
      case 'error': return <XCircle className="h-5 w-5 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'success': return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'info': return <Info className="h-5 w-5 text-blue-500" />;
      default: return <Bell className="h-5 w-5" />;
    }
  };

  // Get badge variant for priority
  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const emergencyCount = notifications.filter(n => n.type === 'emergency' || n.priority === 'critical').length;

  return (
    <>
      {/* Notification Bell Button */}
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "relative",
            isEmergencyMode && "animate-pulse"
          )}
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
          {emergencyCount > 0 && (
            <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full bg-red-500 animate-ping" />
          )}
        </Button>
      </div>

      {/* Notification Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/20 z-40"
              onClick={() => setIsOpen(false)}
            />

            {/* Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-96 bg-background border-l shadow-xl z-50"
            >
              <Card className="h-full rounded-none border-0">
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="h-5 w-5" />
                      <CardTitle>Notifications</CardTitle>
                      {unreadCount > 0 && (
                        <Badge variant="destructive">{unreadCount} New</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <div className="p-2 space-y-2">
                            <div className="flex items-center justify-between">
                              <Label htmlFor="sound">Sound</Label>
                              <Switch
                                id="sound"
                                checked={soundEnabled}
                                onCheckedChange={setSoundEnabled}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor="desktop">Desktop</Label>
                              <Switch
                                id="desktop"
                                checked={desktopNotifications}
                                onCheckedChange={setDesktopNotifications}
                              />
                            </div>
                            <div className="flex items-center justify-between">
                              <Label htmlFor="group">Group by Type</Label>
                              <Switch
                                id="group"
                                checked={groupByType}
                                onCheckedChange={setGroupByType}
                              />
                            </div>
                          </div>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={markAllAsRead}>
                            <Check className="h-4 w-4 mr-2" />
                            Mark All Read
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={clearAll}>
                            <Trash2 className="h-4 w-4 mr-2" />
                            Clear All
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setIsOpen(false)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-0 h-[calc(100%-5rem)]">
                  <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
                    <TabsList className="w-full rounded-none">
                      <TabsTrigger value="all" className="flex-1">
                        All ({notifications.length})
                      </TabsTrigger>
                      <TabsTrigger value="unread" className="flex-1">
                        Unread ({unreadCount})
                      </TabsTrigger>
                      <TabsTrigger value="emergency" className="flex-1">
                        Emergency ({emergencyCount})
                      </TabsTrigger>
                    </TabsList>

                    <ScrollArea className="h-[calc(100%-3rem)]">
                      <div className="p-4 space-y-2">
                        {Object.entries(groupedNotifications).map(([group, items]) => (
                          <div key={group}>
                            {groupByType && group !== 'all' && (
                              <button
                                onClick={() => toggleGroup(group)}
                                className="w-full flex items-center justify-between p-2 hover:bg-accent rounded-lg mb-2"
                              >
                                <div className="flex items-center gap-2">
                                  {getNotificationIcon(group)}
                                  <span className="font-medium capitalize">{group}</span>
                                  <Badge variant="secondary">{items.length}</Badge>
                                </div>
                                {expandedGroups.has(group) ? (
                                  <ChevronUp className="h-4 w-4" />
                                ) : (
                                  <ChevronDown className="h-4 w-4" />
                                )}
                              </button>
                            )}

                            {(!groupByType || group === 'all' || expandedGroups.has(group)) && (
                              <AnimatePresence>
                                {items.length === 0 ? (
                                  <div className="text-center py-8 text-muted-foreground">
                                    No notifications
                                  </div>
                                ) : (
                                  items.map((notification) => (
                                    <motion.div
                                      key={notification.id}
                                      initial={{ opacity: 0, y: 20 }}
                                      animate={{ opacity: 1, y: 0 }}
                                      exit={{ opacity: 0, x: 100 }}
                                      className={cn(
                                        "p-3 rounded-lg border mb-2 transition-colors",
                                        !notification.read && "bg-accent/50",
                                        notification.type === 'emergency' && "border-red-500"
                                      )}
                                    >
                                      <div className="flex items-start gap-3">
                                        {getNotificationIcon(notification.type)}
                                        <div className="flex-1 space-y-1">
                                          <div className="flex items-start justify-between">
                                            <div>
                                              <p className="font-medium">{notification.title}</p>
                                              <p className="text-sm text-muted-foreground">
                                                {notification.message}
                                              </p>
                                            </div>
                                            <DropdownMenu>
                                              <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                                  <X className="h-3 w-3" />
                                                </Button>
                                              </DropdownMenuTrigger>
                                              <DropdownMenuContent align="end">
                                                {!notification.read && (
                                                  <DropdownMenuItem onClick={() => markAsRead(notification.id)}>
                                                    <Eye className="h-4 w-4 mr-2" />
                                                    Mark as Read
                                                  </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem onClick={() => deleteNotification(notification.id)}>
                                                  <Trash2 className="h-4 w-4 mr-2" />
                                                  Delete
                                                </DropdownMenuItem>
                                              </DropdownMenuContent>
                                            </DropdownMenu>
                                          </div>
                                          
                                          <div className="flex items-center gap-2 text-xs">
                                            <Badge variant={getPriorityVariant(notification.priority)}>
                                              {notification.priority}
                                            </Badge>
                                            {notification.source && (
                                              <span className="text-muted-foreground">
                                                from {notification.source}
                                              </span>
                                            )}
                                            <span className="text-muted-foreground">
                                              {getRelativeTime(notification.timestamp)}
                                            </span>
                                          </div>

                                          {notification.actions && notification.actions.length > 0 && (
                                            <div className="flex gap-2 mt-2">
                                              {notification.actions.map((action, idx) => (
                                                <Button
                                                  key={idx}
                                                  size="sm"
                                                  variant={action.variant || 'outline'}
                                                  onClick={() => {
                                                    action.action();
                                                    markAsRead(notification.id);
                                                  }}
                                                >
                                                  {action.label}
                                                </Button>
                                              ))}
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    </motion.div>
                                  ))
                                )}
                              </AnimatePresence>
                            )}
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </Tabs>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Emergency Mode Banner */}
      {isEmergencyMode && (
        <motion.div
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="fixed top-0 left-0 right-0 bg-red-500 text-white p-2 text-center z-50"
        >
          <div className="flex items-center justify-center gap-2">
            <Siren className="h-5 w-5 animate-pulse" />
            <span className="font-bold">EMERGENCY MODE ACTIVE</span>
            <Siren className="h-5 w-5 animate-pulse" />
          </div>
        </motion.div>
      )}
    </>
  );
};

export default NotificationSystem;
export { NotificationSystem };
