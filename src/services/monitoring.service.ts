import apiService from './api.service';

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

export enum EventType {
  USER_ACTION = 'user_action',
  SYSTEM_EVENT = 'system_event',
  API_CALL = 'api_call',
  ERROR = 'error',
  SECURITY = 'security',
  PERFORMANCE = 'performance',
  AUDIT = 'audit'
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  level: LogLevel;
  type: EventType;
  message: string;
  details?: any;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  url?: string;
  method?: string;
  statusCode?: number;
  duration?: number;
  stackTrace?: string;
  metadata?: Record<string, any>;
}

export interface PerformanceMetric {
  name: string;
  value: number;
  unit: string;
  timestamp: Date;
  tags?: Record<string, string>;
}

export interface ErrorReport {
  id: string;
  timestamp: Date;
  error: Error;
  context: {
    userId?: string;
    sessionId?: string;
    url?: string;
    component?: string;
    action?: string;
    metadata?: Record<string, any>;
  };
  handled: boolean;
  resolved: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: Date;
  userId: string;
  action: string;
  resource: string;
  resourceId?: string;
  changes?: {
    before?: any;
    after?: any;
  };
  ipAddress?: string;
  userAgent?: string;
  success: boolean;
  errorMessage?: string;
}

class MonitoringService {
  private static instance: MonitoringService;
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;
  private batchSize: number = 50;
  private flushInterval: number = 30000; // 30 seconds
  private flushTimer: NodeJS.Timeout | null = null;
  private sessionId: string;
  private userId: string | null = null;
  private performanceObserver: PerformanceObserver | null = null;
  private errorHandlers: Set<(error: ErrorReport) => void> = new Set();

  private constructor() {
    this.sessionId = this.generateSessionId();
    this.initializePerformanceMonitoring();
    this.initializeErrorHandling();
    this.startFlushTimer();
  }

