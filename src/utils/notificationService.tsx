import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Bell, Mail, MessageSquare, Phone, AlertTriangle, 
  CheckCircle, Clock, Send, Archive, Trash2, Filter,
  BellRing, MailOpen, MessageCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

// Notification Types
export interface Notification {
  id: string;
  type: 'sms' | 'email' | 'push' | 'system';
  category: 'alert' | 'info' | 'warning' | 'success';
  title: string;
  message: string;
  recipient?: string;
  timestamp: Date;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
  metadata?: any;
}

// SMS/Email Templates
export const notificationTemplates = {
  sms: {
    visitorApproval: (visitorName: string, date: string, time: string) => 
      `Your visit request has been approved. Visitor: ${visitorName}, Date: ${date}, Time: ${time}. Please bring valid ID.`,
    
    inmateTransfer: (inmateName: string, fromBlock: string, toBlock: string) =>
      `Inmate Transfer Alert: ${inmateName} has been transferred from ${fromBlock} to ${toBlock}.`,
    
    emergencyAlert: (type: string, location: string) =>
      `EMERGENCY: ${type} reported at ${location}. All staff respond immediately.`,
    
    medicalAppointment: (inmateName: string, date: string, time: string) =>
      `Medical appointment scheduled for ${inmateName} on ${date} at ${time}.`,
    
    staffShiftReminder: (staffName: string, shift: string, time: string) =>
      `Shift Reminder: ${staffName}, your ${shift} shift starts at ${time}.`,
  },
  
  email: {
    visitorApprovalDetailed: (data: any) => ({
      subject: 'Visit Request Approved - Maharashtra Prison Department',
      body: `
        <h2>Visit Request Approved</h2>
        <p>Dear ${data.visitorName},</p>
        <p>Your visit request has been approved with the following details:</p>
        <ul>
          <li><strong>Inmate:</strong> ${data.inmateName} (ID: ${data.inmateId})</li>
          <li><strong>Date:</strong> ${data.date}</li>
          <li><strong>Time:</strong> ${data.time}</li>
          <li><strong>Duration:</strong> ${data.duration} minutes</li>
          <li><strong>Location:</strong> ${data.location}</li>
        </ul>
        <h3>Important Instructions:</h3>
        <ul>
          <li>Please arrive 30 minutes before your scheduled time</li>
          <li>Bring valid government-issued photo ID</li>
          <li>Follow all security protocols</li>
          <li>Prohibited items will not be allowed</li>
        </ul>
        <p>Thank you,<br/>Maharashtra Prison Department</p>
      `
    }),
    
    incidentReport: (data: any) => ({
      subject: `Incident Report - ${data.type} - ${data.severity} Priority`,
      body: `
        <h2>Incident Report</h2>
        <p><strong>Incident ID:</strong> ${data.id}</p>
        <p><strong>Type:</strong> ${data.type}</p>
        <p><strong>Severity:</strong> ${data.severity}</p>
        <p><strong>Location:</strong> ${data.location}</p>
        <p><strong>Date/Time:</strong> ${data.datetime}</p>
        <h3>Description:</h3>
        <p>${data.description}</p>
        <h3>Involved Parties:</h3>
        <ul>
          ${data.involvedParties.map((party: any) => 
            `<li>${party.name} - ${party.role}</li>`
          ).join('')}
        </ul>
        <h3>Actions Taken:</h3>
        <p>${data.actionsTaken}</p>
        <p><strong>Reported By:</strong> ${data.reportedBy}</p>
      `
    }),
    
    monthlyReport: (data: any) => ({
      subject: `Monthly Report - ${data.month} ${data.year}`,
      body: `
        <h2>Maharashtra Prison Department - Monthly Report</h2>
        <h3>Statistics for ${data.month} ${data.year}</h3>
        <table border="1" cellpadding="5">
          <tr>
            <td>Total Inmates</td>
            <td>${data.totalInmates}</td>
          </tr>
          <tr>
            <td>New Admissions</td>
            <td>${data.newAdmissions}</td>
          </tr>
          <tr>
            <td>Releases</td>
            <td>${data.releases}</td>
          </tr>
          <tr>
            <td>Incidents</td>
            <td>${data.incidents}</td>
          </tr>
          <tr>
            <td>Medical Cases</td>
            <td>${data.medicalCases}</td>
          </tr>
          <tr>
            <td>Visitor Count</td>
            <td>${data.visitorCount}</td>
          </tr>
        </table>
      `
    })
  }
};

// Notification Service Class
class NotificationServiceClass {
  private notifications: Notification[] = [];
  private subscribers: ((notifications: Notification[]) => void)[] = [];

  constructor() {
    // Load notifications from localStorage
    const stored = localStorage.getItem('notifications');
    if (stored) {
      this.notifications = JSON.parse(stored).map((n: any) => ({
        ...n,
        timestamp: new Date(n.timestamp)
      }));
    }
  }

  // Subscribe to notification updates
  subscribe(callback: (notifications: Notification[]) => void) {
    this.subscribers.push(callback);
    return () => {
      this.subscribers = this.subscribers.filter(cb => cb !== callback);
    };
  }

  // Notify all subscribers
  private notifySubscribers() {
    this.subscribers.forEach(callback => callback(this.notifications));
    localStorage.setItem('notifications', JSON.stringify(this.notifications));
  }

