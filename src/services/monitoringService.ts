import { auditService, AuditEventType, AuditSeverity } from './auditService';

// Rate Limit Types
export enum RateLimitType {
  AADHAAR_AUTH = 'AADHAAR_AUTH',
  AADHAAR_KYC = 'AADHAAR_KYC',
  AADHAAR_OTP = 'AADHAAR_OTP',
  BIOMETRIC_CAPTURE = 'BIOMETRIC_CAPTURE',
  API_GENERAL = 'API_GENERAL',
  LOGIN_ATTEMPT = 'LOGIN_ATTEMPT',
  DATA_EXPORT = 'DATA_EXPORT'
}

// Monitoring Metrics
export interface Metrics {
  requestCount: number;
  successCount: number;
  errorCount: number;
  averageResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  errorRate: number;
  throughput: number;
}

// Rate Limit Configuration
export interface RateLimitConfig {
  type: RateLimitType;
  maxRequests: number;
  windowMs: number; // Time window in milliseconds
  blockDurationMs?: number; // Block duration when limit exceeded
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

// Rate Limit Status
export interface RateLimitStatus {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: Date;
  retryAfter?: number; // Seconds until retry
}

// Performance Metric
export interface PerformanceMetric {
  timestamp: Date;
  operation: string;
  responseTime: number;
  success: boolean;
  errorCode?: string;
  metadata?: Record<string, any>;
}

// Health Check Result
export interface HealthCheckResult {
  service: string;
  status: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
  responseTime: number;
  lastChecked: Date;
  errorMessage?: string;
  details?: Record<string, any>;
}

// Alert Configuration
export interface AlertConfig {
  name: string;
  condition: (metrics: Metrics) => boolean;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  cooldownMs: number; // Cooldown between alerts
  actions: AlertAction[];
}

// Alert Action
export interface AlertAction {
  type: 'LOG' | 'EMAIL' | 'SMS' | 'WEBHOOK';
  target?: string;
  template?: string;
}

// Circuit Breaker State
export enum CircuitState {
  CLOSED = 'CLOSED',
  OPEN = 'OPEN',
  HALF_OPEN = 'HALF_OPEN'
}

// Circuit Breaker Configuration
export interface CircuitBreakerConfig {
  name: string;
  failureThreshold: number;
  successThreshold: number;
  timeout: number;
  halfOpenRequests: number;
}

// Monitoring Service Class
export class MonitoringService {
  private rateLimiters: Map<string, Map<string, number[]>> = new Map();
  private metrics: Map<string, PerformanceMetric[]> = new Map();
  private healthChecks: Map<string, HealthCheckResult> = new Map();
  private circuitBreakers: Map<string, CircuitBreaker> = new Map();
  private alerts: Map<string, { lastFired: Date; config: AlertConfig }> = new Map();
  private rateLimitConfigs: Map<RateLimitType, RateLimitConfig> = new Map();

  constructor() {
    this.initializeRateLimits();
    this.startMetricsAggregation();
    this.startHealthChecks();
  }

  // Initialize rate limit configurations
  private initializeRateLimits(): void {
    // Aadhaar API rate limits
    this.rateLimitConfigs.set(RateLimitType.AADHAAR_AUTH, {
      type: RateLimitType.AADHAAR_AUTH,
      maxRequests: 100,
      windowMs: 60000, // 100 requests per minute
      blockDurationMs: 300000 // Block for 5 minutes
    });

    this.rateLimitConfigs.set(RateLimitType.AADHAAR_KYC, {
      type: RateLimitType.AADHAAR_KYC,
      maxRequests: 50,
      windowMs: 60000, // 50 requests per minute
      blockDurationMs: 300000
    });

    this.rateLimitConfigs.set(RateLimitType.AADHAAR_OTP, {
      type: RateLimitType.AADHAAR_OTP,
      maxRequests: 10,
      windowMs: 60000, // 10 OTPs per minute per user
      blockDurationMs: 600000 // Block for 10 minutes
    });

    // Biometric rate limits
    this.rateLimitConfigs.set(RateLimitType.BIOMETRIC_CAPTURE, {
      type: RateLimitType.BIOMETRIC_CAPTURE,
      maxRequests: 30,
      windowMs: 60000, // 30 captures per minute
      blockDurationMs: 120000
    });

    // General API rate limits
    this.rateLimitConfigs.set(RateLimitType.API_GENERAL, {
      type: RateLimitType.API_GENERAL,
      maxRequests: 1000,
      windowMs: 60000, // 1000 requests per minute
      blockDurationMs: 60000
    });

    // Login rate limits
    this.rateLimitConfigs.set(RateLimitType.LOGIN_ATTEMPT, {
      type: RateLimitType.LOGIN_ATTEMPT,
      maxRequests: 5,
      windowMs: 300000, // 5 attempts per 5 minutes
      blockDurationMs: 1800000, // Block for 30 minutes
      skipSuccessfulRequests: true
    });

    // Data export rate limits
    this.rateLimitConfigs.set(RateLimitType.DATA_EXPORT, {
      type: RateLimitType.DATA_EXPORT,
      maxRequests: 10,
      windowMs: 3600000, // 10 exports per hour
      blockDurationMs: 3600000
    });
  }

