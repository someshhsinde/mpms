/**
 * WebSocket Hook
 * React hook for WebSocket integration in components
 */

import { useEffect, useRef, useCallback, useState } from 'react';
import webSocketService, { WebSocketEvents } from '@/services/websocket.service';
import { useAuth } from '@/contexts/AuthContext';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  channels?: string[];
  rooms?: string[];
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: Error) => void;
}

interface WebSocketState {
  isConnected: boolean;
  lastMessage: any;
  messageHistory: any[];
  error: Error | null;
}

export function useWebSocket(options: UseWebSocketOptions = {}) {
  const { 
    autoConnect = true, 
    channels = [], 
    rooms = [],
    onConnect,
    onDisconnect,
    onError
  } = options;

  const { user } = useAuth();
  const [state, setState] = useState<WebSocketState>({
    isConnected: webSocketService.getConnectionStatus(),
    lastMessage: null,
    messageHistory: [],
    error: null,
  });

  const messageHistoryRef = useRef<any[]>([]);
  const maxHistorySize = 100;

  // Connection management
  useEffect(() => {
    if (autoConnect && user) {
      // Set up connection handlers
      const handleConnect = () => {
        setState(prev => ({ ...prev, isConnected: true, error: null }));
        onConnect?.();
      };

      const handleDisconnect = () => {
        setState(prev => ({ ...prev, isConnected: false }));
        onDisconnect?.();
      };

      const handleError = (error: Error) => {
        setState(prev => ({ ...prev, error }));
        onError?.(error);
      };

      webSocketService.on('connect', handleConnect);
      webSocketService.on('disconnect', handleDisconnect);
      webSocketService.on('error', handleError);

      // Join channels and rooms
      channels.forEach(channel => webSocketService.subscribe(channel));
      rooms.forEach(room => webSocketService.joinRoom(room));

      return () => {
        webSocketService.off('connect', handleConnect);
        webSocketService.off('disconnect', handleDisconnect);
        webSocketService.off('error', handleError);

        // Leave channels and rooms
        channels.forEach(channel => webSocketService.unsubscribe(channel));
        rooms.forEach(room => webSocketService.leaveRoom(room));
      };
    }
  }, [autoConnect, user, channels, rooms, onConnect, onDisconnect, onError]);

  // Add message to history
  const addToHistory = useCallback((message: any) => {
    messageHistoryRef.current = [
      message,
      ...messageHistoryRef.current.slice(0, maxHistorySize - 1)
    ];
    setState(prev => ({
      ...prev,
      lastMessage: message,
      messageHistory: messageHistoryRef.current
    }));
  }, []);

  // Send message
  const sendMessage = useCallback((event: string, data: any) => {
    webSocketService.send(event, data);
    addToHistory({ type: 'sent', event, data, timestamp: Date.now() });
  }, [addToHistory]);

  // Subscribe to event
  const subscribe = useCallback(<K extends keyof WebSocketEvents>(
    event: K,
    callback: WebSocketEvents[K]
  ) => {
    const wrappedCallback = (data: any) => {
      addToHistory({ type: 'received', event, data, timestamp: Date.now() });
      (callback as Function)(data);
    };

    webSocketService.on(event, wrappedCallback as WebSocketEvents[K]);

    return () => {
      webSocketService.off(event, wrappedCallback as WebSocketEvents[K]);
    };
  }, [addToHistory]);

  // Broadcast message
  const broadcast = useCallback((message: string, priority: 'low' | 'medium' | 'high' | 'critical' = 'medium') => {
    webSocketService.broadcast(message, priority);
  }, []);

  // Send emergency alert
  const sendEmergencyAlert = useCallback((type: string, zones: string[], message: string) => {
    webSocketService.sendEmergencyAlert(type, zones, message);
  }, []);

  // Update location
  const updateLocation = useCallback((personId: string, location: string) => {
    webSocketService.updateLocation(personId, location);
  }, []);

  // Verify biometric
  const verifyBiometric = useCallback((personId: string, biometricData: any) => {
    webSocketService.verifyBiometric(personId, biometricData);
  }, []);

  // Reconnect
  const reconnect = useCallback(() => {
    webSocketService.reconnect();
  }, []);

  // Disconnect
  const disconnect = useCallback(() => {
    webSocketService.disconnect();
  }, []);

  // Clear message history
  const clearHistory = useCallback(() => {
    messageHistoryRef.current = [];
    setState(prev => ({
      ...prev,
      messageHistory: [],
      lastMessage: null
    }));
  }, []);

  return {
    // State
    isConnected: state.isConnected,
    lastMessage: state.lastMessage,
    messageHistory: state.messageHistory,
    error: state.error,

    // Methods
    sendMessage,
    subscribe,
    broadcast,
    sendEmergencyAlert,
    updateLocation,
    verifyBiometric,
    reconnect,
    disconnect,
    clearHistory,

    // Service instance (for advanced usage)
    service: webSocketService
  };
}

