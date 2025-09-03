import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseAnonKey = publicAnonKey;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'admin' | 'security_officer' | 'supervisor' | 'guard';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  name: string;
  department?: string;
  shift?: string;
  created_at: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ user: User | null; error: string | null }>;
  signUp: (email: string, password: string, name: string, role: UserRole) => Promise<{ user: User | null; error: string | null }>;
  signOut: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
}

// Role-based permissions
export const PERMISSIONS = {
  // Admin permissions
  MANAGE_USERS: 'manage_users',
  MANAGE_SYSTEM: 'manage_system',
  VIEW_ALL_REPORTS: 'view_all_reports',
  MANAGE_SETTINGS: 'manage_settings',
  
  // Security Officer permissions
  MANAGE_INCIDENTS: 'manage_incidents',
  VIEW_SURVEILLANCE: 'view_surveillance',
  MANAGE_VISITORS: 'manage_visitors',
  ACCESS_TRACKING: 'access_tracking',
  
  // Supervisor permissions
  ASSIGN_TASKS: 'assign_tasks',
  VIEW_STAFF_REPORTS: 'view_staff_reports',
  MANAGE_SCHEDULES: 'manage_schedules',
  
  // Guard permissions
  VIEW_BASIC_SURVEILLANCE: 'view_basic_surveillance',
  REPORT_INCIDENTS: 'report_incidents',
  VIEW_OWN_SCHEDULE: 'view_own_schedule',
};

export const ROLE_PERMISSIONS: Record<UserRole, string[]> = {
  admin: [
    PERMISSIONS.MANAGE_USERS,
    PERMISSIONS.MANAGE_SYSTEM,
    PERMISSIONS.VIEW_ALL_REPORTS,
    PERMISSIONS.MANAGE_SETTINGS,
    PERMISSIONS.MANAGE_INCIDENTS,
    PERMISSIONS.VIEW_SURVEILLANCE,
    PERMISSIONS.MANAGE_VISITORS,
    PERMISSIONS.ACCESS_TRACKING,
    PERMISSIONS.ASSIGN_TASKS,
    PERMISSIONS.VIEW_STAFF_REPORTS,
    PERMISSIONS.MANAGE_SCHEDULES,
    PERMISSIONS.VIEW_BASIC_SURVEILLANCE,
    PERMISSIONS.REPORT_INCIDENTS,
    PERMISSIONS.VIEW_OWN_SCHEDULE,
  ],
  security_officer: [
    PERMISSIONS.MANAGE_INCIDENTS,
    PERMISSIONS.VIEW_SURVEILLANCE,
    PERMISSIONS.MANAGE_VISITORS,
    PERMISSIONS.ACCESS_TRACKING,
    PERMISSIONS.VIEW_STAFF_REPORTS,
    PERMISSIONS.REPORT_INCIDENTS,
    PERMISSIONS.VIEW_OWN_SCHEDULE,
  ],
  supervisor: [
    PERMISSIONS.ASSIGN_TASKS,
    PERMISSIONS.VIEW_STAFF_REPORTS,
    PERMISSIONS.MANAGE_SCHEDULES,
    PERMISSIONS.VIEW_SURVEILLANCE,
    PERMISSIONS.MANAGE_VISITORS,
    PERMISSIONS.REPORT_INCIDENTS,
    PERMISSIONS.VIEW_OWN_SCHEDULE,
  ],
  guard: [
    PERMISSIONS.VIEW_BASIC_SURVEILLANCE,
    PERMISSIONS.REPORT_INCIDENTS,
    PERMISSIONS.VIEW_OWN_SCHEDULE,
  ],
};