  // Check rate limit
  public checkRateLimit(
    type: RateLimitType,
    identifier: string = 'global'
  ): RateLimitStatus {
    const config = this.rateLimitConfigs.get(type);
    
    if (!config) {
      return {
        allowed: true,
        limit: Infinity,
        remaining: Infinity,
        resetTime: new Date()
      };
    }

    const key = `${type}_${identifier}`;
    const now = Date.now();
    
    // Get or create rate limiter for this key
    if (!this.rateLimiters.has(key)) {
      this.rateLimiters.set(key, new Map());
    }
    
    const limiter = this.rateLimiters.get(key)!;
    
    // Clean old entries
    const windowStart = now - config.windowMs;
    const requests = limiter.get('requests') || [];
    const validRequests = requests.filter(time => time > windowStart);
    
    // Check if blocked
    const blockUntil = limiter.get('blockUntil')?.[0] || 0;
    if (blockUntil > now) {
      return {
        allowed: false,
        limit: config.maxRequests,
        remaining: 0,
        resetTime: new Date(blockUntil),
        retryAfter: Math.ceil((blockUntil - now) / 1000)
      };
    }
    
    // Check rate limit
    if (validRequests.length >= config.maxRequests) {
      // Block if configured
      if (config.blockDurationMs) {
        limiter.set('blockUntil', [now + config.blockDurationMs]);
      }
      
      return {
        allowed: false,
        limit: config.maxRequests,
        remaining: 0,
        resetTime: new Date(windowStart + config.windowMs),
        retryAfter: Math.ceil((windowStart + config.windowMs - now) / 1000)
      };
    }
    
    // Update requests
    validRequests.push(now);
    limiter.set('requests', validRequests);
    
    return {
      allowed: true,
      limit: config.maxRequests,
      remaining: config.maxRequests - validRequests.length,
      resetTime: new Date(now + config.windowMs)
    };
  }

  // Record metric
  public recordMetric(metric: PerformanceMetric): void {
    const hour = new Date().toISOString().substring(0, 13);
    
    if (!this.metrics.has(hour)) {
      this.metrics.set(hour, []);
    }
    
    this.metrics.get(hour)!.push(metric);
    
    // Clean old metrics (keep last 24 hours)
    this.cleanOldMetrics();
  }

  // Get metrics
  public getMetrics(
    operation?: string,
    startTime?: Date,
    endTime?: Date
  ): Metrics {
    const now = new Date();
    const start = startTime || new Date(now.getTime() - 3600000); // Last hour
    const end = endTime || now;
    
    const relevantMetrics: PerformanceMetric[] = [];
    
    this.metrics.forEach((metrics) => {
      metrics.forEach(metric => {
        if (metric.timestamp >= start && metric.timestamp <= end) {
          if (!operation || metric.operation === operation) {
            relevantMetrics.push(metric);
          }
        }
      });
    });
    
    if (relevantMetrics.length === 0) {
      return {
        requestCount: 0,
        successCount: 0,
        errorCount: 0,
        averageResponseTime: 0,
        p95ResponseTime: 0,
        p99ResponseTime: 0,
        errorRate: 0,
        throughput: 0
      };
    }
    
    // Calculate metrics
    const responseTimes = relevantMetrics
      .map(m => m.responseTime)
      .sort((a, b) => a - b);
    
    const successCount = relevantMetrics.filter(m => m.success).length;
    const errorCount = relevantMetrics.length - successCount;
    const durationSeconds = (end.getTime() - start.getTime()) / 1000;
    
    return {
      requestCount: relevantMetrics.length,
      successCount,
      errorCount,
      averageResponseTime: 
        responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      p95ResponseTime: this.percentile(responseTimes, 95),
      p99ResponseTime: this.percentile(responseTimes, 99),
      errorRate: errorCount / relevantMetrics.length,
      throughput: relevantMetrics.length / durationSeconds
    };
  }

  // Calculate percentile
  private percentile(values: number[], percentile: number): number {
    if (values.length === 0) return 0;
    
    const index = Math.ceil((percentile / 100) * values.length) - 1;
    return values[index];
  }

