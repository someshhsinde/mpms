/**
 * Performance Monitoring Service
 * Tracks application performance metrics and Core Web Vitals
 */

import { useEffect } from 'react';

interface PerformanceMetrics {
  // Core Web Vitals
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  fcp?: number; // First Contentful Paint
  ttfb?: number; // Time to First Byte
  
  // Custom Metrics
  apiLatency?: number;
  renderTime?: number;
  memoryUsage?: number;
  errorRate?: number;
}

interface PerformanceThresholds {
  lcp: { good: number; needsImprovement: number };
  fid: { good: number; needsImprovement: number };
  cls: { good: number; needsImprovement: number };
  fcp: { good: number; needsImprovement: number };
  ttfb: { good: number; needsImprovement: number };
}

class PerformanceMonitor {
  private metrics: PerformanceMetrics = {};
  private observers: Map<string, PerformanceObserver> = new Map();
  private reportQueue: PerformanceMetrics[] = [];
  private reportTimer: NodeJS.Timeout | null = null;
  
  // Performance thresholds based on Google's recommendations
  private thresholds: PerformanceThresholds = {
    lcp: { good: 2500, needsImprovement: 4000 },
    fid: { good: 100, needsImprovement: 300 },
    cls: { good: 0.1, needsImprovement: 0.25 },
    fcp: { good: 1800, needsImprovement: 3000 },
    ttfb: { good: 800, needsImprovement: 1800 },
  };

  constructor() {
    if (typeof window !== 'undefined') {
      this.initializeObservers();
      this.trackPageLoad();
      this.trackMemoryUsage();
      this.startReportingCycle();
    }
  }

  /**
   * Initialize Performance Observers for Core Web Vitals
   */
  private initializeObservers(): void {
    // Largest Contentful Paint
    this.observeLCP();
    
    // First Input Delay
    this.observeFID();
    
    // Cumulative Layout Shift
    this.observeCLS();
    
    // First Contentful Paint
    this.observeFCP();
    
    // Time to First Byte
    this.observeTTFB();
  }