  // Send SMS notification (simulated)
  async sendSMS(phoneNumber: string, message: string, metadata?: any): Promise<boolean> {
    try {
      // Simulate SMS sending delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const notification: Notification = {
        id: `sms_${Date.now()}`,
        type: 'sms',
        category: 'info',
        title: 'SMS Sent',
        message: `SMS sent to ${phoneNumber}: ${message}`,
        recipient: phoneNumber,
        timestamp: new Date(),
        read: false,
        priority: 'medium',
        metadata
      };
      
      this.notifications.unshift(notification);
      this.notifySubscribers();
      
      toast.success(`SMS sent to ${phoneNumber}`);
      return true;
    } catch (error) {
      toast.error('Failed to send SMS');
      return false;
    }
  }

  // Send Email notification (simulated)
  async sendEmail(email: string, subject: string, body: string, metadata?: any): Promise<boolean> {
    try {
      // Simulate email sending delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const notification: Notification = {
        id: `email_${Date.now()}`,
        type: 'email',
        category: 'info',
        title: subject,
        message: `Email sent to ${email}`,
        recipient: email,
        timestamp: new Date(),
        read: false,
        priority: 'medium',
        metadata: { ...metadata, body }
      };
      
      this.notifications.unshift(notification);
      this.notifySubscribers();
      
      toast.success(`Email sent to ${email}`);
      return true;
    } catch (error) {
      toast.error('Failed to send email');
      return false;
    }
  }

  // Send Push notification
  sendPushNotification(title: string, message: string, category: Notification['category'] = 'info', priority: Notification['priority'] = 'medium') {
    const notification: Notification = {
      id: `push_${Date.now()}`,
      type: 'push',
      category,
      title,
      message,
      timestamp: new Date(),
      read: false,
      priority
    };
    
    this.notifications.unshift(notification);
    this.notifySubscribers();
    
    // Show browser notification if permission granted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/favicon.ico'
      });
    }
    
    toast.info(title);
  }

  // Send System notification
  sendSystemNotification(title: string, message: string, category: Notification['category'] = 'info') {
    const notification: Notification = {
      id: `system_${Date.now()}`,
      type: 'system',
      category,
      title,
      message,
      timestamp: new Date(),
      read: false,
      priority: 'low'
    };
    
    this.notifications.unshift(notification);
    this.notifySubscribers();
  }

  // Get all notifications
  getNotifications(): Notification[] {
    return this.notifications;
  }

  // Get unread count
  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  // Mark as read
  markAsRead(notificationId: string) {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
      this.notifySubscribers();
    }
  }

  // Mark all as read
  markAllAsRead() {
    this.notifications.forEach(n => n.read = true);
    this.notifySubscribers();
  }

  // Delete notification
  deleteNotification(notificationId: string) {
    this.notifications = this.notifications.filter(n => n.id !== notificationId);
    this.notifySubscribers();
  }

  // Clear all notifications
  clearAll() {
    this.notifications = [];
    this.notifySubscribers();
  }

  // Send bulk notifications
  async sendBulkSMS(recipients: string[], message: string): Promise<number> {
    let successCount = 0;
    for (const recipient of recipients) {
      const success = await this.sendSMS(recipient, message);
      if (success) successCount++;
    }
    return successCount;
  }

  async sendBulkEmail(recipients: string[], subject: string, body: string): Promise<number> {
    let successCount = 0;
    for (const recipient of recipients) {
      const success = await this.sendEmail(recipient, subject, body);
      if (success) successCount++;
    }
    return successCount;
  }
}

export const notificationService = new NotificationServiceClass();

// Notification Center Component
export const NotificationCenter: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'sms' | 'email' | 'push' | 'system'>('all');

  useEffect(() => {
    // Subscribe to notification updates
    const unsubscribe = notificationService.subscribe(setNotifications);
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    
    // Load initial notifications
    setNotifications(notificationService.getNotifications());
    
    return unsubscribe;
  }, []);

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !n.read;
    return n.type === filter;
  });

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'sms': return <MessageSquare className="h-4 w-4" />;
      case 'email': return <Mail className="h-4 w-4" />;
      case 'push': return <Bell className="h-4 w-4" />;
      case 'system': return <BellRing className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (category: Notification['category']) => {
    switch (category) {
      case 'alert': return 'destructive';
      case 'warning': return 'outline';
      case 'success': return 'default';
      default: return 'secondary';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Center
            {notificationService.getUnreadCount() > 0 && (
              <Badge variant="destructive">{notificationService.getUnreadCount()}</Badge>
            )}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => notificationService.markAllAsRead()}
            >
              <CheckCircle className="h-4 w-4 mr-1" />
              Mark All Read
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => notificationService.clearAll()}
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as any)}>
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="unread">Unread</TabsTrigger>
            <TabsTrigger value="sms">SMS</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="push">Push</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>
          
          <ScrollArea className="h-[400px] mt-4">
            <div className="space-y-2">
              {filteredNotifications.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No notifications
                </div>
              ) : (
                filteredNotifications.map(notification => (
                  <div
                    key={notification.id}
                    className={`p-3 rounded-lg border ${!notification.read ? 'bg-accent/50' : ''}`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">{getIcon(notification.type)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{notification.title}</p>
                            <Badge variant={getCategoryColor(notification.category)}>
                              {notification.category}
                            </Badge>
                            {notification.priority === 'high' && (
                              <Badge variant="destructive">High Priority</Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {notification.message}
                          </p>
                          {notification.recipient && (
                            <p className="text-xs text-muted-foreground mt-1">
                              To: {notification.recipient}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            {format(notification.timestamp, 'PPp')}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        {!notification.read && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => notificationService.markAsRead(notification.id)}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => notificationService.deleteNotification(notification.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
        </Tabs>
      </CardContent>
    </Card>
  );
};
