import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Login } from './components/Login';
import { MainLayout } from './components/Layout/MainLayout';

// Core Components
import { DashboardOverview } from './components/DashboardOverview';
import { SurveillanceMonitor } from './components/SurveillanceMonitor';
import { InmateTracking } from './components/InmateTracking';
import { SystemStatus } from './components/SystemStatus';

// Management Components
import { PrisonerManagement } from './components/PrisonerManagement';
import { StaffManagement } from './components/StaffManagement';
import { VisitorManagement } from './components/VisitorManagement';
import { CellManagement } from './components/CellManagement';

// New Comprehensive Components
import { LegalAffairs } from './components/LegalAffairs';
import { EducationPrograms } from './components/EducationPrograms';
import { FinanceManagement } from './components/FinanceManagement';
import { IncidentReporting } from './components/IncidentReporting';
import { MedicalRecords } from './components/MedicalRecords';

// System Components
import { ReportsAnalytics } from './components/ReportsAnalytics';
import { ReportsAnalyticsDashboard } from './components/ReportsAnalyticsDashboard';
import { PredictiveAnalytics } from './components/PredictiveAnalytics';
import { EmergencyResponse } from './components/EmergencyResponse';
import { AIAssistant } from './components/AIAssistant';
import { EnhancedAIAssistant } from './components/EnhancedAIAssistant';
import { SettingsConsole } from './components/SettingsConsole';
import { SystemMaintenance } from './components/SystemMaintenance';
import { UserManagement } from './components/UserManagement';
import { PerformanceDashboard } from './components/PerformanceDashboard';
import { IntegratedSurveillanceNetwork } from './components/IntegratedSurveillanceNetwork';

// UI Components
import { Toaster } from './components/ui/sonner';
import { useEffect } from 'react';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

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
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppContent() {
  // Initialize demo data when component mounts
  useEffect(() => {
    const initializeData = async () => {
      try {
        console.log('Initializing demo data and users...');
        
        const initResponse = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/initialize-data`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
          },
        });
        
        if (initResponse.ok) {
          const result = await initResponse.json();
          console.log('Demo data initialized:', result);
        }
      } catch (error) {
        console.error('Failed to initialize data:', error);
      }
    };

    initializeData();
  }, []);

  return (
    <Router>
      <Routes>
        {/* Login Route */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* Dashboard */}
          <Route index element={<DashboardOverview />} />
          
          {/* Inmate Management Routes */}
          <Route path="inmates" element={<PrisonerManagement />} />
          <Route path="inmates/intake" element={<PrisonerManagement />} />
          <Route path="inmates/classification" element={<PrisonerManagement />} />
          <Route path="inmates/housing" element={<CellManagement />} />
          
          {/* Security Routes */}
          <Route path="security" element={<SystemStatus />} />
          <Route path="security/cctv" element={<SurveillanceMonitor />} />
          <Route path="security/integrated" element={<IntegratedSurveillanceNetwork />} />
          <Route path="security/access" element={<SystemStatus />} />
          <Route path="security/patrol" element={<InmateTracking />} />
          <Route path="security/threats" element={<SystemStatus />} />
          
          {/* Core Management Routes */}
          <Route path="incidents" element={<IncidentReporting />} />
          <Route path="staff" element={<StaffManagement />} />
          <Route path="visitors" element={<VisitorManagement />} />
          <Route path="legal" element={<LegalAffairs />} />
          <Route path="medical" element={<MedicalRecords />} />
          <Route path="education" element={<EducationPrograms />} />
          <Route path="finance" element={<FinanceManagement />} />
          
          {/* Facility Management Routes */}
          <Route path="facility" element={<FacilityOverview />} />
          <Route path="facility/maintenance" element={<SystemMaintenance />} />
          <Route path="facility/inventory" element={<InventoryPlaceholder />} />
          <Route path="facility/work-orders" element={<WorkOrdersPlaceholder />} />
          
          {/* Reports & Analytics */}
          <Route path="reports" element={<ReportsAnalyticsDashboard />} />
          <Route path="analytics" element={<PredictiveAnalytics />} />
          <Route path="emergency" element={<EmergencyResponse />} />
          
          {/* System Routes */}
          <Route path="settings" element={<SettingsConsole />} />
          <Route path="help" element={<HelpCenter />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="ai-assistant" element={<AIAssistant />} />
          <Route path="ai-enhanced" element={<EnhancedAIAssistant />} />
          <Route path="performance" element={<PerformanceDashboard />} />
          
          {/* Catch all - redirect to dashboard */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
      
      {/* Toast notifications */}
      <Toaster position="top-right" richColors />
    </Router>
  );
}

// Placeholder Components
function FacilityOverview() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Facility Management</h1>
          <p className="text-muted-foreground">Manage facility operations, maintenance, and resources</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-2">Maintenance Requests</h3>
          <p className="text-3xl font-bold">12</p>
          <p className="text-sm text-muted-foreground">Pending work orders</p>
        </div>
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-2">Inventory Status</h3>
          <p className="text-3xl font-bold">87%</p>
          <p className="text-sm text-muted-foreground">Stock levels optimal</p>
        </div>
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-2">Energy Usage</h3>
          <p className="text-3xl font-bold">-5%</p>
          <p className="text-sm text-muted-foreground">vs. last month</p>
        </div>
      </div>
      <div className="bg-card border rounded-lg p-8">
        <p className="text-center text-muted-foreground">
          Full facility management features including maintenance scheduling, inventory tracking, 
          and resource optimization are being developed.
        </p>
      </div>
    </div>
  );
}

function InventoryPlaceholder() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium">Inventory Management</h1>
      <div className="bg-card border rounded-lg p-8 text-center">
        <p className="text-muted-foreground">
          Inventory tracking and management system coming soon...
        </p>
      </div>
    </div>
  );
}

function WorkOrdersPlaceholder() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-medium">Work Orders</h1>
      <div className="bg-card border rounded-lg p-8 text-center">
        <p className="text-muted-foreground">
          Work order management system coming soon...
        </p>
      </div>
    </div>
  );
}

function HelpCenter() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium mb-2">Help & Support</h1>
        <p className="text-muted-foreground">Get help with the AI-Enhanced Security Management System</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-4">Quick Start Guides</h3>
          <ul className="space-y-2 text-sm">
            <li>• Getting Started with the Dashboard</li>
            <li>• Managing Inmates and Staff</li>
            <li>• Security Monitoring Basics</li>
            <li>• Incident Reporting Procedures</li>
            <li>• Using the AI Assistant</li>
          </ul>
        </div>
        
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-4">Common Tasks</h3>
          <ul className="space-y-2 text-sm">
            <li>• Adding a New Inmate</li>
            <li>• Scheduling Visitor Appointments</li>
            <li>• Creating Incident Reports</li>
            <li>• Managing Staff Schedules</li>
            <li>• Generating Reports</li>
          </ul>
        </div>
        
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-4">Support Contact</h3>
          <div className="space-y-2 text-sm">
            <p>Email: support@secureguard.ai</p>
            <p>Phone: 1-800-SECURE-1</p>
            <p>Hours: 24/7 Emergency Support</p>
          </div>
        </div>
        
        <div className="bg-card border rounded-lg p-6">
          <h3 className="font-medium mb-4">System Information</h3>
          <div className="space-y-2 text-sm">
            <p>Version: 2.0.0</p>
            <p>Last Updated: January 2025</p>
            <p>License: Enterprise</p>
          </div>
        </div>
      </div>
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
