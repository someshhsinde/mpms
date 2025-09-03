import React, { ReactNode } from 'react';
import { Navigation } from '@/components/Navigation';
import { RealTimeAlerts } from '@/components/RealTimeAlerts';
import { Toaster } from '@/components/ui/sonner';
import { useAppStore } from '@/store/useAppStore';
import { cn } from '@/components/ui/utils';

interface MainLayoutProps {
  children: ReactNode;
  showAlerts?: boolean;
  className?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  showAlerts = true,
  className,
}) => {
  const { sidebarOpen, activeView, setActiveView } = useAppStore();
  const [alertsVisible, setAlertsVisible] = React.useState(showAlerts);

  return (
    <div className="min-h-screen bg-background">
      <Navigation 
        currentView={activeView} 
        onViewChange={setActiveView}
      />
      
      <main className={cn(
        'transition-all duration-300',
        sidebarOpen ? 'pl-64' : 'pl-16',
        className
      )}>
        <div className="flex gap-6 p-6">
          {/* Main Content */}
          <div className="flex-1">
            {children}
          </div>
          
          {/* Real-time Alerts Sidebar */}
          {showAlerts && alertsVisible && (
            <div className="w-80 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-medium">Live Alerts</h2>
                <button
                  onClick={() => setAlertsVisible(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close alerts"
                >
                  ×
                </button>
              </div>
              <RealTimeAlerts />
            </div>
          )}
        </div>
        
        {/* Show alerts button when sidebar is hidden */}
        {showAlerts && !alertsVisible && (
          <button
            onClick={() => setAlertsVisible(true)}
            className="fixed top-4 right-4 z-50 bg-primary text-primary-foreground rounded-full p-3 shadow-lg hover:shadow-xl transition-shadow"
            aria-label="Show alerts"
          >
            <span className="relative">
              🔔
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
            </span>
          </button>
        )}
      </main>
      
      {/* Toast notifications */}
      <Toaster position="top-right" richColors />
    </div>
  );
};
