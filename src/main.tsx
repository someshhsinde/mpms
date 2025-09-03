import { createRoot } from "react-dom/client";
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary';
import { performanceMonitor } from './services/performanceMonitor';
import "./index.css";

// Initialize performance monitoring
if (typeof window !== 'undefined') {
  // Start monitoring performance metrics
  console.log('Performance monitoring initialized');
  
  // Log initial page load metrics after page fully loads
  window.addEventListener('load', () => {
    setTimeout(() => {
      const metrics = performanceMonitor.getMetrics();
      const score = performanceMonitor.getPerformanceScore();
      console.log('Initial Performance Metrics:', metrics);
      console.log('Initial Performance Score:', score);
    }, 1000);
  });
}

// Render app with error boundary
createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
  