  public static getInstance(): MonitoringService {
    if (!MonitoringService.instance) {
      MonitoringService.instance = new MonitoringService();
    }
    return MonitoringService.instance;
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private initializePerformanceMonitoring(): void {
    if (typeof window !== 'undefined' && 'PerformanceObserver' in window) {
      try {
        this.performanceObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            this.trackPerformance({
              name: entry.name,
              value: entry.duration,
              unit: 'ms',
              timestamp: new Date(),
              tags: {
                entryType: entry.entryType,
                startTime: String(entry.startTime)
              }
            });
          }
        });

        this.performanceObserver.observe({ 
          entryTypes: ['navigation', 'resource', 'measure', 'paint'] 
        });
      } catch (error) {
        console.warn('Performance monitoring not available:', error);
      }
    }
  }

  private initializeErrorHandling(): void {
    if (typeof window !== 'undefined') {
      window.addEventListener('error', (event) => {
        this.logError(event.error || new Error(event.message), {
          url: event.filename,
          line: event.lineno,
          column: event.colno,
          handled: false
        });
      });

      window.addEventListener('unhandledrejection', (event) => {
        this.logError(new Error(event.reason), {
          type: 'unhandledRejection',
          handled: false
        });
      });
    }
  }

  private startFlushTimer(): void {
    this.flushTimer = setInterval(() => {
      if (this.logs.length > 0) {
        this.flush();
      }
    }, this.flushInterval);
  }

  private async flush(): Promise<void> {
    if (this.logs.length === 0) return;

    const logsToSend = this.logs.splice(0, this.batchSize);
    
    try {
      await apiService.post('/api/logs', {
        logs: logsToSend,
        sessionId: this.sessionId,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      // If sending fails, put logs back (but limit total size)
      this.logs = [...logsToSend, ...this.logs].slice(0, this.maxLogs);
      console.error('Failed to send logs:', error);
    }
  }

  // Logging methods
  public log(
    level: LogLevel,
    message: string,
    details?: any,
    type: EventType = EventType.SYSTEM_EVENT
  ): void {
    const entry: LogEntry = {
      id: this.generateLogId(),
      timestamp: new Date(),
      level,
      type,
      message,
      details,
      userId: this.userId,
      sessionId: this.sessionId,
      url: typeof window !== 'undefined' ? window.location.href : undefined,
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined
    };

    this.logs.push(entry);

    // Console output in development
    if (process.env.NODE_ENV === 'development') {
      const consoleMethod = this.getConsoleMethod(level);
      console[consoleMethod](`[${level.toUpperCase()}]`, message, details || '');
    }

    // Trim logs if exceeding max
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Immediate flush for critical logs
    if (level === LogLevel.CRITICAL) {
      this.flush();
    }
  }

  public debug(message: string, details?: any): void {
    this.log(LogLevel.DEBUG, message, details);
  }

  public info(message: string, details?: any): void {
    this.log(LogLevel.INFO, message, details);
  }

  public warning(message: string, details?: any): void {
    this.log(LogLevel.WARNING, message, details);
  }

  public error(message: string, details?: any): void {
    this.log(LogLevel.ERROR, message, details);
  }

  public critical(message: string, details?: any): void {
    this.log(LogLevel.CRITICAL, message, details);
  }

  // Error tracking
  public logError(error: Error, context?: any): void {
    const errorReport: ErrorReport = {
      id: this.generateLogId(),
      timestamp: new Date(),
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      } as any,
      context: {
        userId: this.userId || undefined,
        sessionId: this.sessionId,
        url: typeof window !== 'undefined' ? window.location.href : undefined,
        ...context
      },
      handled: context?.handled !== false,
      resolved: false
    };

    this.log(LogLevel.ERROR, error.message, {
      error: errorReport,
      stackTrace: error.stack
    }, EventType.ERROR);

    // Notify error handlers
    this.errorHandlers.forEach(handler => {
      try {
        handler(errorReport);
      } catch (e) {
        console.error('Error handler failed:', e);
      }
    });
  }

  // Performance tracking
  public trackPerformance(metric: PerformanceMetric): void {
    this.log(LogLevel.INFO, `Performance: ${metric.name}`, {
      metric,
      value: metric.value,
      unit: metric.unit
    }, EventType.PERFORMANCE);
  }

  public measurePerformance(name: string, fn: () => any): any {
    const start = performance.now();
    try {
      const result = fn();
      const duration = performance.now() - start;
      this.trackPerformance({
        name,
        value: duration,
        unit: 'ms',
        timestamp: new Date()
      });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.trackPerformance({
        name: `${name} (failed)`,
        value: duration,
        unit: 'ms',
        timestamp: new Date()
      });
      throw error;
    }
  }

  public async measureAsyncPerformance<T>(
    name: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      this.trackPerformance({
        name,
        value: duration,
        unit: 'ms',
        timestamp: new Date()
      });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      this.trackPerformance({
        name: `${name} (failed)`,
        value: duration,
        unit: 'ms',
        timestamp: new Date()
      });
      throw error;
    }
  }

  // User action tracking
  public trackUserAction(
    action: string,
    details?: any,
    category?: string
  ): void {
    this.log(LogLevel.INFO, `User Action: ${action}`, {
      action,
      category,
      ...details
    }, EventType.USER_ACTION);
  }

  // API call tracking
  public trackApiCall(
    method: string,
    url: string,
    statusCode: number,
    duration: number,
    details?: any
  ): void {
    const level = statusCode >= 500 
      ? LogLevel.ERROR 
      : statusCode >= 400 
      ? LogLevel.WARNING 
      : LogLevel.INFO;

    this.log(level, `API ${method} ${url} - ${statusCode}`, {
      method,
      url,
      statusCode,
      duration,
      ...details
    }, EventType.API_CALL);
  }

  // Audit logging
  public async logAudit(
    action: string,
    resource: string,
    resourceId?: string,
    changes?: { before?: any; after?: any },
    success: boolean = true,
    errorMessage?: string
  ): Promise<void> {
    const auditLog: AuditLog = {
      id: this.generateLogId(),
      timestamp: new Date(),
      userId: this.userId || 'system',
      action,
      resource,
      resourceId,
      changes,
      ipAddress: await this.getClientIp(),
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
      success,
      errorMessage
    };

    this.log(
      success ? LogLevel.INFO : LogLevel.WARNING,
      `Audit: ${action} on ${resource}${resourceId ? ` (${resourceId})` : ''}`,
      auditLog,
      EventType.AUDIT
    );

    // Send audit logs immediately
    try {
      await apiService.post('/api/audit', auditLog);
    } catch (error) {
      console.error('Failed to send audit log:', error);
    }
  }

  // Security event logging
  public logSecurityEvent(
    event: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    details?: any
  ): void {
    const level = severity === 'critical' 
      ? LogLevel.CRITICAL
      : severity === 'high'
      ? LogLevel.ERROR
      : severity === 'medium'
      ? LogLevel.WARNING
      : LogLevel.INFO;

    this.log(level, `Security Event: ${event}`, {
      event,
      severity,
      ...details
    }, EventType.SECURITY);
  }

  // Helper methods
  private generateLogId(): string {
    return `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getConsoleMethod(level: LogLevel): keyof Console {
    switch (level) {
      case LogLevel.DEBUG:
        return 'debug';
      case LogLevel.INFO:
        return 'info';
      case LogLevel.WARNING:
        return 'warn';
      case LogLevel.ERROR:
      case LogLevel.CRITICAL:
        return 'error';
      default:
        return 'log';
    }
  }

  private async getClientIp(): Promise<string | undefined> {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      return data.ip;
    } catch {
      return undefined;
    }
  }

  // Session management
  public setUserId(userId: string | null): void {
    this.userId = userId;
  }

  public getSessionId(): string {
    return this.sessionId;
  }

  public startNewSession(): void {
    this.sessionId = this.generateSessionId();
  }

  // Error handler registration
  public onError(handler: (error: ErrorReport) => void): () => void {
    this.errorHandlers.add(handler);
    return () => this.errorHandlers.delete(handler);
  }

  // Get logs for display
  public getLogs(filter?: {
    level?: LogLevel;
    type?: EventType;
    startDate?: Date;
    endDate?: Date;
    limit?: number;
  }): LogEntry[] {
    let filtered = [...this.logs];

    if (filter?.level) {
      filtered = filtered.filter(log => log.level === filter.level);
    }

    if (filter?.type) {
      filtered = filtered.filter(log => log.type === filter.type);
    }

    if (filter?.startDate) {
      filtered = filtered.filter(log => log.timestamp >= filter.startDate!);
    }

    if (filter?.endDate) {
      filtered = filtered.filter(log => log.timestamp <= filter.endDate!);
    }

    if (filter?.limit) {
      filtered = filtered.slice(-filter.limit);
    }

    return filtered;
  }

  // Export logs
  public exportLogs(format: 'json' | 'csv' = 'json'): string {
    if (format === 'json') {
      return JSON.stringify(this.logs, null, 2);
    }

    // CSV export
    const headers = ['ID', 'Timestamp', 'Level', 'Type', 'Message', 'User ID', 'Session ID'];
    const rows = this.logs.map(log => [
      log.id,
      log.timestamp.toISOString(),
      log.level,
      log.type,
      log.message,
      log.userId || '',
      log.sessionId
    ]);

    return [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
  }

  // Cleanup
  public destroy(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }

    if (this.performanceObserver) {
      this.performanceObserver.disconnect();
      this.performanceObserver = null;
    }

    this.flush();
    this.errorHandlers.clear();
  }
}

export default MonitoringService.getInstance();