  /**
   * Observe Largest Contentful Paint
   */
  private observeLCP(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1] as any;
        this.metrics.lcp = lastEntry.renderTime || lastEntry.loadTime;
        this.checkThreshold('lcp', this.metrics.lcp);
      });
      
      observer.observe({ type: 'largest-contentful-paint', buffered: true });
      this.observers.set('lcp', observer);
    } catch (e) {
      console.warn('LCP observer not supported');
    }
  }

  /**
   * Observe First Input Delay
   */
  private observeFID(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const firstEntry = entries[0] as any;
        this.metrics.fid = firstEntry.processingStart - firstEntry.startTime;
        this.checkThreshold('fid', this.metrics.fid);
      });
      
      observer.observe({ type: 'first-input', buffered: true });
      this.observers.set('fid', observer);
    } catch (e) {
      console.warn('FID observer not supported');
    }
  }

  /**
   * Observe Cumulative Layout Shift
   */
  private observeCLS(): void {
    let clsValue = 0;
    let clsEntries: any[] = [];
    let sessionValue = 0;
    let sessionEntries: any[] = [];

    try {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as any[]) {
          // Only count layout shifts without recent input
          if (!entry.hadRecentInput) {
            const firstSessionEntry = sessionEntries[0];
            const lastSessionEntry = sessionEntries[sessionEntries.length - 1];

            // Start a new session if the gap is too large or session is too long
            if (
              sessionValue &&
              entry.startTime - lastSessionEntry.startTime < 1000 &&
              entry.startTime - firstSessionEntry.startTime < 5000
            ) {
              sessionValue += entry.value;
              sessionEntries.push(entry);
            } else {
              sessionValue = entry.value;
              sessionEntries = [entry];
            }

            // Update CLS if this session is larger
            if (sessionValue > clsValue) {
              clsValue = sessionValue;
              clsEntries = sessionEntries;
              this.metrics.cls = clsValue;
              this.checkThreshold('cls', this.metrics.cls);
            }
          }
        }
      });

      observer.observe({ type: 'layout-shift', buffered: true });
      this.observers.set('cls', observer);
    } catch (e) {
      console.warn('CLS observer not supported');
    }
  }

  /**
   * Observe First Contentful Paint
   */
  private observeFCP(): void {
    try {
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const fcpEntry = entries.find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          this.metrics.fcp = fcpEntry.startTime;
          this.checkThreshold('fcp', this.metrics.fcp);
        }
      });

      observer.observe({ type: 'paint', buffered: true });
      this.observers.set('fcp', observer);
    } catch (e) {
      console.warn('FCP observer not supported');
    }
  }

  /**
   * Observe Time to First Byte
   */
  private observeTTFB(): void {
    try {
      const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigationEntry) {
        this.metrics.ttfb = navigationEntry.responseStart - navigationEntry.requestStart;
        this.checkThreshold('ttfb', this.metrics.ttfb);
      }
    } catch (e) {
      console.warn('TTFB measurement not supported');
    }
  }

  /**
   * Track page load performance
   */
  private trackPageLoad(): void {
    window.addEventListener('load', () => {
      const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      if (navigationEntry) {
        const pageLoadMetrics = {
          domContentLoaded: navigationEntry.domContentLoadedEventEnd - navigationEntry.domContentLoadedEventStart,
          loadComplete: navigationEntry.loadEventEnd - navigationEntry.loadEventStart,
          domInteractive: navigationEntry.domInteractive - navigationEntry.fetchStart,
          resourceLoadTime: navigationEntry.responseEnd - navigationEntry.responseStart,
        };

        console.log('Page Load Metrics:', pageLoadMetrics);
        this.reportMetrics({ ...this.metrics, ...pageLoadMetrics });
      }
    });
  }

  /**
   * Track memory usage
   */
  private trackMemoryUsage(): void {
    if ('memory' in performance) {
      setInterval(() => {
        const memory = (performance as any).memory;
        this.metrics.memoryUsage = memory.usedJSHeapSize / memory.jsHeapSizeLimit;
        
        // Alert if memory usage is too high
        if (this.metrics.memoryUsage > 0.9) {
          console.warn('High memory usage detected:', `${(this.metrics.memoryUsage * 100).toFixed(2)}%`);
          this.handlePerformanceIssue('memory', this.metrics.memoryUsage);
        }
      }, 30000); // Check every 30 seconds
    }
  }

  /**
   * Track API call performance
   */
  public trackAPICall(endpoint: string, startTime: number, endTime: number, success: boolean): void {
    const duration = endTime - startTime;
    
    // Store API metrics
    const apiMetrics = {
      endpoint,
      duration,
      success,
      timestamp: Date.now(),
    };

    // Update average API latency
    this.metrics.apiLatency = duration;

    // Log slow API calls
    if (duration > 3000) {
      console.warn(`Slow API call detected: ${endpoint} took ${duration}ms`);
      this.handlePerformanceIssue('api', duration);
    }

    // Track error rate
    if (!success) {
      this.metrics.errorRate = (this.metrics.errorRate || 0) + 1;
    }

    this.reportMetrics({ ...this.metrics, ...apiMetrics });
  }

  /**
   * Track component render performance
   */
  public trackComponentRender(componentName: string, renderTime: number): void {
    if (renderTime > 16) { // More than one frame (60fps)
      console.warn(`Slow component render: ${componentName} took ${renderTime}ms`);
    }

    this.metrics.renderTime = renderTime;
    this.reportMetrics({
      component: componentName,
      renderTime,
      timestamp: Date.now(),
    });
  }

  /**
   * Check if metric exceeds threshold
   */
  private checkThreshold(metric: keyof PerformanceThresholds, value: number): void {
    const threshold = this.thresholds[metric];
    
    if (value <= threshold.good) {
      console.log(`✅ ${metric.toUpperCase()}: ${value}ms (Good)`);
    } else if (value <= threshold.needsImprovement) {
      console.warn(`⚠️ ${metric.toUpperCase()}: ${value}ms (Needs Improvement)`);
    } else {
      console.error(`❌ ${metric.toUpperCase()}: ${value}ms (Poor)`);
      this.handlePerformanceIssue(metric, value);
    }
  }

  /**
   * Handle performance issues
   */
  private handlePerformanceIssue(metric: string, value: number): void {
    const issue = {
      metric,
      value,
      timestamp: Date.now(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    };

    // Store in session storage for debugging
    const issues = JSON.parse(sessionStorage.getItem('performance_issues') || '[]');
    issues.push(issue);
    if (issues.length > 50) issues.shift();
    sessionStorage.setItem('performance_issues', JSON.stringify(issues));

    // Report to monitoring service
    this.reportMetrics({
      performanceIssue: issue,
      ...this.metrics,
    });
  }

  /**
   * Report metrics to monitoring service
   */
  private reportMetrics(metrics: any): void {
    this.reportQueue.push(metrics);

    // Batch reports to reduce network overhead
    if (this.reportQueue.length >= 10) {
      this.flushReports();
    }
  }

  /**
   * Flush queued reports
   */
  private flushReports(): void {
    if (this.reportQueue.length === 0) return;

    const reports = [...this.reportQueue];
    this.reportQueue = [];

    // Send to monitoring endpoint
    fetch('/api/performance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reports,
        timestamp: Date.now(),
        sessionId: this.getSessionId(),
      }),
    }).catch(err => console.error('Failed to send performance metrics:', err));
  }

  /**
   * Start reporting cycle
   */
  private startReportingCycle(): void {
    // Flush reports every 30 seconds
    this.reportTimer = setInterval(() => {
      this.flushReports();
    }, 30000);

    // Flush on page unload
    window.addEventListener('beforeunload', () => {
      this.flushReports();
    });
  }

  /**
   * Get or create session ID
   */
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem('performance_session_id');
    if (!sessionId) {
      sessionId = `perf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem('performance_session_id', sessionId);
    }
    return sessionId;
  }

  /**
   * Get current metrics
   */
  public getMetrics(): PerformanceMetrics {
    return { ...this.metrics };
  }

  /**
   * Get performance score (0-100)
   */
  public getPerformanceScore(): number {
    let score = 100;
    const weights = {
      lcp: 25,
      fid: 25,
      cls: 25,
      fcp: 15,
      ttfb: 10,
    };

    Object.entries(weights).forEach(([metric, weight]) => {
      const value = this.metrics[metric as keyof PerformanceMetrics];
      const threshold = this.thresholds[metric as keyof PerformanceThresholds];
      
      if (value && threshold) {
        if (value > threshold.needsImprovement) {
          score -= weight;
        } else if (value > threshold.good) {
          score -= weight * 0.5;
        }
      }
    });

    return Math.max(0, Math.round(score));
  }

  /**
   * Mark a custom performance mark
   */
  public mark(name: string): void {
    performance.mark(name);
  }

  /**
   * Measure between two marks
   */
  public measure(name: string, startMark: string, endMark?: string): number {
    if (endMark) {
      performance.measure(name, startMark, endMark);
    } else {
      performance.measure(name, startMark);
    }

    const measures = performance.getEntriesByName(name, 'measure');
    const measure = measures[measures.length - 1];
    
    if (measure) {
      this.reportMetrics({
        customMeasure: {
          name,
          duration: measure.duration,
          timestamp: Date.now(),
        },
      });
      return measure.duration;
    }

    return 0;
  }

  /**
   * Clean up observers
   */
  public destroy(): void {
    this.observers.forEach(observer => observer.disconnect());
    this.observers.clear();
    
    if (this.reportTimer) {
      clearInterval(this.reportTimer);
    }
    
    this.flushReports();
  }
}

// Export singleton instance
export const performanceMonitor = new PerformanceMonitor();

// Export React hook for performance tracking
export function usePerformanceTracking(componentName: string) {
  useEffect(() => {
    const startTime = performance.now();
    
    return () => {
      const renderTime = performance.now() - startTime;
      performanceMonitor.trackComponentRender(componentName, renderTime);
    };
  }, [componentName]);
}

export default PerformanceMonitor;
