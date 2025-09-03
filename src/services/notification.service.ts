import apiService from './api.service';
import { useAppStore } from '@/store/useAppStore';

export enum NotificationType {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
  ALERT = 'alert'
}

export enum NotificationChannel {
  IN_APP = 'in_app',
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  WEBHOOK = 'webhook'
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
  CRITICAL = 'critical'
}

export interface Notification {
  id: string;
  type: NotificationType;
  channel: NotificationChannel;
  priority: NotificationPriority;
  title: string;
  message: string;
  data?: any;
  userId?: string;
  groupId?: string;
  icon?: string;
  image?: string;
  actions?: NotificationAction[];
  timestamp: Date;
  read: boolean;
  delivered: boolean;
  deliveredAt?: Date;
  readAt?: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

export interface NotificationAction {
  id: string;
  label: string;
  action: string;
  data?: any;
  style?: 'default' | 'primary' | 'danger';
}

export interface NotificationTemplate {
  id: string;
  name: string;
  channel: NotificationChannel;
  subject?: string;
  body: string;
  variables: string[];
  metadata?: Record<string, any>;
}

export interface NotificationPreferences {
  userId: string;
  channels: {
    [key in NotificationChannel]?: {
      enabled: boolean;
      types?: NotificationType[];
      priorities?: NotificationPriority[];
      quietHours?: {
        start: string; // HH:mm format
        end: string;
      };
    };
  };
  email?: string;
  phone?: string;
  deviceTokens?: string[];
}

export interface EmailConfig {
  to: string | string[];
  cc?: string | string[];
  bcc?: string | string[];
  subject: string;
  body: string;
  html?: string;
  attachments?: Array<{
    filename: string;
    content: string | Buffer;
    contentType?: string;
  }>;
  template?: string;
  templateData?: Record<string, any>;
}

export interface SMSConfig {
  to: string | string[];
  message: string;
  sender?: string;
}

export interface PushConfig {
  tokens: string[];
  title: string;
  body: string;
  data?: Record<string, any>;
  badge?: number;
  sound?: string;
  icon?: string;
  image?: string;
}

class NotificationService {
  private static instance: NotificationService;
  private notifications: Map<string, Notification> = new Map();
  private preferences: Map<string, NotificationPreferences> = new Map();
  private templates: Map<string, NotificationTemplate> = new Map();
  private eventSource: EventSource | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private listeners: Map<string, Set<(notification: Notification) => void>> = new Map();

  private constructor() {
    this.initializeRealTimeConnection();
    this.loadTemplates();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Real-time connection management
  private initializeRealTimeConnection(): void {
    if (typeof window === 'undefined') return;

    try {
      const token = localStorage.getItem('auth_token');
      if (!token) return;

      this.eventSource = new EventSource(
        `${import.meta.env.VITE_API_URL || ''}/api/notifications/stream?token=${token}`
      );

      this.eventSource.onopen = () => {
        console.log('Notification stream connected');
        this.reconnectAttempts = 0;
      };

      this.eventSource.onmessage = (event) => {
        try {
          const notification = JSON.parse(event.data) as Notification;
          this.handleIncomingNotification(notification);
        } catch (error) {
          console.error('Failed to parse notification:', error);
        }
      };

      this.eventSource.onerror = () => {
        console.error('Notification stream error');
        this.reconnect();
      };

      // Listen for specific event types
      this.eventSource.addEventListener('alert', (event) => {
        const notification = JSON.parse(event.data) as Notification;
        notification.type = NotificationType.ALERT;
        this.handleIncomingNotification(notification);
      });

    } catch (error) {
      console.error('Failed to initialize notification stream:', error);
    }
  }

  private reconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      setTimeout(() => {
        console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);
        this.initializeRealTimeConnection();
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
    }
  }

  private handleIncomingNotification(notification: Notification): void {
    // Store notification
    this.notifications.set(notification.id, notification);

    // Update app store
    const store = useAppStore.getState();
    store.addNotification({
      type: notification.type as any,
      title: notification.title,
      message: notification.message
    });

    // Show browser notification if permitted
    if (notification.priority === NotificationPriority.HIGH || 
        notification.priority === NotificationPriority.URGENT ||
        notification.priority === NotificationPriority.CRITICAL) {
      this.showBrowserNotification(notification);
    }

    // Notify listeners
    const channelListeners = this.listeners.get(notification.channel);
    if (channelListeners) {
      channelListeners.forEach(listener => listener(notification));
    }

    const allListeners = this.listeners.get('*');
    if (allListeners) {
      allListeners.forEach(listener => listener(notification));
    }
  }

