export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  SECURITY_CHIEF = 'security_chief',
  OFFICER = 'officer',
  GUARD = 'guard',
  STAFF = 'staff',
  VISITOR = 'visitor',
  READ_ONLY = 'read_only'
}

export enum PermissionType {
  // System permissions
  SYSTEM_ADMIN = 'system_admin',
  SYSTEM_CONFIG = 'system_config',
  SYSTEM_MONITOR = 'system_monitor',
  
  // User management
  USER_CREATE = 'user_create',
  USER_READ = 'user_read',
  USER_UPDATE = 'user_update',
  USER_DELETE = 'user_delete',
  
  // Inmate management
  INMATE_CREATE = 'inmate_create',
  INMATE_READ = 'inmate_read',
  INMATE_UPDATE = 'inmate_update',
  INMATE_DELETE = 'inmate_delete',
  INMATE_TRANSFER = 'inmate_transfer',
  
  // Incident management
  INCIDENT_CREATE = 'incident_create',
  INCIDENT_READ = 'incident_read',
  INCIDENT_UPDATE = 'incident_update',
  INCIDENT_DELETE = 'incident_delete',
  INCIDENT_RESOLVE = 'incident_resolve',
  
  // Visitor management
  VISITOR_CREATE = 'visitor_create',
  VISITOR_READ = 'visitor_read',
  VISITOR_UPDATE = 'visitor_update',
  VISITOR_DELETE = 'visitor_delete',
  VISITOR_APPROVE = 'visitor_approve',
  
  // Cell management
  CELL_CREATE = 'cell_create',
  CELL_READ = 'cell_read',
  CELL_UPDATE = 'cell_update',
  CELL_DELETE = 'cell_delete',
  CELL_ASSIGN = 'cell_assign',
  
  // Surveillance
  SURVEILLANCE_VIEW = 'surveillance_view',
  SURVEILLANCE_CONTROL = 'surveillance_control',
  SURVEILLANCE_RECORD = 'surveillance_record',
  SURVEILLANCE_EXPORT = 'surveillance_export',
  
  // Reports
  REPORT_CREATE = 'report_create',
  REPORT_READ = 'report_read',
  REPORT_EXPORT = 'report_export',
  REPORT_SCHEDULE = 'report_schedule',
  
  // AI Assistant
  AI_ACCESS = 'ai_access',
  AI_CONFIG = 'ai_config',
  AI_TRAIN = 'ai_train'
}

export interface User {
  id: string;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  permissions: PermissionType[];
  department?: string;
  badgeNumber?: string;
  phoneNumber?: string;
  avatar?: string;
  isActive: boolean;
  isOnline: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
  expiresIn: number;
}

export interface Permission {
  id: string;
  name: string;
  type: PermissionType;
  description: string;
  category: string;
}

export interface Role {
  id: string;
  name: string;
  type: UserRole;
  description: string;
  permissions: Permission[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}
