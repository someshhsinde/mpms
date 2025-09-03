import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home, Bug } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  errorCount: number;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      errorCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
      errorCount: 0,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log error to monitoring service
    this.logErrorToService(error, errorInfo);
    
    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Update state with error details
    this.setState((prevState) => ({
      errorInfo,
      errorCount: prevState.errorCount + 1,
    }));

    // Store error in localStorage for debugging
    this.storeErrorForDebugging(error, errorInfo);
  }

  logErrorToService = (error: Error, errorInfo: ErrorInfo) => {
    const errorData = {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    // In production, send to error tracking service (e.g., Sentry)
    console.error('Error logged to service:', errorData);

    // Send to backend logging endpoint
    fetch('/api/errors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(errorData),
    }).catch(err => console.error('Failed to log error:', err));
  };

  storeErrorForDebugging = (error: Error, errorInfo: ErrorInfo) => {
    const errors = JSON.parse(localStorage.getItem('app_errors') || '[]');
    errors.push({
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      timestamp: new Date().toISOString(),
    });
    
    // Keep only last 10 errors
    if (errors.length > 10) {
      errors.shift();
    }
    
    localStorage.setItem('app_errors', JSON.stringify(errors));
  };

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  handleReportBug = () => {
    const error = this.state.error;
    const errorInfo = this.state.errorInfo;
    
    const reportData = {
      error: error?.message,
      stack: error?.stack,
      componentStack: errorInfo?.componentStack,
      url: window.location.href,
      timestamp: new Date().toISOString(),
    };

    // Open email client with error details
    const subject = encodeURIComponent('Bug Report: Application Error');
    const body = encodeURIComponent(`
Error Details:
--------------
${JSON.stringify(reportData, null, 2)}

Please describe what you were doing when this error occurred:
[Your description here]
    `);

    window.location.href = `mailto:support@prisonsystem.gov?subject=${subject}&body=${body}`;
  };

  render() {
    if (this.state.hasError) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return <>{this.props.fallback}</>;
      }

      const { error, errorInfo, errorCount } = this.state;
      const isDevelopment = process.env.NODE_ENV === 'development';

      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <Card className="max-w-2xl w-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-6 w-6" />
                Oops! Something went wrong
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertTitle>Application Error</AlertTitle>
                <AlertDescription>
                  We encountered an unexpected error. The incident has been logged and our team will investigate it.
                  {errorCount > 2 && (
                    <p className="mt-2 font-semibold">
                      Multiple errors detected. Please refresh the page.
                    </p>
                  )}
                </AlertDescription>
              </Alert>

              {/* Error details in development mode */}
              {isDevelopment && error && (
                <div className="space-y-2">
                  <div className="p-4 bg-muted rounded-lg">
                    <h3 className="font-semibold mb-2">Error Message:</h3>
                    <code className="text-sm text-destructive">{error.message}</code>
                  </div>

                  {error.stack && (
                    <details className="cursor-pointer">
                      <summary className="font-semibold mb-2">Stack Trace</summary>
                      <pre className="p-4 bg-muted rounded-lg overflow-auto text-xs">
                        {error.stack}
                      </pre>
                    </details>
                  )}

                  {errorInfo?.componentStack && (
                    <details className="cursor-pointer">
                      <summary className="font-semibold mb-2">Component Stack</summary>
                      <pre className="p-4 bg-muted rounded-lg overflow-auto text-xs">
                        {errorInfo.componentStack}
                      </pre>
                    </details>
                  )}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-wrap gap-2">
                <Button onClick={this.handleReset} variant="default">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={this.handleReload} variant="outline">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reload Page
                </Button>
                <Button onClick={this.handleGoHome} variant="outline">
                  <Home className="h-4 w-4 mr-2" />
                  Go to Dashboard
                </Button>
                <Button onClick={this.handleReportBug} variant="destructive">
                  <Bug className="h-4 w-4 mr-2" />
                  Report Bug
                </Button>
              </div>

              {/* Support information */}
              <div className="pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  If this problem persists, please contact support:
                </p>
                <div className="mt-2 space-y-1">
                  <p className="text-sm">
                    <strong>Email:</strong> support@prisonsystem.gov
                  </p>
                  <p className="text-sm">
                    <strong>Phone:</strong> 1-800-PRISON-1
                  </p>
                  <p className="text-sm">
                    <strong>Error ID:</strong> {Date.now().toString(36).toUpperCase()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

// Hook for functional components to handle errors
export function useErrorHandler() {
  return (error: Error, errorInfo?: ErrorInfo) => {
    console.error('Error caught by useErrorHandler:', error, errorInfo);
    
    // You can also trigger state updates or side effects here
    // For example, showing a toast notification
    if (typeof window !== 'undefined' && window.location) {
      // Store error and redirect to error page
      sessionStorage.setItem('last_error', JSON.stringify({
        message: error.message,
        stack: error.stack,
        info: errorInfo,
      }));
    }
  };
}

// Higher-order component for wrapping components with error boundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: ReactNode
) {
  return (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  );
}

export default ErrorBoundary;
