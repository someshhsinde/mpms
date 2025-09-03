import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { DashboardOverview } from './components/DashboardOverview';
import { SurveillanceMonitor } from './components/SurveillanceMonitor';
import { IncidentManagement } from './components/IncidentManagement';
import { SystemStatus } from './components/SystemStatus';
import { InmateTracking } from './components/InmateTracking';
import { WebRTCDemo } from './components/WebRTCDemo';
import { UserManagement } from './components/UserManagement';
import { VisitorManagement } from './components/VisitorManagement';
import { CellManagement } from './components/CellManagement';
import { ReportsAnalytics } from './components/ReportsAnalytics';
import { AIAssistant } from './components/AIAssistant';
import { EnhancedAIAssistant } from './components/EnhancedAIAssistant';
import { SettingsConsole } from './components/SettingsConsole';
import { SystemMaintenance } from './components/SystemMaintenance';
import { Navigation } from './components/Navigation';
import { RealTimeAlerts } from './components/RealTimeAlerts';
import { PrisonerManagement } from './components/PrisonerManagement';
import { StaffManagement } from './components/StaffManagement';
import { MedicalRecords } from './components/MedicalRecords';
import { TransportationManagement } from './components/TransportationManagement';
import { AdvancedAnomalyDetection } from './components/AdvancedAnomalyDetection';
import { BiometricAccessControl } from './components/BiometricAccessControl';
import { IntelligenceThreatAssessment } from './components/IntelligenceThreatAssessment';
import { LegalAffairs } from './components/LegalAffairs';
import { EducationPrograms } from './components/EducationPrograms';
import { FinanceManagement } from './components/FinanceManagement';
import { CommunicationHub } from './components/CommunicationHub';
import { EmergencyResponse } from './components/EmergencyResponse';
import { CommissaryManagement } from './components/CommissaryManagement';
import { MealPlanning } from './components/MealPlanning';
import { PredictiveAnalytics } from './components/PredictiveAnalytics';
import { IncidentPredictionDashboard } from './components/IncidentPredictionDashboard';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { IntegratedSurveillanceNetwork } from './components/IntegratedSurveillanceNetwork';
import { Toaster } from './components/ui/sonner';

type ViewType = 'overview' | 'surveillance' | 'incidents' | 'tracking' | 'system' | 'webrtc-demo' | 'users' | 'visitors' | 'cells' | 'reports' | 'ai-assistant' | 'enhanced-ai' | 'settings' | 'maintenance' | 'prisoners' | 'staff' | 'medical' | 'legal' | 'education' | 'finance' | 'communication' | 'transportation' | 'anomaly-detection' | 'biometric-access' | 'intelligence-threat' | 'emergency' | 'commissary' | 'meal-planning' | 'predictive-analytics' | 'incident-prediction' | 'performance' | 'integrated-surveillance';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentView, setCurrentView] = useState<ViewType>('overview');
  const [showAlerts, setShowAlerts] = useState(true);

  // Initialize demo data when component mounts
  useEffect(() => {
    const initializeData = async () => {
      try {
        console.log('Initializing demo data and users...');
        
        // First, initialize all demo data including users
        const initResponse = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/initialize-data`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
          },
        });
        
        if (initResponse.ok) {
          const result = await initResponse.json();
          console.log('Demo data initialized:', result);
        } else {
          console.warn('Demo data initialization failed, trying demo users only...');
          
          // If initialization fails, try creating just demo users
          const usersResponse = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/create-demo-users`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
            },
          });
          
          if (usersResponse.ok) {
            const usersResult = await usersResponse.json();
            console.log('Demo users created:', usersResult);
          }
        }
      } catch (error) {
        console.error('Failed to initialize data:', error);
        
        // Last resort: try to create demo users
        try {
          await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/create-demo-users`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
            },
          });
          console.log('Fallback demo users creation attempted');
        } catch (fallbackError) {
          console.error('Fallback demo users creation failed:', fallbackError);
        }
      }
    };

    initializeData();
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'overview':
        return <DashboardOverview />;
      case 'surveillance':
        return <SurveillanceMonitor />;
      case 'incidents':
        return <IncidentManagement />;
      case 'tracking':
        return <InmateTracking />;
      case 'system':
        return <SystemStatus />;
      case 'webrtc-demo':
        return <WebRTCDemo />;
      case 'users':
        return <UserManagement />;
      case 'visitors':
        return <VisitorManagement />;
      case 'cells':
        return <CellManagement />;
      case 'reports':
        return <ReportsAnalytics />;
      case 'ai-assistant':
        return <AIAssistant />;
      case 'enhanced-ai':
        return <EnhancedAIAssistant />;
      case 'settings':
        return <SettingsConsole />;
      case 'maintenance':
        return <SystemMaintenance />;
      case 'prisoners':
        return <PrisonerManagement />;
      case 'staff':
        return <StaffManagement />;
      case 'medical':
        return <MedicalRecords />;
      case 'legal':
        return <LegalAffairs />;
      case 'education':
        return <EducationPrograms />;
      case 'finance':
        return <FinanceManagement />;
      case 'communication':
        return <CommunicationHub />;
      case 'transportation':
        return <TransportationManagement />;
      case 'anomaly-detection':
        return <AdvancedAnomalyDetection />;
      case 'biometric-access':
        return <BiometricAccessControl />;
      case 'intelligence-threat':
        return <IntelligenceThreatAssessment />;
      case 'emergency':
        return <EmergencyResponse />;
      case 'commissary':
        return <CommissaryManagement />;
      case 'meal-planning':
        return <MealPlanning />;
      case 'predictive-analytics':
        return <PredictiveAnalytics />;
      case 'incident-prediction':
        return <IncidentPredictionDashboard />;
      case 'performance':
        return <PerformanceDashboard />;
      case 'integrated-surveillance':
        return <IntegratedSurveillanceNetwork />;
      default:
        return <DashboardOverview />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />
      <main className="pl-64">
        <div className="flex gap-6 p-6">
          {/* Main Content */}
          <div className="flex-1">
            {renderView()}
          </div>
          
          {/* Real-time Alerts Sidebar */}
          {showAlerts && (
            <div className="w-80 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-medium">Live Alerts</h2>
                <button
                  onClick={() => setShowAlerts(false)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  ×
                </button>
              </div>
              <RealTimeAlerts />
            </div>
          )}
        </div>
        
        {/* Show alerts button when sidebar is hidden */}
        {!showAlerts && (
          <button
            onClick={() => setShowAlerts(true)}
            className="fixed top-4 right-4 z-50 bg-primary text-primary-foreground rounded-full p-3 shadow-lg hover:shadow-xl transition-shadow"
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
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}