// Hook for alert subscriptions
export function useAlertSubscription(
  onNewAlert?: (alert: any) => void,
  onAlertUpdated?: (alert: any) => void,
  onAlertResolved?: (alert: any) => void
) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    if (onNewAlert) {
      unsubscribers.push(subscribe('alert:new', onNewAlert));
    }
    if (onAlertUpdated) {
      unsubscribers.push(subscribe('alert:updated', onAlertUpdated));
    }
    if (onAlertResolved) {
      unsubscribers.push(subscribe('alert:resolved', onAlertResolved));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, onNewAlert, onAlertUpdated, onAlertResolved]);
}

// Hook for incident subscriptions
export function useIncidentSubscription(
  onIncidentCreated?: (incident: any) => void,
  onIncidentUpdated?: (incident: any) => void,
  onIncidentEscalated?: (incident: any) => void
) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    if (onIncidentCreated) {
      unsubscribers.push(subscribe('incident:created', onIncidentCreated));
    }
    if (onIncidentUpdated) {
      unsubscribers.push(subscribe('incident:updated', onIncidentUpdated));
    }
    if (onIncidentEscalated) {
      unsubscribers.push(subscribe('incident:escalated', onIncidentEscalated));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, onIncidentCreated, onIncidentUpdated, onIncidentEscalated]);
}

// Hook for emergency subscriptions
export function useEmergencySubscription(
  onEmergencyActivated?: (protocol: string) => void,
  onLockdown?: (zones: string[]) => void,
  onEvacuation?: (zones: string[]) => void
) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    if (onEmergencyActivated) {
      unsubscribers.push(subscribe('emergency:activated', onEmergencyActivated));
    }
    if (onLockdown) {
      unsubscribers.push(subscribe('emergency:lockdown', onLockdown));
    }
    if (onEvacuation) {
      unsubscribers.push(subscribe('emergency:evacuation', onEvacuation));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, onEmergencyActivated, onLockdown, onEvacuation]);
}

// Hook for tracking subscriptions
export function useTrackingSubscription(
  onLocationUpdate?: (data: { personId: string; location: string; timestamp: Date }) => void,
  onMovement?: (data: { personId: string; from: string; to: string }) => void
) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    if (onLocationUpdate) {
      unsubscribers.push(subscribe('tracking:location', onLocationUpdate));
    }
    if (onMovement) {
      unsubscribers.push(subscribe('tracking:movement', onMovement));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, onLocationUpdate, onMovement]);
}

// Hook for system health monitoring
export function useSystemHealth(onHealthUpdate?: (health: any) => void) {
  const { subscribe } = useWebSocket();
  const [health, setHealth] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = subscribe('system:health', (data) => {
      setHealth(data);
      onHealthUpdate?.(data);
    });

    return unsubscribe;
  }, [subscribe, onHealthUpdate]);

  return health;
}

// Hook for predictive analytics
export function usePredictiveAlerts(
  threshold: number = 0.7,
  onHighRiskPrediction?: (prediction: any) => void
) {
  const { subscribe } = useWebSocket();
  const [predictions, setPredictions] = useState<any[]>([]);

  useEffect(() => {
    const unsubscribe = subscribe('prediction:alert', (prediction) => {
      setPredictions(prev => [...prev.slice(-9), prediction]);
      
      if (prediction.probability >= threshold) {
        onHighRiskPrediction?.(prediction);
      }
    });

    return unsubscribe;
  }, [subscribe, threshold, onHighRiskPrediction]);

  return predictions;
}

// Hook for communication events
export function useCommunication(
  onMessageReceived?: (message: any) => void,
  onCallIncoming?: (call: any) => void,
  onCallEnded?: (callId: string) => void
) {
  const { subscribe } = useWebSocket();

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    if (onMessageReceived) {
      unsubscribers.push(subscribe('message:received', onMessageReceived));
    }
    if (onCallIncoming) {
      unsubscribers.push(subscribe('call:incoming', onCallIncoming));
    }
    if (onCallEnded) {
      unsubscribers.push(subscribe('call:ended', onCallEnded));
    }

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, onMessageReceived, onCallIncoming, onCallEnded]);
}

// Hook for biometric events
export function useBiometricEvents(
  onVerified?: (data: any) => void,
  onFailed?: (data: any) => void
) {
  const { subscribe } = useWebSocket();
  const [lastVerification, setLastVerification] = useState<any>(null);

  useEffect(() => {
    const unsubscribers: (() => void)[] = [];

    const handleVerified = (data: any) => {
      setLastVerification({ success: true, ...data });
      onVerified?.(data);
    };

    const handleFailed = (data: any) => {
      setLastVerification({ success: false, ...data });
      onFailed?.(data);
    };

    unsubscribers.push(subscribe('biometric:verified', handleVerified));
    unsubscribers.push(subscribe('biometric:failed', handleFailed));

    return () => {
      unsubscribers.forEach(unsub => unsub());
    };
  }, [subscribe, onVerified, onFailed]);

  return lastVerification;
}

export default useWebSocket;
