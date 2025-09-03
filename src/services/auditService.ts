import { supabase } from '../utils/supabase/client';
import { securityService } from './securityService';
import type { SecurityAuditEntry } from './securityService';

// Audit Event Types
export enum AuditEventType {
  // Authentication Events
  AUTH_LOGIN_SUCCESS = 'AUTH_LOGIN_SUCCESS',
  AUTH_LOGIN_FAILED = 'AUTH_LOGIN_FAILED',
  AUTH_LOGOUT = 'AUTH_LOGOUT',
  AUTH_SESSION_EXPIRED = 'AUTH_SESSION_EXPIRED',
  AUTH_PASSWORD_CHANGED = 'AUTH_PASSWORD_CHANGED',
  AUTH_2FA_ENABLED = 'AUTH_2FA_ENABLED',
  AUTH_2FA_DISABLED = 'AUTH_2FA_DISABLED',
  
  // Aadhaar Operations
  AADHAAR_AUTH_INITIATED = 'AADHAAR_AUTH_INITIATED',
  AADHAAR_AUTH_SUCCESS = 'AADHAAR_AUTH_SUCCESS',
  AADHAAR_AUTH_FAILED = 'AADHAAR_AUTH_FAILED',
  AADHAAR_KYC_INITIATED = 'AADHAAR_KYC_INITIATED',
  AADHAAR_KYC_SUCCESS = 'AADHAAR_KYC_SUCCESS',
  AADHAAR_KYC_FAILED = 'AADHAAR_KYC_FAILED',
  AADHAAR_OTP_GENERATED = 'AADHAAR_OTP_GENERATED',
  AADHAAR_OTP_VERIFIED = 'AADHAAR_OTP_VERIFIED',
  AADHAAR_OFFLINE_KYC = 'AADHAAR_OFFLINE_KYC',
  
  // Biometric Operations
  BIOMETRIC_CAPTURE_INITIATED = 'BIOMETRIC_CAPTURE_INITIATED',
  BIOMETRIC_CAPTURE_SUCCESS = 'BIOMETRIC_CAPTURE_SUCCESS',
  BIOMETRIC_CAPTURE_FAILED = 'BIOMETRIC_CAPTURE_FAILED',
  BIOMETRIC_MATCH_SUCCESS = 'BIOMETRIC_MATCH_SUCCESS',
  BIOMETRIC_MATCH_FAILED = 'BIOMETRIC_MATCH_FAILED',
  BIOMETRIC_DEVICE_CONNECTED = 'BIOMETRIC_DEVICE_CONNECTED',
  BIOMETRIC_DEVICE_DISCONNECTED = 'BIOMETRIC_DEVICE_DISCONNECTED',
  
  // Data Operations
  DATA_CREATE = 'DATA_CREATE',
  DATA_READ = 'DATA_READ',
  DATA_UPDATE = 'DATA_UPDATE',
  DATA_DELETE = 'DATA_DELETE',
  DATA_EXPORT = 'DATA_EXPORT',
  DATA_IMPORT = 'DATA_IMPORT',
  
  // Security Events
  SECURITY_KEY_GENERATED = 'SECURITY_KEY_GENERATED',
  SECURITY_KEY_ROTATED = 'SECURITY_KEY_ROTATED',
  SECURITY_ENCRYPTION = 'SECURITY_ENCRYPTION',
  SECURITY_DECRYPTION = 'SECURITY_DECRYPTION',
  SECURITY_TOKENIZATION = 'SECURITY_TOKENIZATION',
  SECURITY_BREACH_DETECTED = 'SECURITY_BREACH_DETECTED',
  
  // System Events
  SYSTEM_STARTUP = 'SYSTEM_STARTUP',
  SYSTEM_SHUTDOWN = 'SYSTEM_SHUTDOWN',
  SYSTEM_ERROR = 'SYSTEM_ERROR',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',
  SYSTEM_BACKUP = 'SYSTEM_BACKUP',
  SYSTEM_RESTORE = 'SYSTEM_RESTORE',
  