  // Clean old metrics
  private cleanOldMetrics(): void {
    const cutoff = new Date();
    cutoff.setHours(cutoff.getHours() - 24);
    const cutoffHour = cutoff.toISOString().substring(0, 13);
    
    for (const [hour] of this.metrics) {
      if (hour < cutoffHour) {
        this.metrics.delete(hour);
      }
    }
  }

  // Start metrics aggregation
  private startMetricsAggregation(): void {
    setInterval(() => {
      this.aggregateAndReportMetrics();
    }, 60000); // Every minute
  }

  // Aggregate and report metrics
  private async aggregateAndReportMetrics(): Promise<void> {
    const metrics = this.getMetrics();
    
    // Check alerts
    this.checkAlerts(metrics);
    
    // Log metrics
    await auditService.logSecurity(
      AuditEventType.SYSTEM_MAINTENANCE,
      AuditSeverity.INFO,
      {
        type: 'METRICS_REPORT',
        metrics
      }
    );
  }

  // Check alerts
  private checkAlerts(metrics: Metrics): void {
    this.alerts.forEach((alert, name) => {
      const now = new Date();
      
      // Check cooldown
      if (alert.lastFired && 
          now.getTime() - alert.lastFired.getTime() < alert.config.cooldownMs) {
        return;
      }
      
      // Check condition
      if (alert.config.condition(metrics)) {
        this.fireAlert(name, alert.config, metrics);
        alert.lastFired = now;
      }
    });
  }

  // Fire alert
  private async fireAlert(
    name: string,
    config: AlertConfig,
    metrics: Metrics
  ): Promise<void> {
    console.warn(`Alert fired: ${name}`, metrics);
    
    // Execute actions
    for (const action of config.actions) {
      switch (action.type) {
        case 'LOG':
          await auditService.logSecurity(
            AuditEventType.SYSTEM_ERROR,
            AuditSeverity.WARNING,
            {
              alert: name,
              severity: config.severity,
              metrics
            }
          );
          break;
          
        case 'EMAIL':
          // Send email notification (implement based on email service)
          console.log(`Email alert to ${action.target}: ${name}`);
          break;
          
        case 'SMS':
          // Send SMS notification (implement based on SMS service)
          console.log(`SMS alert to ${action.target}: ${name}`);
          break;
          
        case 'WEBHOOK':
          // Call webhook (implement based on webhook service)
          console.log(`Webhook alert to ${action.target}: ${name}`);
          break;
      }
    }
  }

  // Register alert
  public registerAlert(config: AlertConfig): void {
    this.alerts.set(config.name, {
      config,
      lastFired: new Date(0)
    });
  }

  // Create circuit breaker
  public createCircuitBreaker(config: CircuitBreakerConfig): CircuitBreaker {
    const breaker = new CircuitBreaker(config);
    this.circuitBreakers.set(config.name, breaker);
    return breaker;
  }

  // Get circuit breaker
  public getCircuitBreaker(name: string): CircuitBreaker | undefined {
    return this.circuitBreakers.get(name);
  }

  // Health check
  public async healthCheck(
    service: string,
    checkFunction: () => Promise<void>
  ): Promise<HealthCheckResult> {
    const startTime = Date.now();
    
    try {
      await checkFunction();
      
      const result: HealthCheckResult = {
        service,
        status: 'HEALTHY',
        responseTime: Date.now() - startTime,
        lastChecked: new Date()
      };
      
      this.healthChecks.set(service, result);
      return result;
    } catch (error: any) {
      const result: HealthCheckResult = {
        service,
        status: 'UNHEALTHY',
        responseTime: Date.now() - startTime,
        lastChecked: new Date(),
        errorMessage: error.message
      };
      
      this.healthChecks.set(service, result);
      return result;
    }
  }

  // Start health checks
  private startHealthChecks(): void {
    setInterval(() => {
      this.runHealthChecks();
    }, 30000); // Every 30 seconds
  }

  // Run health checks
  private async runHealthChecks(): Promise<void> {
    // Check Aadhaar service
    await this.healthCheck('aadhaar', async () => {
      // Implement actual health check
      const response = await fetch('https://api.uidai.gov.in/health');
      if (!response.ok) throw new Error('Aadhaar service unhealthy');
    });
    
    // Check database
    await this.healthCheck('database', async () => {
      // Implement database health check
      // await supabase.from('health_check').select('*').limit(1);
    });
    
    // Check biometric service
    await this.healthCheck('biometric', async () => {
      // Implement biometric service health check
      const response = await fetch('http://127.0.0.1:11100/rd/info');
      if (!response.ok) throw new Error('Biometric service unhealthy');
    });
  }

