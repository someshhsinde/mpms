import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n/i18n';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { PrisonNavigation } from './components/PrisonNavigation';
import { PrisonDashboard } from './pages/PrisonDashboard';
import { Login } from './components/Login';
import { Toaster } from './components/ui/sonner';
import './App.css';

// Lazy load functional components
const PrisonerManagement = React.lazy(() => import('./components/PrisonerManagement').then(module => ({ default: module.PrisonerManagement })));
const StaffManagement = React.lazy(() => import('./components/StaffManagement').then(module => ({ default: module.StaffManagement })));
const VisitorManagement = React.lazy(() => import('./components/VisitorManagement').then(module => ({ default: module.VisitorManagement })));
const CellManagement = React.lazy(() => import('./components/CellManagement').then(module => ({ default: module.CellManagement })));
const IncidentManagement = React.lazy(() => import('./components/IncidentManagement').then(module => ({ default: module.IncidentManagement })));
const MedicalRecords = React.lazy(() => import('./components/MedicalRecords').then(module => ({ default: module.MedicalRecords })));
const EducationPrograms = React.lazy(() => import('./components/EducationPrograms').then(module => ({ default: module.EducationPrograms })));
const SurveillanceMonitor = React.lazy(() => import('./components/SurveillanceMonitor').then(module => ({ default: module.SurveillanceMonitor })));
const SystemStatus = React.lazy(() => import('./components/SystemStatus').then(module => ({ default: module.SystemStatus })));
const ReportsAnalytics = React.lazy(() => import('./components/ReportsAnalytics').then(module => ({ default: module.ReportsAnalytics })));
const SettingsConsole = React.lazy(() => import('./components/SettingsConsole').then(module => ({ default: module.SettingsConsole })));
const RealTimeAlerts = React.lazy(() => import('./components/RealTimeAlerts').then(module => ({ default: module.RealTimeAlerts })));
const WebRTCDemo = React.lazy(() => import('./components/WebRTCDemo').then(module => ({ default: module.WebRTCDemo })));
const BiometricAccessControl = React.lazy(() => import('./components/BiometricAccessControl').then(module => ({ default: module.BiometricAccessControl })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      cacheTime: 1000 * 60 * 10, // 10 minutes
    },
  },
});

function LoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

function PrisonAppContent() {
  const { user, loading } = useAuth();

  useEffect(() => {
    // Set initial language from localStorage or browser
    const savedLanguage = localStorage.getItem('preferredLanguage');
    if (savedLanguage && ['en', 'hi', 'mr'].includes(savedLanguage)) {
      i18n.changeLanguage(savedLanguage);
    }
  }, []);

  if (loading) {
    return <LoadingFallback />;
  }

  if (!user) {
    return <Login />;
  }

  return (
    <Router>
      <div className="min-h-screen bg-background">
        <PrisonNavigation />
        
        <main className="pt-16 lg:pl-64 transition-all duration-300">
          <Suspense fallback={<LoadingFallback />}>
            <Routes>
              <Route path="/" element={<PrisonDashboard />} />
              <Route path="/inmates" element={<PrisonerManagement />} />
              <Route path="/staff" element={<StaffManagement />} />
              <Route path="/visitors" element={<VisitorManagement />} />
              <Route path="/cells" element={<CellManagement />} />
              <Route path="/incidents" element={<IncidentManagement />} />
              <Route path="/medical" element={<MedicalRecords />} />
              <Route path="/rehabilitation" element={<EducationPrograms />} />
              <Route path="/security" element={<SystemStatus />} />
              <Route path="/cctv" element={<SurveillanceMonitor />} />
              <Route path="/reports" element={<ReportsAnalytics />} />
              <Route path="/notifications" element={<RealTimeAlerts />} />
              <Route path="/virtual-visits" element={<WebRTCDemo />} />
              <Route path="/biometrics" element={<BiometricAccessControl />} />
              <Route path="/settings" element={<SettingsConsole />} />
            </Routes>
          </Suspense>
        </main>
        
        <Toaster position="top-right" richColors />
      </div>
    </Router>
  );
}

export default function PrisonApp() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryClientProvider client={queryClient}>
        <I18nextProvider i18n={i18n}>
          <AuthProvider>
            <PrisonAppContent />
          </AuthProvider>
        </I18nextProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
