import { Shield, Camera, AlertTriangle, Users, Settings, Activity, Eye, MapPin, Video, Home, FileBarChart, LogOut, User, Bot, Cog, Wrench, Brain, Briefcase, Heart, Scale, GraduationCap, DollarSign, MessageSquare, Truck, Zap, Fingerprint, ShieldAlert, Siren, ShoppingCart, Utensils, TrendingUp, AlertOctagon, Gauge, Network } from 'lucide-react';
import { cn } from './ui/utils';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';

type ViewType = 'overview' | 'surveillance' | 'incidents' | 'tracking' | 'system' | 'webrtc-demo' | 'users' | 'visitors' | 'cells' | 'reports' | 'ai-assistant' | 'enhanced-ai' | 'settings' | 'maintenance' | 'prisoners' | 'staff' | 'medical' | 'legal' | 'education' | 'finance' | 'communication' | 'transportation' | 'anomaly-detection' | 'biometric-access' | 'intelligence-threat' | 'emergency' | 'commissary' | 'meal-planning' | 'predictive-analytics' | 'incident-prediction' | 'performance' | 'integrated-surveillance';

interface NavigationProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
}

export function Navigation({ currentView, onViewChange }: NavigationProps) {
  const { user, signOut, hasPermission } = useAuth();

  const navItems = [
    { id: 'overview' as const, label: 'Overview', icon: Activity, permission: null },
    { id: 'surveillance' as const, label: 'Surveillance', icon: Camera, permission: 'view_surveillance' },
    { id: 'integrated-surveillance' as const, label: 'Integrated Network', icon: Network, permission: 'manage_system' },
    { id: 'incidents' as const, label: 'Incidents', icon: AlertTriangle, permission: 'manage_incidents' },
    { id: 'prisoners' as const, label: 'Prisoner Management', icon: Users, permission: 'manage_system' },
    { id: 'tracking' as const, label: 'Inmate Tracking', icon: MapPin, permission: 'access_tracking' },
    { id: 'visitors' as const, label: 'Visitor Management', icon: Users, permission: 'manage_visitors' },
    { id: 'cells' as const, label: 'Cell Management', icon: Home, permission: 'manage_system' },
    { id: 'staff' as const, label: 'Staff Management', icon: Briefcase, permission: 'manage_users' },
    { id: 'medical' as const, label: 'Medical Records', icon: Heart, permission: 'manage_system' },
    { id: 'legal' as const, label: 'Legal Affairs', icon: Scale, permission: 'manage_system' },
    { id: 'education' as const, label: 'Education & Programs', icon: GraduationCap, permission: 'manage_system' },
    { id: 'finance' as const, label: 'Finance & Budget', icon: DollarSign, permission: 'manage_system' },
    { id: 'communication' as const, label: 'Communication Hub', icon: MessageSquare, permission: null },
    { id: 'transportation' as const, label: 'Transportation', icon: Truck, permission: 'manage_system' },
    { id: 'biometric-access' as const, label: 'Biometric Access', icon: Fingerprint, permission: 'manage_system' },
    { id: 'intelligence-threat' as const, label: 'Intelligence & Threat', icon: ShieldAlert, permission: 'manage_system' },
    { id: 'anomaly-detection' as const, label: 'Anomaly Detection', icon: Zap, permission: 'manage_system' },
    { id: 'emergency' as const, label: 'Emergency Response', icon: Siren, permission: 'manage_system' },
    { id: 'commissary' as const, label: 'Commissary', icon: ShoppingCart, permission: 'manage_system' },
    { id: 'meal-planning' as const, label: 'Meal Planning', icon: Utensils, permission: 'manage_system' },
    { id: 'predictive-analytics' as const, label: 'Predictive Analytics', icon: TrendingUp, permission: 'manage_system' },
    { id: 'incident-prediction' as const, label: 'Incident Prediction', icon: AlertOctagon, permission: 'manage_system' },
    { id: 'reports' as const, label: 'Reports & Analytics', icon: FileBarChart, permission: 'view_all_reports' },
    { id: 'ai-assistant' as const, label: 'AI Assistant', icon: Bot, permission: null },
    { id: 'enhanced-ai' as const, label: 'Enhanced AI', icon: Brain, permission: null },
    { id: 'users' as const, label: 'User Management', icon: User, permission: 'manage_users' },
    { id: 'system' as const, label: 'System Status', icon: Settings, permission: 'manage_system' },
    { id: 'performance' as const, label: 'Performance', icon: Gauge, permission: 'manage_system' },
    { id: 'maintenance' as const, label: 'Maintenance', icon: Wrench, permission: 'manage_system' },
    { id: 'settings' as const, label: 'Settings Console', icon: Cog, permission: 'manage_system' },
    { id: 'webrtc-demo' as const, label: 'WebRTC Demo', icon: Video, permission: null },
  ];

  const filteredNavItems = navItems.filter(item => 
    !item.permission || hasPermission(item.permission)
  );

  return (
    <nav className="fixed left-0 top-0 h-screen w-64 bg-card border-r border-border">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-lg font-medium">PrisonAI</h1>
            <p className="text-sm text-muted-foreground">Security Management</p>
          </div>
        </div>
        
        <div className="space-y-2">
          {filteredNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors",
                  currentView === item.id
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                {item.label}
              </button>
            );
          })}
        </div>
        
        <div className="mt-8 pt-6 border-t border-border space-y-4">
          {/* User Info */}
          {user && (
            <div className="space-y-2">
              <div className="flex items-center gap-3 px-3 py-2">
                <User className="h-5 w-5 text-muted-foreground" />
                <div className="text-sm flex-1">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-muted-foreground">{user.email}</p>
                </div>
              </div>
              <div className="px-3">
                <Badge variant="outline" className="text-xs">
                  {user.role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </Badge>
              </div>
            </div>
          )}
          
          {/* Facility Info */}
          <div className="flex items-center gap-3 px-3 py-2">
            <Eye className="h-5 w-5 text-muted-foreground" />
            <div className="text-sm">
              <p className="font-medium">Facility Alpha</p>
              <p className="text-muted-foreground">Maximum Security</p>
            </div>
          </div>
          
          {/* Sign Out */}
          <div className="px-3">
            <Button 
              variant="outline" 
              size="sm" 
              onClick={signOut}
              className="w-full"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}