  // Get all health checks
  public getHealthChecks(): Map<string, HealthCheckResult> {
    return new Map(this.healthChecks);
  }

  // Get system status
  public getSystemStatus(): {
    overall: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
    services: HealthCheckResult[];
    metrics: Metrics;
  } {
    const services = Array.from(this.healthChecks.values());
    const unhealthyCount = services.filter(s => s.status === 'UNHEALTHY').length;
    const degradedCount = services.filter(s => s.status === 'DEGRADED').length;
    
    let overall: 'HEALTHY' | 'DEGRADED' | 'UNHEALTHY';
    
    if (unhealthyCount > 0) {
      overall = 'UNHEALTHY';
    } else if (degradedCount > 0) {
      overall = 'DEGRADED';
    } else {
      overall = 'HEALTHY';
    }
    
    return {
      overall,
      services,
      metrics: this.getMetrics()
    };
  }

  // Reset rate limit
  public resetRateLimit(type: RateLimitType, identifier: string = 'global'): void {
    const key = `${type}_${identifier}`;
    this.rateLimiters.delete(key);
  }

  // Export metrics
  public exportMetrics(format: 'JSON' | 'PROMETHEUS'): string {
    const metrics = this.getMetrics();
    
    if (format === 'JSON') {
      return JSON.stringify(metrics, null, 2);
    } else {
      // Prometheus format
      return `
# HELP request_count Total number of requests
# TYPE request_count counter
request_count ${metrics.requestCount}

# HELP success_count Total number of successful requests
# TYPE success_count counter
success_count ${metrics.successCount}

# HELP error_count Total number of failed requests
# TYPE error_count counter
error_count ${metrics.errorCount}

# HELP response_time_avg Average response time in ms
# TYPE response_time_avg gauge
response_time_avg ${metrics.averageResponseTime}

# HELP response_time_p95 95th percentile response time in ms
# TYPE response_time_p95 gauge
response_time_p95 ${metrics.p95ResponseTime}

# HELP response_time_p99 99th percentile response time in ms
# TYPE response_time_p99 gauge
response_time_p99 ${metrics.p99ResponseTime}

# HELP error_rate Error rate
# TYPE error_rate gauge
error_rate ${metrics.errorRate}

# HELP throughput Requests per second
# TYPE throughput gauge
throughput ${metrics.throughput}
      `.trim();
    }
  }
}

// Circuit Breaker Class
export class CircuitBreaker {
  private config: CircuitBreakerConfig;
  private state: CircuitState = CircuitState.CLOSED;
  private failureCount: number = 0;
  private successCount: number = 0;
  private nextAttempt: Date = new Date();
  private halfOpenRequests: number = 0;

  constructor(config: CircuitBreakerConfig) {
    this.config = config;
  }

  public async execute<T>(
    operation: () => Promise<T>
  ): Promise<T> {
    if (this.state === CircuitState.OPEN) {
      if (new Date() < this.nextAttempt) {
        throw new Error(`Circuit breaker is OPEN for ${this.config.name}`);
      }
      
      // Try half-open
      this.state = CircuitState.HALF_OPEN;
      this.halfOpenRequests = 0;
    }
    
    if (this.state === CircuitState.HALF_OPEN) {
      if (this.halfOpenRequests >= this.config.halfOpenRequests) {
        throw new Error(`Circuit breaker is HALF_OPEN with max requests for ${this.config.name}`);
      }
      this.halfOpenRequests++;
    }
    
    try {
      const result = await operation();
      this.onSuccess();
      return result;
    } catch (error) {
      this.onFailure();
      throw error;
    }
  }

  private onSuccess(): void {
    this.failureCount = 0;
    
    if (this.state === CircuitState.HALF_OPEN) {
      this.successCount++;
      
      if (this.successCount >= this.config.successThreshold) {
        this.state = CircuitState.CLOSED;
        this.successCount = 0;
      }
    }
  }

  private onFailure(): void {
    this.failureCount++;
    this.successCount = 0;
    
    if (this.failureCount >= this.config.failureThreshold) {
      this.state = CircuitState.OPEN;
      this.nextAttempt = new Date(Date.now() + this.config.timeout);
    }
    
    if (this.state === CircuitState.HALF_OPEN) {
      this.state = CircuitState.OPEN;
      this.nextAttempt = new Date(Date.now() + this.config.timeout);
    }
  }

  public getState(): CircuitState {
    return this.state;
  }

  public reset(): void {
    this.state = CircuitState.CLOSED;
    this.failureCount = 0;
    this.successCount = 0;
    this.halfOpenRequests = 0;
  }
}

// Export singleton instance
export const monitoringService = new MonitoringService();

// Export default
export default MonitoringService;