  private async showBrowserNotification(notification: Notification): Promise<void> {
    if (!('Notification' in window)) return;

    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }

    if (Notification.permission === 'granted') {
      const browserNotif = new Notification(notification.title, {
        body: notification.message,
        icon: notification.icon || '/icon-192x192.png',
        badge: '/badge-72x72.png',
        tag: notification.id,
        data: notification.data,
        requireInteraction: notification.priority === NotificationPriority.CRITICAL
      });

      browserNotif.onclick = () => {
        window.focus();
        this.markAsRead(notification.id);
        
        if (notification.actions?.length) {
          this.executeAction(notification.actions[0]);
        }
      };
    }
  }

  // Template management
  private async loadTemplates(): Promise<void> {
    try {
      const response = await apiService.get<NotificationTemplate[]>('/api/notification-templates');
      response.data.forEach(template => {
        this.templates.set(template.id, template);
      });
    } catch (error) {
      console.error('Failed to load notification templates:', error);
    }
  }

  public async createTemplate(template: Omit<NotificationTemplate, 'id'>): Promise<NotificationTemplate> {
    const response = await apiService.post<NotificationTemplate>('/api/notification-templates', template);
    this.templates.set(response.data.id, response.data);
    return response.data;
  }

  public getTemplate(id: string): NotificationTemplate | undefined {
    return this.templates.get(id);
  }

  // Send notifications
  public async send(
    userId: string | string[],
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>
  ): Promise<void> {
    const userIds = Array.isArray(userId) ? userId : [userId];
    
    for (const uid of userIds) {
      const prefs = await this.getUserPreferences(uid);
      
      // Check if channel is enabled for user
      if (prefs?.channels[notification.channel]?.enabled === false) {
        continue;
      }

      // Check quiet hours
      if (this.isInQuietHours(prefs, notification.channel)) {
        // Queue for later delivery
        await this.queueNotification(uid, notification);
        continue;
      }

      // Send through appropriate channel
      switch (notification.channel) {
        case NotificationChannel.IN_APP:
          await this.sendInApp(uid, notification);
          break;
        case NotificationChannel.EMAIL:
          if (prefs?.email) {
            await this.sendEmail(prefs.email, notification);
          }
          break;
        case NotificationChannel.SMS:
          if (prefs?.phone) {
            await this.sendSMS(prefs.phone, notification);
          }
          break;
        case NotificationChannel.PUSH:
          if (prefs?.deviceTokens?.length) {
            await this.sendPush(prefs.deviceTokens, notification);
          }
          break;
      }
    }
  }

  private async sendInApp(
    userId: string,
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>
  ): Promise<void> {
    await apiService.post('/api/notifications', {
      ...notification,
      userId,
      channel: NotificationChannel.IN_APP
    });
  }

  public async sendEmail(
    to: string | string[],
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>,
    config?: Partial<EmailConfig>
  ): Promise<void> {
    const emailConfig: EmailConfig = {
      to,
      subject: notification.title,
      body: notification.message,
      ...config
    };

    await apiService.post('/api/notifications/email', emailConfig);
  }

  public async sendSMS(
    to: string | string[],
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>,
    config?: Partial<SMSConfig>
  ): Promise<void> {
    const smsConfig: SMSConfig = {
      to,
      message: `${notification.title}: ${notification.message}`,
      ...config
    };

    await apiService.post('/api/notifications/sms', smsConfig);
  }

  public async sendPush(
    tokens: string[],
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>,
    config?: Partial<PushConfig>
  ): Promise<void> {
    const pushConfig: PushConfig = {
      tokens,
      title: notification.title,
      body: notification.message,
      data: notification.data,
      ...config
    };

    await apiService.post('/api/notifications/push', pushConfig);
  }

  // Bulk notifications
  public async sendBulk(
    userIds: string[],
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>
  ): Promise<void> {
    await apiService.post('/api/notifications/bulk', {
      userIds,
      notification
    });
  }

  public async broadcast(
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>,
    filters?: {
      roles?: string[];
      departments?: string[];
      locations?: string[];
    }
  ): Promise<void> {
    await apiService.post('/api/notifications/broadcast', {
      notification,
      filters
    });
  }

  // Template-based notifications
  public async sendFromTemplate(
    templateId: string,
    userId: string | string[],
    data: Record<string, any>,
    channel?: NotificationChannel
  ): Promise<void> {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }

    // Replace variables in template
    let body = template.body;
    template.variables.forEach(variable => {
      const regex = new RegExp(`{{${variable}}}`, 'g');
      body = body.replace(regex, data[variable] || '');
    });