  // Compliance Events
  COMPLIANCE_CONSENT_GRANTED = 'COMPLIANCE_CONSENT_GRANTED',
  COMPLIANCE_CONSENT_REVOKED = 'COMPLIANCE_CONSENT_REVOKED',
  COMPLIANCE_DATA_REQUEST = 'COMPLIANCE_DATA_REQUEST',
  COMPLIANCE_DATA_DELETION = 'COMPLIANCE_DATA_DELETION',
  COMPLIANCE_AUDIT_INITIATED = 'COMPLIANCE_AUDIT_INITIATED',
  COMPLIANCE_REPORT_GENERATED = 'COMPLIANCE_REPORT_GENERATED'
}

// Audit Severity Levels
export enum AuditSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL'
}

// Audit Log Entry
export interface AuditLogEntry {
  id?: string;
  timestamp: Date;
  eventType: AuditEventType;
  severity: AuditSeverity;
  userId?: string;
  userName?: string;
  resourceType?: string;
  resourceId?: string;
  operation?: string;
  result: 'SUCCESS' | 'FAILURE';
  errorCode?: string;
  errorMessage?: string;
  metadata?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  requestId?: string;
  responseTime?: number;
  dataAccessed?: string[];
  complianceFlags?: string[];
  signature?: string;
}

// Audit Filter Options
export interface AuditFilterOptions {
  startDate?: Date;
  endDate?: Date;
  eventTypes?: AuditEventType[];
  severities?: AuditSeverity[];
  userId?: string;
  resourceType?: string;
  resourceId?: string;
  result?: 'SUCCESS' | 'FAILURE';
  limit?: number;
  offset?: number;
}

// Audit Statistics
export interface AuditStatistics {
  totalEvents: number;
  successfulEvents: number;
  failedEvents: number;
  byEventType: Record<string, number>;
  bySeverity: Record<string, number>;
  byUser: Record<string, number>;
  averageResponseTime: number;
  peakHours: { hour: number; count: number }[];
}

// Compliance Report
export interface ComplianceReport {
  reportId: string;
  generatedAt: Date;
  period: { start: Date; end: Date };
  statistics: AuditStatistics;
  violations: AuditLogEntry[];
  recommendations: string[];
  complianceScore: number;
}

// Audit Service Configuration
interface AuditConfig {
  enabled: boolean;
  logToDatabase: boolean;
  logToFile: boolean;
  logToConsole: boolean;
  encryptLogs: boolean;
  retentionDays: number;
  batchSize: number;
  flushInterval: number;
}

// Audit Service Class
export class AuditService {
  private config: AuditConfig;
  private buffer: AuditLogEntry[] = [];
  private flushTimer: NodeJS.Timeout | null = null;

  constructor(config?: Partial<AuditConfig>) {
    this.config = {
      enabled: config?.enabled ?? true,
      logToDatabase: config?.logToDatabase ?? true,
      logToFile: config?.logToFile ?? false,
      logToConsole: config?.logToConsole ?? true,
      encryptLogs: config?.encryptLogs ?? true,
      retentionDays: config?.retentionDays ?? 365,
      batchSize: config?.batchSize ?? 100,
      flushInterval: config?.flushInterval ?? 5000 // 5 seconds
    };

    if (this.config.enabled) {
      this.startFlushTimer();
    }
  }

