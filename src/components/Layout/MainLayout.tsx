import { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { Button } from '../ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Badge } from '../ui/badge';
import { Input } from '../ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';
import { cn } from '../../lib/utils';
import {
  LayoutDashboard, Users, Shield, Video, UserCheck,
  Scale, Heart, GraduationCap, DollarSign, AlertTriangle,
  FileText, BarChart3, Settings, Bell, Search, Menu,
  ChevronLeft, ChevronRight, LogOut, User, HelpCircle,
  Home, Building, Package, ClipboardList, Activity,
  Fingerprint, Calendar, Map, Lock, Sun, Moon,
  Camera, Siren, UserPlus, Briefcase
} from 'lucide-react';

interface NavItem {
  title: string;
  href: string;
  icon: React.ReactNode;
  badge?: string;
  subItems?: {
    title: string;
    href: string;
  }[];
}

interface Notification {
  id: string;
  title: string;
  description: string;
  type: 'alert' | 'warning' | 'info' | 'success';
  time: string;
  read: boolean;
}

export function MainLayout() {
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: '1',
      title: 'Critical Incident',
      description: 'Violence reported in Block A',
      type: 'alert',
      time: '5 min ago',
      read: false
    },
    {
      id: '2',
      title: 'Medical Emergency',
      description: 'Inmate requires immediate attention',
      type: 'warning',
      time: '15 min ago',
      read: false
    },
    {
      id: '3',
      title: 'Visitor Arrival',
      description: '3 scheduled visitors have checked in',
      type: 'info',
      time: '1 hour ago',
      read: true
    }
  ]);

  const mainNavItems: NavItem[] = [
    {
      title: 'Dashboard',
      href: '/',
      icon: <LayoutDashboard className="h-5 w-5" />
    },
    {
      title: 'Inmate Management',
      href: '/inmates',
      icon: <Users className="h-5 w-5" />,
      badge: '1,847',
      subItems: [
        { title: 'All Inmates', href: '/inmates' },
        { title: 'New Intake', href: '/inmates/intake' },
        { title: 'Classification', href: '/inmates/classification' },
        { title: 'Housing', href: '/inmates/housing' }
      ]
    },
    {
      title: 'Security',
      href: '/security',
      icon: <Shield className="h-5 w-5" />,
      subItems: [
        { title: 'Overview', href: '/security' },
        { title: 'CCTV Monitoring', href: '/security/cctv' },
        { title: 'Access Control', href: '/security/access' },
        { title: 'Patrol Management', href: '/security/patrol' },
        { title: 'Threat Detection', href: '/security/threats' }
      ]
    },
    {
      title: 'Incident Reports',
      href: '/incidents',
      icon: <AlertTriangle className="h-5 w-5" />,
      badge: '4'
    },
    {
      title: 'Staff Management',
      href: '/staff',
      icon: <Briefcase className="h-5 w-5" />
    },
    {
      title: 'Visitor Management',
      href: '/visitors',
      icon: <UserCheck className="h-5 w-5" />,
      badge: '18'
    },
    {
      title: 'Legal Affairs',
      href: '/legal',
      icon: <Scale className="h-5 w-5" />
    },
    {
      title: 'Medical Records',
      href: '/medical',
      icon: <Heart className="h-5 w-5" />
    },
    {
      title: 'Education Programs',
      href: '/education',
      icon: <GraduationCap className="h-5 w-5" />
    },
    {
      title: 'Finance',
      href: '/finance',
      icon: <DollarSign className="h-5 w-5" />
    },
    {
      title: 'Facility Management',
      href: '/facility',
      icon: <Building className="h-5 w-5" />,
      subItems: [
        { title: 'Overview', href: '/facility' },
        { title: 'Maintenance', href: '/facility/maintenance' },
        { title: 'Inventory', href: '/facility/inventory' },
        { title: 'Work Orders', href: '/facility/work-orders' }
      ]
    },
    {
      title: 'Reports & Analytics',
      href: '/reports',
      icon: <BarChart3 className="h-5 w-5" />
    }
  ];

  const quickActions = [
    { icon: <Siren className="h-4 w-4" />, label: 'Emergency', color: 'bg-red-500' },
    { icon: <UserPlus className="h-4 w-4" />, label: 'New Intake', color: 'bg-blue-500' },
    { icon: <Camera className="h-4 w-4" />, label: 'CCTV', color: 'bg-purple-500' },
    { icon: <FileText className="h-4 w-4" />, label: 'Report', color: 'bg-green-500' }
  ];

  const unreadNotifications = notifications.filter(n => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'info': return <Bell className="h-4 w-4 text-blue-500" />;
      case 'success': return <CheckCircle className="h-4 w-4 text-green-500" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  return (
    <div className={cn("flex h-screen bg-background", darkMode && "dark")}>
      {/* Sidebar */}
      <aside className={cn(
        "flex flex-col border-r bg-card transition-all duration-300",
        sidebarCollapsed ? "w-16" : "w-64"
      )}>
        {/* Logo/Header */}
        <div className="flex h-16 items-center justify-between border-b px-4">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2">
              <Shield className="h-8 w-8 text-primary" />
              <div>
                <h2 className="text-lg font-semibold">SecureGuard</h2>
                <p className="text-xs text-muted-foreground">AI Prison System</p>
              </div>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className={cn(sidebarCollapsed && "mx-auto")}
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>

        {/* Quick Actions */}
        {!sidebarCollapsed && (
          <div className="p-4 border-b">
            <p className="text-xs text-muted-foreground mb-2">Quick Actions</p>
            <div className="grid grid-cols-4 gap-2">
              {quickActions.map((action, index) => (
                <TooltipProvider key={index}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        size="sm"
                        className={cn(
                          "h-10 w-full p-0",
                          action.color,
                          "hover:opacity-90 text-white"
                        )}
                      >
                        {action.icon}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>{action.label}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-2">
          <ul className="space-y-1">
            {mainNavItems.map((item) => (
              <li key={item.href}>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Link
                        to={item.href}
                        className={cn(
                          "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent",
                          location.pathname === item.href && "bg-accent",
                          sidebarCollapsed && "justify-center"
                        )}
                      >
                        {item.icon}
                        {!sidebarCollapsed && (
                          <>
                            <span className="flex-1">{item.title}</span>
                            {item.badge && (
                              <Badge variant="secondary" className="ml-auto">
                                {item.badge}
                              </Badge>
                            )}
                          </>
                        )}
                      </Link>
                    </TooltipTrigger>
                    {sidebarCollapsed && (
                      <TooltipContent side="right">
                        <p>{item.title}</p>
                      </TooltipContent>
                    )}
                  </Tooltip>
                </TooltipProvider>
                {!sidebarCollapsed && item.subItems && (
                  <ul className="ml-9 mt-1 space-y-1">
                    {item.subItems.map((subItem) => (
                      <li key={subItem.href}>
                        <Link
                          to={subItem.href}
                          className={cn(
                            "block rounded-lg px-3 py-1 text-sm text-muted-foreground hover:text-foreground hover:bg-accent",
                            location.pathname === subItem.href && "text-foreground bg-accent"
                          )}
                        >
                          {subItem.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Bottom Section */}
        <div className="border-t p-2">
          {!sidebarCollapsed ? (
            <div className="space-y-1">
              <Link
                to="/settings"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-accent"
              >
                <Settings className="h-5 w-5" />
                <span>Settings</span>
              </Link>
              <Link
                to="/help"
                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-accent"
              >
                <HelpCircle className="h-5 w-5" />
                <span>Help & Support</span>
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              <Button variant="ghost" size="icon" className="mx-auto">
                <Settings className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="mx-auto">
                <HelpCircle className="h-5 w-5" />
              </Button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between border-b bg-card px-6">
          <div className="flex items-center gap-4 flex-1">
            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="h-5 w-5" />
            </Button>
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search inmates, staff, incidents..."
                className="pl-10 pr-4"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <Bell className="h-5 w-5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                      {unreadNotifications}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  Notifications
                  <Button variant="ghost" size="sm" className="h-auto p-0 text-xs">
                    Mark all as read
                  </Button>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifications.map((notification) => (
                  <DropdownMenuItem key={notification.id} className="flex items-start gap-3 p-3">
                    {getNotificationIcon(notification.type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="text-xs text-muted-foreground">{notification.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                    </div>
                    {!notification.read && (
                      <div className="h-2 w-2 rounded-full bg-blue-500" />
                    )}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem className="justify-center">
                  View all notifications
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/avatar.jpg" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                  <div className="text-left hidden md:block">
                    <p className="text-sm font-medium">John Doe</p>
                    <p className="text-xs text-muted-foreground">Warden</p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Activity className="mr-2 h-4 w-4" />
                  Activity Log
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto bg-muted/30 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
