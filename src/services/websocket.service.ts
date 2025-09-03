/**
 * WebSocket Service
 * Real-time communication service for live updates and notifications
 */

import { io, Socket } from 'socket.io-client';
import { SystemConfig } from '@/config/system.config';
import { Alert, Incident, Camera, SystemHealth } from '@/types';

interface WebSocketEvents {
  // Connection events
  connect: () => void;
  disconnect: () => void;
  error: (error: Error) => void;
  reconnect: (attemptNumber: number) => void;

  // Alert events
  'alert:new': (alert: Alert) => void;
  'alert:updated': (alert: Alert) => void;
  'alert:resolved': (alert: Alert) => void;

  // Incident events
  'incident:created': (incident: Incident) => void;
  'incident:updated': (incident: Incident) => void;
  'incident:escalated': (incident: Incident) => void;

  // Camera events
  'camera:status': (camera: Camera) => void;
  'camera:motion': (data: { cameraId: string; timestamp: Date }) => void;
  'camera:alert': (data: { cameraId: string; type: string; message: string }) => void;

  // System events
  'system:health': (health: SystemHealth) => void;
  'system:notification': (notification: any) => void;
  'system:broadcast': (message: { content: string; priority: string }) => void;

  // Emergency events
  'emergency:activated': (protocol: string) => void;
  'emergency:lockdown': (zones: string[]) => void;
  'emergency:evacuation': (zones: string[]) => void;

  // Real-time tracking
  'tracking:location': (data: { personId: string; location: string; timestamp: Date }) => void;
  'tracking:movement': (data: { personId: string; from: string; to: string }) => void;

  // Communication events
  'message:received': (message: any) => void;
  'call:incoming': (call: { from: string; type: 'video' | 'audio' }) => void;
  'call:ended': (callId: string) => void;

  // Biometric events
  'biometric:verified': (data: { personId: string; type: string; success: boolean }) => void;
  'biometric:failed': (data: { personId: string; type: string; reason: string }) => void;

  // Analytics events
  'analytics:update': (data: any) => void;
  'prediction:alert': (prediction: { type: string; probability: number; data: any }) => void;
}

class WebSocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private isConnected = false;
  private messageQueue: any[] = [];
  private subscriptions: Set<string> = new Set();

  constructor() {
    this.initialize();
  }

  /**
   * Initialize WebSocket connection
   */
  private initialize(): void {
    const token = localStorage.getItem('auth_token');
    
    this.socket = io(SystemConfig.app.wsUrl, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: this.maxReconnectAttempts,
      reconnectionDelay: this.reconnectDelay,
      reconnectionDelayMax: 10000,
      timeout: 20000,
    });

    this.setupEventHandlers();
    this.startHeartbeat();
  }

  /**
   * Setup WebSocket event handlers
   */
  private setupEventHandlers(): void {
    if (!this.socket) return;

    // Connection events
    this.socket.on('connect', () => {
      console.log('WebSocket connected');
      this.isConnected = true;
      this.reconnectAttempts = 0;
      this.processMessageQueue();
      this.resubscribeToChannels();
      this.emit('connect', null);
    });

    this.socket.on('disconnect', (reason) => {
      console.log('WebSocket disconnected:', reason);
      this.isConnected = false;
      this.emit('disconnect', reason);
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, attempt to reconnect
        this.reconnect();
      }
    });

    this.socket.on('error', (error) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('WebSocket reconnected after', attemptNumber, 'attempts');
      this.emit('reconnect', attemptNumber);
    });

    // Setup all event listeners
    this.setupAlertEvents();
    this.setupIncidentEvents();
    this.setupCameraEvents();
    this.setupSystemEvents();
    this.setupEmergencyEvents();
    this.setupTrackingEvents();
    this.setupCommunicationEvents();
    this.setupBiometricEvents();
    this.setupAnalyticsEvents();
  }

  /**
   * Setup alert-related events
   */
  private setupAlertEvents(): void {
    if (!this.socket) return;

    this.socket.on('alert:new', (alert: Alert) => {
      this.emit('alert:new', alert);
      this.showNotification('New Alert', alert.title, 'warning');
    });

    this.socket.on('alert:updated', (alert: Alert) => {
      this.emit('alert:updated', alert);
    });

    this.socket.on('alert:resolved', (alert: Alert) => {
      this.emit('alert:resolved', alert);
    });
  }

  /**
   * Setup incident-related events
   */
  private setupIncidentEvents(): void {
    if (!this.socket) return;

    this.socket.on('incident:created', (incident: Incident) => {
      this.emit('incident:created', incident);
      this.showNotification('New Incident', incident.description, 'error');
    });

    this.socket.on('incident:updated', (incident: Incident) => {
      this.emit('incident:updated', incident);
    });

    this.socket.on('incident:escalated', (incident: Incident) => {
      this.emit('incident:escalated', incident);
      this.showNotification('Incident Escalated', incident.description, 'error');
    });
  }

  /**
   * Setup camera-related events
   */
  private setupCameraEvents(): void {
    if (!this.socket) return;

    this.socket.on('camera:status', (camera: Camera) => {
      this.emit('camera:status', camera);
    });

    this.socket.on('camera:motion', (data) => {
      this.emit('camera:motion', data);
    });

    this.socket.on('camera:alert', (data) => {
      this.emit('camera:alert', data);
      this.showNotification('Camera Alert', data.message, 'warning');
    });
  }

  /**
   * Setup system-related events
   */
  private setupSystemEvents(): void {
    if (!this.socket) return;

    this.socket.on('system:health', (health: SystemHealth) => {
      this.emit('system:health', health);
      
      if (health.status === 'critical') {
        this.showNotification('System Critical', 'System health is critical', 'error');
      }
    });

    this.socket.on('system:notification', (notification) => {
      this.emit('system:notification', notification);
      this.showNotification(notification.title, notification.message, notification.type);
    });

    this.socket.on('system:broadcast', (message) => {
      this.emit('system:broadcast', message);
      this.showNotification('System Broadcast', message.content, 'info');
    });
  }

  /**
   * Setup emergency-related events
   */
  private setupEmergencyEvents(): void {
    if (!this.socket) return;

    this.socket.on('emergency:activated', (protocol) => {
      this.emit('emergency:activated', protocol);
      this.showNotification('EMERGENCY', `${protocol} protocol activated`, 'error');
      this.playAlarmSound();
    });

    this.socket.on('emergency:lockdown', (zones) => {
      this.emit('emergency:lockdown', zones);
      this.showNotification('LOCKDOWN', `Zones locked: ${zones.join(', ')}`, 'error');
      this.playAlarmSound();
    });

    this.socket.on('emergency:evacuation', (zones) => {
      this.emit('emergency:evacuation', zones);
      this.showNotification('EVACUATION', `Evacuate zones: ${zones.join(', ')}`, 'error');
      this.playAlarmSound();
    });
  }

  /**
   * Setup tracking-related events
   */
  private setupTrackingEvents(): void {
    if (!this.socket) return;

    this.socket.on('tracking:location', (data) => {
      this.emit('tracking:location', data);
    });

    this.socket.on('tracking:movement', (data) => {
      this.emit('tracking:movement', data);
    });
  }

  /**
   * Setup communication-related events
   */
  private setupCommunicationEvents(): void {
    if (!this.socket) return;

    this.socket.on('message:received', (message) => {
      this.emit('message:received', message);
      this.showNotification('New Message', message.content, 'info');
    });

    this.socket.on('call:incoming', (call) => {
      this.emit('call:incoming', call);
      this.showNotification('Incoming Call', `${call.type} call from ${call.from}`, 'info');
      this.playRingtone();
    });

    this.socket.on('call:ended', (callId) => {
      this.emit('call:ended', callId);
    });
  }

  /**
   * Setup biometric-related events
   */
  private setupBiometricEvents(): void {
    if (!this.socket) return;

    this.socket.on('biometric:verified', (data) => {
      this.emit('biometric:verified', data);
    });

    this.socket.on('biometric:failed', (data) => {
      this.emit('biometric:failed', data);
      this.showNotification('Biometric Failed', data.reason, 'warning');
    });
  }

  /**
   * Setup analytics-related events
   */
  private setupAnalyticsEvents(): void {
    if (!this.socket) return;

    this.socket.on('analytics:update', (data) => {
      this.emit('analytics:update', data);
    });

    this.socket.on('prediction:alert', (prediction) => {
      this.emit('prediction:alert', prediction);
      
      if (prediction.probability > 0.8) {
        this.showNotification(
          'High Risk Alert',
          `${prediction.type} predicted with ${(prediction.probability * 100).toFixed(0)}% probability`,
          'warning'
        );
      }
    });
  }

  /**
   * Start heartbeat to keep connection alive
   */
  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.socket && this.isConnected) {
        this.socket.emit('heartbeat', { timestamp: Date.now() });
      }
    }, 30000); // Every 30 seconds
  }

  /**
   * Stop heartbeat
   */
  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  /**
   * Process queued messages
   */
  private processMessageQueue(): void {
    while (this.messageQueue.length > 0 && this.isConnected) {
      const message = this.messageQueue.shift();
      if (message && this.socket) {
        this.socket.emit(message.event, message.data);
      }
    }
  }

  /**
   * Resubscribe to channels after reconnection
   */
  private resubscribeToChannels(): void {
    this.subscriptions.forEach(channel => {
      this.subscribe(channel);
    });
  }

  /**
   * Show browser notification
   */
  private showNotification(title: string, message: string, type: 'info' | 'warning' | 'error'): void {
    // Check if notifications are supported and permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      const notification = new Notification(title, {
        body: message,
        icon: `/icons/${type}.png`,
        tag: `notification-${Date.now()}`,
        requireInteraction: type === 'error',
      });

      notification.onclick = () => {
        window.focus();
        notification.close();
      };

      // Auto-close non-critical notifications
      if (type !== 'error') {
        setTimeout(() => notification.close(), 5000);
      }
    }

    // Also dispatch a custom event for in-app notifications
    window.dispatchEvent(new CustomEvent('app:notification', {
      detail: { title, message, type, timestamp: Date.now() }
    }));
  }

  /**
   * Play alarm sound for emergencies
   */
  private playAlarmSound(): void {
    const audio = new Audio('/sounds/alarm.mp3');
    audio.volume = 0.7;
    audio.play().catch(e => console.error('Failed to play alarm:', e));
  }

  /**
   * Play ringtone for incoming calls
   */
  private playRingtone(): void {
    const audio = new Audio('/sounds/ringtone.mp3');
    audio.volume = 0.5;
    audio.play().catch(e => console.error('Failed to play ringtone:', e));
  }

  /**
   * Subscribe to a specific channel
   */
  public subscribe(channel: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('subscribe', { channel });
      this.subscriptions.add(channel);
    }
  }

  /**
   * Unsubscribe from a specific channel
   */
  public unsubscribe(channel: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('unsubscribe', { channel });
      this.subscriptions.delete(channel);
    }
  }

  /**
   * Send a message through WebSocket
   */
  public send(event: string, data: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    } else {
      // Queue message for later
      this.messageQueue.push({ event, data });
    }
  }

  /**
   * Listen to WebSocket events
   */
  public on<K extends keyof WebSocketEvents>(
    event: K,
    callback: WebSocketEvents[K]
  ): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)?.add(callback as Function);
  }

  /**
   * Remove event listener
   */
  public off<K extends keyof WebSocketEvents>(
    event: K,
    callback: WebSocketEvents[K]
  ): void {
    this.listeners.get(event)?.delete(callback as Function);
  }

  /**
   * Emit event to all listeners
   */
  private emit(event: string, data: any): void {
    this.listeners.get(event)?.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in WebSocket event listener for ${event}:`, error);
      }
    });
  }

  /**
   * Reconnect to WebSocket server
   */
  public reconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1), 10000);
      
      setTimeout(() => {
        console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
        this.socket?.connect();
      }, delay);
    } else {
      console.error('Max reconnection attempts reached');
      this.showNotification('Connection Lost', 'Unable to connect to server', 'error');
    }
  }

  /**
   * Disconnect from WebSocket server
   */
  public disconnect(): void {
    this.stopHeartbeat();
    this.socket?.disconnect();
    this.socket = null;
    this.isConnected = false;
    this.listeners.clear();
    this.subscriptions.clear();
    this.messageQueue = [];
  }

  /**
   * Get connection status
   */
  public getConnectionStatus(): boolean {
    return this.isConnected;
  }

  /**
   * Get socket instance
   */
  public getSocket(): Socket | null {
    return this.socket;
  }

  /**
   * Request notification permission
   */
  public async requestNotificationPermission(): Promise<boolean> {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }

  /**
   * Join a room for targeted messaging
   */
  public joinRoom(room: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('join:room', { room });
    }
  }

  /**
   * Leave a room
   */
  public leaveRoom(room: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave:room', { room });
    }
  }

  /**
   * Send a broadcast message
   */
  public broadcast(message: string, priority: 'low' | 'medium' | 'high' | 'critical'): void {
    this.send('broadcast:message', { message, priority, timestamp: Date.now() });
  }

  /**
   * Send emergency alert
   */
  public sendEmergencyAlert(type: string, zones: string[], message: string): void {
    this.send('emergency:alert', {
      type,
      zones,
      message,
      timestamp: Date.now(),
      sender: localStorage.getItem('user_id')
    });
  }

  /**
   * Update location tracking
   */
  public updateLocation(personId: string, location: string): void {
    this.send('tracking:update', {
      personId,
      location,
      timestamp: Date.now()
    });
  }

  /**
   * Send biometric verification request
   */
  public verifyBiometric(personId: string, biometricData: any): void {
    this.send('biometric:verify', {
      personId,
      biometricData,
      timestamp: Date.now()
    });
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

// Request notification permission on initialization
if (typeof window !== 'undefined') {
  webSocketService.requestNotificationPermission();
}

export default webSocketService;
export { WebSocketService, WebSocketEvents };
