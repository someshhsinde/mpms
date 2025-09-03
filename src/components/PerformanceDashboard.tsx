import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Progress } from '../components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '../components/ui/alert';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Gauge, 
  TrendingDown,
  TrendingUp,
  RefreshCcw,
  Download,
  Eye
} from 'lucide-react';
import { performanceMonitor } from '../services/performanceMonitor';

interface MetricCardProps {
  title: string;
  value: number | undefined;
  unit: string;
  threshold: { good: number; needsImprovement: number };
  icon: React.ReactNode;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, unit, threshold, icon }) => {
  const getStatus = () => {
    if (!value) return 'unknown';
    if (value <= threshold.good) return 'good';
    if (value <= threshold.needsImprovement) return 'needs-improvement';
    return 'poor';
  };

  const getStatusColor = () => {
    const status = getStatus();
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50';
      case 'needs-improvement': return 'text-yellow-600 bg-yellow-50';
      case 'poor': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusBadge = () => {
    const status = getStatus();
    switch (status) {
      case 'good': return <Badge className="bg-green-100 text-green-800">Good</Badge>;
      case 'needs-improvement': return <Badge className="bg-yellow-100 text-yellow-800">Needs Improvement</Badge>;
      case 'poor': return <Badge className="bg-red-100 text-red-800">Poor</Badge>;
      default: return <Badge variant="outline">No Data</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg ${getStatusColor()}`}>
              {icon}
            </div>
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
          </div>
          {getStatusBadge()}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {value ? `${value.toFixed(0)}${unit}` : 'N/A'}
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          Target: {'<'}{threshold.good}{unit}
        </div>
      </CardContent>
    </Card>
  );
};

const PerformanceDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState(performanceMonitor.getMetrics());
  const [score, setScore] = useState(performanceMonitor.getPerformanceScore());
  const [refreshing, setRefreshing] = useState(false);
  const [issues, setIssues] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(performanceMonitor.getMetrics());
      setScore(performanceMonitor.getPerformanceScore());
      
      // Load performance issues from session storage
      const storedIssues = JSON.parse(sessionStorage.getItem('performance_issues') || '[]');
      setIssues(storedIssues.slice(-5)); // Show last 5 issues
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    // Force reload metrics
    window.location.reload();
  };

  const exportMetrics = () => {
    const data = {
      metrics,
      score,
      issues,
      timestamp: new Date().toISOString(),
      url: window.location.href,
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-metrics-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getScoreColor = () => {
    if (score >= 90) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreIcon = () => {
    if (score >= 90) return <CheckCircle className="w-8 h-8 text-green-600" />;
    if (score >= 50) return <AlertTriangle className="w-8 h-8 text-yellow-600" />;
    return <TrendingDown className="w-8 h-8 text-red-600" />;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Performance Dashboard</h1>
          <p className="text-muted-foreground">Monitor Core Web Vitals and application performance</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={exportMetrics}
            className="flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
            className="flex items-center gap-2"
          >
            <RefreshCcw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Performance Score */}
      <Card>
        <CardHeader>
          <CardTitle>Overall Performance Score</CardTitle>
          <CardDescription>
            Based on Core Web Vitals and custom metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {getScoreIcon()}
              <div>
                <div className={`text-4xl font-bold ${getScoreColor()}`}>
                  {score}
                </div>
                <div className="text-sm text-muted-foreground">out of 100</div>
              </div>
            </div>
            <div className="w-64">
              <Progress value={score} className="h-3" />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Poor (0-49)</span>
                <span>Needs Work (50-89)</span>
                <span>Good (90-100)</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Core Web Vitals */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Core Web Vitals</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <MetricCard
            title="LCP"
            value={metrics.lcp}
            unit="ms"
            threshold={{ good: 2500, needsImprovement: 4000 }}
            icon={<Eye className="w-5 h-5" />}
          />
          <MetricCard
            title="FID"
            value={metrics.fid}
            unit="ms"
            threshold={{ good: 100, needsImprovement: 300 }}
            icon={<Activity className="w-5 h-5" />}
          />
          <MetricCard
            title="CLS"
            value={metrics.cls ? metrics.cls * 1000 : undefined}
            unit=""
            threshold={{ good: 100, needsImprovement: 250 }}
            icon={<Gauge className="w-5 h-5" />}
          />
          <MetricCard
            title="FCP"
            value={metrics.fcp}
            unit="ms"
            threshold={{ good: 1800, needsImprovement: 3000 }}
            icon={<Clock className="w-5 h-5" />}
          />
          <MetricCard
            title="TTFB"
            value={metrics.ttfb}
            unit="ms"
            threshold={{ good: 800, needsImprovement: 1800 }}
            icon={<TrendingUp className="w-5 h-5" />}
          />
        </div>
      </div>

      {/* Custom Metrics */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Application Metrics</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">API Latency</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.apiLatency ? `${metrics.apiLatency.toFixed(0)}ms` : 'N/A'}
              </div>
              <div className="text-xs text-muted-foreground">Average response time</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Render Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.renderTime ? `${metrics.renderTime.toFixed(1)}ms` : 'N/A'}
              </div>
              <div className="text-xs text-muted-foreground">Component render</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Memory Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.memoryUsage ? `${(metrics.memoryUsage * 100).toFixed(1)}%` : 'N/A'}
              </div>
              <div className="text-xs text-muted-foreground">JS heap utilization</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics.errorRate || 0}
              </div>
              <div className="text-xs text-muted-foreground">Failed API calls</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Issues */}
      {issues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600" />
              Recent Performance Issues
            </CardTitle>
            <CardDescription>
              Last 5 performance issues detected
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {issues.map((issue, index) => (
                <Alert key={index} className="py-2">
                  <AlertTitle className="text-sm">
                    {issue.metric.toUpperCase()}: {issue.value.toFixed(0)}
                    {issue.metric === 'memory' ? '%' : 'ms'}
                  </AlertTitle>
                  <AlertDescription className="text-xs">
                    {new Date(issue.timestamp).toLocaleString()} - {issue.url}
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {metrics.lcp && metrics.lcp > 2500 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Optimize Largest Contentful Paint</AlertTitle>
                <AlertDescription>
                  Consider lazy loading images, optimizing server response times, and reducing render-blocking resources.
                </AlertDescription>
              </Alert>
            )}
            {metrics.fid && metrics.fid > 100 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Improve First Input Delay</AlertTitle>
                <AlertDescription>
                  Break up long tasks, use web workers for heavy computations, and optimize third-party scripts.
                </AlertDescription>
              </Alert>
            )}
            {metrics.cls && metrics.cls > 0.1 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Reduce Cumulative Layout Shift</AlertTitle>
                <AlertDescription>
                  Set size attributes on images and videos, avoid inserting content above existing content.
                </AlertDescription>
              </Alert>
            )}
            {metrics.memoryUsage && metrics.memoryUsage > 0.7 && (
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>High Memory Usage Detected</AlertTitle>
                <AlertDescription>
                  Consider cleaning up event listeners, clearing timers, and removing DOM references when components unmount.
                </AlertDescription>
              </Alert>
            )}
            {score >= 90 && (
              <Alert className="border-green-200 bg-green-50">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <AlertTitle className="text-green-800">Excellent Performance!</AlertTitle>
                <AlertDescription className="text-green-700">
                  Your application is performing well. Continue monitoring to maintain these standards.
                </AlertDescription>
              </Alert>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export { PerformanceDashboard };
export default PerformanceDashboard;