  // Start flush timer
  private startFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
    }

    this.flushTimer = setInterval(() => {
      this.flush();
    }, this.config.flushInterval);
  }

  // Stop flush timer
  private stopFlushTimer(): void {
    if (this.flushTimer) {
      clearInterval(this.flushTimer);
      this.flushTimer = null;
    }
  }

  // Log an audit event
  public async log(entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'signature'>): Promise<void> {
    if (!this.config.enabled) return;

    const logEntry: AuditLogEntry = {
      ...entry,
      id: this.generateId(),
      timestamp: new Date(),
      signature: await this.generateSignature(entry)
    };

    // Add to buffer
    this.buffer.push(logEntry);

    // Log to console if enabled
    if (this.config.logToConsole) {
      this.logToConsole(logEntry);
    }

    // Flush if buffer is full
    if (this.buffer.length >= this.config.batchSize) {
      await this.flush();
    }
  }

  // Flush buffer to storage
  private async flush(): Promise<void> {
    if (this.buffer.length === 0) return;

    const entries = [...this.buffer];
    this.buffer = [];

    try {
      // Log to database
      if (this.config.logToDatabase) {
        await this.logToDatabase(entries);
      }

      // Log to file
      if (this.config.logToFile) {
        await this.logToFile(entries);
      }
    } catch (error) {
      console.error('Failed to flush audit logs:', error);
      // Re-add entries to buffer on failure
      this.buffer.unshift(...entries);
    }
  }

  // Log to database
  private async logToDatabase(entries: AuditLogEntry[]): Promise<void> {
    const processedEntries = entries.map(entry => {
      const data: any = { ...entry };
      
      // Encrypt sensitive data if enabled
      if (this.config.encryptLogs && entry.metadata) {
        data.metadata = securityService.encryptAES(
          JSON.stringify(entry.metadata)
        ).ciphertext;
      }

      // Convert Date to ISO string
      data.timestamp = entry.timestamp.toISOString();

      return data;
    });

    const { error } = await supabase
      .from('audit_logs')
      .insert(processedEntries);

    if (error) {
      throw new Error(`Database logging failed: ${error.message}`);
    }
  }

  // Log to file (placeholder - implement based on environment)
  private async logToFile(entries: AuditLogEntry[]): Promise<void> {
    // In a browser environment, this could send to a logging service
    // In Node.js, this would write to a file
    console.log('File logging not implemented in browser environment');
  }

  // Log to console
  private logToConsole(entry: AuditLogEntry): void {
    const level = this.getSeverityConsoleLevel(entry.severity);
    const message = this.formatConsoleMessage(entry);
    
    console[level](message);
  }

  // Get console level for severity
  private getSeverityConsoleLevel(severity: AuditSeverity): 'log' | 'warn' | 'error' {
    switch (severity) {
      case AuditSeverity.ERROR:
      case AuditSeverity.CRITICAL:
        return 'error';
      case AuditSeverity.WARNING:
        return 'warn';
      default:
        return 'log';
    }
  }

  // Format console message
  private formatConsoleMessage(entry: AuditLogEntry): string {
    return `[${entry.timestamp.toISOString()}] [${entry.severity}] ${entry.eventType}: ${
      entry.result
    } ${entry.errorMessage ? `- ${entry.errorMessage}` : ''}`;
  }

  // Generate unique ID
  private generateId(): string {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Generate signature for entry
  private async generateSignature(entry: any): Promise<string> {
    const data = JSON.stringify({
      ...entry,
      timestamp: Date.now()
    });
    
    return securityService.hash(data, 'SHA256');
  }

  // Log Aadhaar authentication
  public async logAadhaarAuth(
    userId: string,
    aadhaarNumber: string,
    authType: 'OTP' | 'DEMOGRAPHIC' | 'BIOMETRIC',
    success: boolean,
    errorMessage?: string
  ): Promise<void> {
    await this.log({
      eventType: success 
        ? AuditEventType.AADHAAR_AUTH_SUCCESS 
        : AuditEventType.AADHAAR_AUTH_FAILED,
      severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
      userId,
      resourceType: 'AADHAAR',
      resourceId: securityService.maskData(aadhaarNumber, 'AADHAAR'),
      operation: `AADHAAR_AUTH_${authType}`,
      result: success ? 'SUCCESS' : 'FAILURE',
      errorMessage,
      metadata: {
        authType,
        maskedAadhaar: securityService.maskData(aadhaarNumber, 'AADHAAR')
      },
      complianceFlags: ['UIDAI_COMPLIANCE', 'PRIVACY_PROTECTION']
    });
  }

  // Log KYC operation
  public async logKYC(
    userId: string,
    aadhaarNumber: string,
    kycType: 'ONLINE' | 'OFFLINE',
    success: boolean,
    profileData?: any
  ): Promise<void> {
    await this.log({
      eventType: success 
        ? AuditEventType.AADHAAR_KYC_SUCCESS 
        : AuditEventType.AADHAAR_KYC_FAILED,
      severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
      userId,
      resourceType: 'KYC',
      resourceId: securityService.maskData(aadhaarNumber, 'AADHAAR'),
      operation: `KYC_${kycType}`,
      result: success ? 'SUCCESS' : 'FAILURE',
      metadata: {
        kycType,
        hasProfile: !!profileData
      },
      dataAccessed: profileData ? Object.keys(profileData) : [],
      complianceFlags: ['KYC_COMPLIANCE', 'DATA_MINIMIZATION']
    });
  }

  // Log biometric operation
  public async logBiometric(
    userId: string,
    operationType: 'CAPTURE' | 'MATCH' | 'VERIFY',
    biometricType: string,
    success: boolean,
    quality?: number
  ): Promise<void> {
    await this.log({
      eventType: success 
        ? AuditEventType.BIOMETRIC_CAPTURE_SUCCESS 
        : AuditEventType.BIOMETRIC_CAPTURE_FAILED,
      severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
      userId,
      resourceType: 'BIOMETRIC',
      operation: `${operationType}_${biometricType}`,
      result: success ? 'SUCCESS' : 'FAILURE',
      metadata: {
        operationType,
        biometricType,
        quality
      }
    });
  }

  // Log security event
  public async logSecurity(
    eventType: AuditEventType,
    severity: AuditSeverity,
    details: Record<string, any>
  ): Promise<void> {
    await this.log({
      eventType,
      severity,
      result: 'SUCCESS',
      metadata: details,
      complianceFlags: ['SECURITY_MONITORING']
    });
  }

  // Query audit logs
  public async query(filter: AuditFilterOptions): Promise<AuditLogEntry[]> {
    let query = supabase
      .from('audit_logs')
      .select('*');

    // Apply filters
    if (filter.startDate) {
      query = query.gte('timestamp', filter.startDate.toISOString());
    }
    
    if (filter.endDate) {
      query = query.lte('timestamp', filter.endDate.toISOString());
    }
    
    if (filter.eventTypes && filter.eventTypes.length > 0) {
      query = query.in('eventType', filter.eventTypes);
    }
    
    if (filter.severities && filter.severities.length > 0) {
      query = query.in('severity', filter.severities);
    }
    
    if (filter.userId) {
      query = query.eq('userId', filter.userId);
    }
    
    if (filter.resourceType) {
      query = query.eq('resourceType', filter.resourceType);
    }
    
    if (filter.resourceId) {
      query = query.eq('resourceId', filter.resourceId);
    }
    
    if (filter.result) {
      query = query.eq('result', filter.result);
    }
    
    if (filter.limit) {
      query = query.limit(filter.limit);
    }
    
    if (filter.offset) {
      query = query.range(filter.offset, filter.offset + (filter.limit || 100) - 1);
    }

    const { data, error } = await query.order('timestamp', { ascending: false });

    if (error) {
      throw new Error(`Failed to query audit logs: ${error.message}`);
    }

    // Decrypt metadata if encrypted
    if (this.config.encryptLogs && data) {
      return data.map(entry => {
        if (entry.metadata && typeof entry.metadata === 'string') {
          try {
            entry.metadata = JSON.parse(
              securityService.decryptAES({
                ciphertext: entry.metadata,
                iv: '', // Retrieve from secure storage
                salt: '', // Retrieve from secure storage
                algorithm: 'AES-CBC',
                timestamp: entry.timestamp
              })
            );
          } catch (error) {
            console.error('Failed to decrypt audit metadata:', error);
          }
        }
        return entry;
      });
    }

    return data || [];
  }

  // Get audit statistics
  public async getStatistics(
    startDate: Date,
    endDate: Date
  ): Promise<AuditStatistics> {
    const logs = await this.query({ startDate, endDate });
    
    const stats: AuditStatistics = {
      totalEvents: logs.length,
      successfulEvents: logs.filter(l => l.result === 'SUCCESS').length,
      failedEvents: logs.filter(l => l.result === 'FAILURE').length,
      byEventType: {},
      bySeverity: {},
      byUser: {},
      averageResponseTime: 0,
      peakHours: []
    };

    // Calculate statistics
    let totalResponseTime = 0;
    const hourCounts: Record<number, number> = {};

    logs.forEach(log => {
      // By event type
      stats.byEventType[log.eventType] = (stats.byEventType[log.eventType] || 0) + 1;
      
      // By severity
      stats.bySeverity[log.severity] = (stats.bySeverity[log.severity] || 0) + 1;
      
      // By user
      if (log.userId) {
        stats.byUser[log.userId] = (stats.byUser[log.userId] || 0) + 1;
      }
      
      // Response time
      if (log.responseTime) {
        totalResponseTime += log.responseTime;
      }
      
      // Peak hours
      const hour = new Date(log.timestamp).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });

    // Calculate averages
    stats.averageResponseTime = logs.length > 0 
      ? totalResponseTime / logs.filter(l => l.responseTime).length 
      : 0;

    // Sort peak hours
    stats.peakHours = Object.entries(hourCounts)
      .map(([hour, count]) => ({ hour: parseInt(hour), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return stats;
  }

  // Generate compliance report
  public async generateComplianceReport(
    startDate: Date,
    endDate: Date
  ): Promise<ComplianceReport> {
    const statistics = await this.getStatistics(startDate, endDate);
    
    // Find violations (failed critical events)
    const violations = await this.query({
      startDate,
      endDate,
      severities: [AuditSeverity.ERROR, AuditSeverity.CRITICAL],
      result: 'FAILURE'
    });

    // Calculate compliance score
    const totalEvents = statistics.totalEvents || 1;
    const violationCount = violations.length;
    const complianceScore = Math.max(0, 100 - (violationCount / totalEvents * 100));

    // Generate recommendations
    const recommendations: string[] = [];
    
    if (statistics.failedEvents > statistics.successfulEvents * 0.1) {
      recommendations.push('High failure rate detected. Review system configuration.');
    }
    
    if (violations.some(v => v.eventType.includes('SECURITY'))) {
      recommendations.push('Security violations detected. Immediate review required.');
    }
    
    if (statistics.averageResponseTime > 1000) {
      recommendations.push('High response times detected. Consider performance optimization.');
    }

    return {
      reportId: `COMP_${Date.now()}`,
      generatedAt: new Date(),
      period: { start: startDate, end: endDate },
      statistics,
      violations,
      recommendations,
      complianceScore
    };
  }

  // Export audit logs
  public async exportLogs(
    filter: AuditFilterOptions,
    format: 'JSON' | 'CSV'
  ): Promise<string> {
    const logs = await this.query(filter);
    
    if (format === 'JSON') {
      return JSON.stringify(logs, null, 2);
    } else {
      // Convert to CSV
      const headers = Object.keys(logs[0] || {}).join(',');
      const rows = logs.map(log => 
        Object.values(log).map(v => 
          typeof v === 'object' ? JSON.stringify(v) : v
        ).join(',')
      );
      
      return [headers, ...rows].join('\n');
    }
  }

  // Clean up old logs
  public async cleanup(): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.config.retentionDays);

    const { data, error } = await supabase
      .from('audit_logs')
      .delete()
      .lt('timestamp', cutoffDate.toISOString())
      .select('id');

    if (error) {
      throw new Error(`Failed to cleanup audit logs: ${error.message}`);
    }

    return data?.length || 0;
  }

  // Verify log integrity
  public async verifyIntegrity(logId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('audit_logs')
      .select('*')
      .eq('id', logId)
      .single();

    if (error || !data) {
      return false;
    }

    const signature = data.signature;
    delete data.signature;
    
    const calculatedSignature = await this.generateSignature(data);
    
    return signature === calculatedSignature;
  }

  // Emergency flush
  public async emergencyFlush(): Promise<void> {
    await this.flush();
  }

  // Shutdown service
  public async shutdown(): Promise<void> {
    this.stopFlushTimer();
    await this.flush();
  }
}

// Export singleton instance
export const auditService = new AuditService();

// Export default
export default AuditService;