    const notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'> = {
      type: NotificationType.INFO,
      channel: channel || template.channel,
      priority: NotificationPriority.NORMAL,
      title: template.subject || template.name,
      message: body,
      data
    };

    await this.send(userId, notification);
  }

  // User preferences
  public async getUserPreferences(userId: string): Promise<NotificationPreferences | null> {
    let prefs = this.preferences.get(userId);
    
    if (!prefs) {
      try {
        const response = await apiService.get<NotificationPreferences>(
          `/api/users/${userId}/notification-preferences`
        );
        prefs = response.data;
        this.preferences.set(userId, prefs);
      } catch (error) {
        console.error('Failed to load user preferences:', error);
        return null;
      }
    }

    return prefs;
  }

  public async updateUserPreferences(
    userId: string,
    preferences: Partial<NotificationPreferences>
  ): Promise<void> {
    await apiService.patch(`/api/users/${userId}/notification-preferences`, preferences);
    
    const current = this.preferences.get(userId);
    if (current) {
      this.preferences.set(userId, { ...current, ...preferences });
    }
  }

  // Notification management
  public async markAsRead(notificationId: string): Promise<void> {
    const notification = this.notifications.get(notificationId);
    if (notification) {
      notification.read = true;
      notification.readAt = new Date();
    }

    await apiService.patch(`/api/notifications/${notificationId}`, {
      read: true,
      readAt: new Date()
    });
  }

  public async markAllAsRead(userId: string): Promise<void> {
    await apiService.post(`/api/notifications/mark-all-read`, { userId });
    
    this.notifications.forEach(notification => {
      if (notification.userId === userId) {
        notification.read = true;
        notification.readAt = new Date();
      }
    });
  }

  public async deleteNotification(notificationId: string): Promise<void> {
    this.notifications.delete(notificationId);
    await apiService.delete(`/api/notifications/${notificationId}`);
  }

  public async getNotifications(
    userId: string,
    filters?: {
      channel?: NotificationChannel;
      type?: NotificationType;
      read?: boolean;
      startDate?: Date;
      endDate?: Date;
      limit?: number;
    }
  ): Promise<Notification[]> {
    const response = await apiService.get<Notification[]>(`/api/notifications`, {
      params: { userId, ...filters }
    });
    
    response.data.forEach(notification => {
      this.notifications.set(notification.id, notification);
    });

    return response.data;
  }

  // Action handling
  private executeAction(action: NotificationAction): void {
    // Emit custom event for action handling
    const event = new CustomEvent('notification-action', {
      detail: action
    });
    window.dispatchEvent(event);
  }

  // Helper methods
  private isInQuietHours(
    preferences: NotificationPreferences | null,
    channel: NotificationChannel
  ): boolean {
    if (!preferences?.channels[channel]?.quietHours) return false;

    const { start, end } = preferences.channels[channel]!.quietHours!;
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    if (start <= end) {
      return currentTime >= start && currentTime <= end;
    } else {
      // Quiet hours span midnight
      return currentTime >= start || currentTime <= end;
    }
  }

  private async queueNotification(
    userId: string,
    notification: Omit<Notification, 'id' | 'timestamp' | 'delivered' | 'read'>
  ): Promise<void> {
    await apiService.post('/api/notifications/queue', {
      userId,
      notification,
      deliverAt: this.getNextDeliveryTime(userId, notification.channel)
    });
  }

  private getNextDeliveryTime(userId: string, channel: NotificationChannel): Date {
    const prefs = this.preferences.get(userId);
    if (!prefs?.channels[channel]?.quietHours) {
      return new Date();
    }

    const { end } = prefs.channels[channel]!.quietHours!;
    const [hours, minutes] = end.split(':').map(Number);
    
    const deliveryTime = new Date();
    deliveryTime.setHours(hours, minutes, 0, 0);
    
    // If delivery time is in the past, set it for tomorrow
    if (deliveryTime <= new Date()) {
      deliveryTime.setDate(deliveryTime.getDate() + 1);
    }

    return deliveryTime;
  }

  // Event listeners
  public subscribe(
    channel: NotificationChannel | '*',
    callback: (notification: Notification) => void
  ): () => void {
    if (!this.listeners.has(channel)) {
      this.listeners.set(channel, new Set());
    }
    
    this.listeners.get(channel)!.add(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners.get(channel)?.delete(callback);
    };
  }

  // Cleanup
  public destroy(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    
    this.notifications.clear();
    this.preferences.clear();
    this.templates.clear();
    this.listeners.clear();
  }
}

export default NotificationService.getInstance();
