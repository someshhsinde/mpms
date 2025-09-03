import { User, UserRole, PermissionType, LoginCredentials, AuthResponse } from '@/types/auth.types';
import { supabase } from '@/utils/supabase/client';

class AuthService {
  private static instance: AuthService;
  private currentUser: User | null = null;
  private token: string | null = null;
  private refreshToken: string | null = null;
  private tokenRefreshTimer: NodeJS.Timeout | null = null;

  private constructor() {
    this.loadStoredAuth();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  private loadStoredAuth(): void {
    const storedToken = localStorage.getItem('auth_token');
    const storedRefreshToken = localStorage.getItem('refresh_token');
    const storedUser = localStorage.getItem('user');

    if (storedToken && storedUser) {
      this.token = storedToken;
      this.refreshToken = storedRefreshToken;
      this.currentUser = JSON.parse(storedUser);
      this.scheduleTokenRefresh();
    }
  }

  public async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: credentials.email,
        password: credentials.password,
      });

      if (error) throw error;

      // Fetch user details with permissions
      const userDetails = await this.fetchUserDetails(data.user.id);
      
      const authResponse: AuthResponse = {
        user: userDetails,
        token: data.session?.access_token || '',
        refreshToken: data.session?.refresh_token || '',
        expiresIn: 3600,
      };

      this.setAuthData(authResponse);

      if (credentials.rememberMe) {
        this.persistAuthData(authResponse);
      }

      return authResponse;
    } catch (error) {
      console.error('Login error:', error);
      throw new Error('Authentication failed');
    }
  }

  public async logout(): Promise<void> {
    try {
      await supabase.auth.signOut();
      this.clearAuthData();
    } catch (error) {
      console.error('Logout error:', error);
      this.clearAuthData();
    }
  }

  public async refreshAccessToken(): Promise<string> {
    if (!this.refreshToken) {
      throw new Error('No refresh token available');
    }

    try {
      const { data, error } = await supabase.auth.refreshSession();
      
      if (error) throw error;

      this.token = data.session?.access_token || '';
      this.refreshToken = data.session?.refresh_token || '';
      
      localStorage.setItem('auth_token', this.token);
      localStorage.setItem('refresh_token', this.refreshToken);
      
      this.scheduleTokenRefresh();
      
      return this.token;
    } catch (error) {
      console.error('Token refresh error:', error);
      this.clearAuthData();
      throw new Error('Token refresh failed');
    }
  }

  private async fetchUserDetails(userId: string): Promise<User> {
    // In production, this would fetch from your backend
    // For now, creating a mock user with proper permissions
    const mockUser: User = {
      id: userId,
      email: 'admin@security.com',
      username: 'admin',
      firstName: 'System',
      lastName: 'Administrator',
      role: UserRole.SUPER_ADMIN,
      permissions: this.getPermissionsForRole(UserRole.SUPER_ADMIN),
      department: 'Administration',
      badgeNumber: 'ADM001',
      phoneNumber: '+1234567890',
      isActive: true,
      isOnline: true,
      lastLogin: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return mockUser;
  }

  private getPermissionsForRole(role: UserRole): PermissionType[] {
    const rolePermissions: Record<UserRole, PermissionType[]> = {
      [UserRole.SUPER_ADMIN]: Object.values(PermissionType),
      [UserRole.ADMIN]: [
        PermissionType.SYSTEM_CONFIG,
        PermissionType.SYSTEM_MONITOR,
        PermissionType.USER_CREATE,
        PermissionType.USER_READ,
        PermissionType.USER_UPDATE,
        PermissionType.INMATE_CREATE,
        PermissionType.INMATE_READ,
        PermissionType.INMATE_UPDATE,
        PermissionType.INCIDENT_CREATE,
        PermissionType.INCIDENT_READ,
        PermissionType.INCIDENT_UPDATE,
        PermissionType.INCIDENT_RESOLVE,
        PermissionType.VISITOR_CREATE,
        PermissionType.VISITOR_READ,
        PermissionType.VISITOR_UPDATE,
        PermissionType.VISITOR_APPROVE,
        PermissionType.CELL_READ,
        PermissionType.CELL_UPDATE,
        PermissionType.CELL_ASSIGN,
        PermissionType.SURVEILLANCE_VIEW,
        PermissionType.SURVEILLANCE_CONTROL,
        PermissionType.REPORT_CREATE,
        PermissionType.REPORT_READ,
        PermissionType.REPORT_EXPORT,
        PermissionType.AI_ACCESS,
      ],
      [UserRole.SECURITY_CHIEF]: [
        PermissionType.SYSTEM_MONITOR,
        PermissionType.USER_READ,
        PermissionType.INMATE_READ,
        PermissionType.INMATE_UPDATE,
        PermissionType.INCIDENT_CREATE,
        PermissionType.INCIDENT_READ,
        PermissionType.INCIDENT_UPDATE,
        PermissionType.INCIDENT_RESOLVE,
        PermissionType.VISITOR_READ,
        PermissionType.VISITOR_APPROVE,
        PermissionType.CELL_READ,
        PermissionType.CELL_ASSIGN,
        PermissionType.SURVEILLANCE_VIEW,
        PermissionType.SURVEILLANCE_CONTROL,
        PermissionType.REPORT_CREATE,
        PermissionType.REPORT_READ,
        PermissionType.AI_ACCESS,
      ],
      [UserRole.OFFICER]: [
        PermissionType.USER_READ,
        PermissionType.INMATE_READ,
        PermissionType.INMATE_UPDATE,
        PermissionType.INCIDENT_CREATE,
        PermissionType.INCIDENT_READ,
        PermissionType.INCIDENT_UPDATE,
        PermissionType.VISITOR_READ,
        PermissionType.CELL_READ,
        PermissionType.SURVEILLANCE_VIEW,
        PermissionType.REPORT_READ,
        PermissionType.AI_ACCESS,
      ],
      [UserRole.GUARD]: [
        PermissionType.INMATE_READ,
        PermissionType.INCIDENT_CREATE,
        PermissionType.INCIDENT_READ,
        PermissionType.VISITOR_READ,
        PermissionType.CELL_READ,
        PermissionType.SURVEILLANCE_VIEW,
      ],
      [UserRole.STAFF]: [
        PermissionType.INMATE_READ,
        PermissionType.VISITOR_READ,
        PermissionType.REPORT_READ,
      ],
      [UserRole.VISITOR]: [
        PermissionType.VISITOR_READ,
      ],
      [UserRole.READ_ONLY]: [
        PermissionType.USER_READ,
        PermissionType.INMATE_READ,
        PermissionType.INCIDENT_READ,
        PermissionType.VISITOR_READ,
        PermissionType.CELL_READ,
        PermissionType.REPORT_READ,
      ],
    };

    return rolePermissions[role] || [];
  }

  private setAuthData(authResponse: AuthResponse): void {
    this.currentUser = authResponse.user;
    this.token = authResponse.token;
    this.refreshToken = authResponse.refreshToken;
    this.scheduleTokenRefresh();
  }

  private persistAuthData(authResponse: AuthResponse): void {
    localStorage.setItem('auth_token', authResponse.token);
    localStorage.setItem('refresh_token', authResponse.refreshToken);
    localStorage.setItem('user', JSON.stringify(authResponse.user));
  }

  private clearAuthData(): void {
    this.currentUser = null;
    this.token = null;
    this.refreshToken = null;
    
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
      this.tokenRefreshTimer = null;
    }

    localStorage.removeItem('auth_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  private scheduleTokenRefresh(): void {
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
    }

    // Refresh token 5 minutes before expiry
    const refreshTime = 55 * 60 * 1000; // 55 minutes
    this.tokenRefreshTimer = setTimeout(() => {
      this.refreshAccessToken().catch(console.error);
    }, refreshTime);
  }

  // Permission checking methods
  public hasPermission(permission: PermissionType): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.permissions.includes(permission);
  }

  public hasAnyPermission(permissions: PermissionType[]): boolean {
    if (!this.currentUser) return false;
    return permissions.some(permission => this.currentUser!.permissions.includes(permission));
  }

  public hasAllPermissions(permissions: PermissionType[]): boolean {
    if (!this.currentUser) return false;
    return permissions.every(permission => this.currentUser!.permissions.includes(permission));
  }

  public hasRole(role: UserRole): boolean {
    if (!this.currentUser) return false;
    return this.currentUser.role === role;
  }

  public hasAnyRole(roles: UserRole[]): boolean {
    if (!this.currentUser) return false;
    return roles.includes(this.currentUser.role);
  }

  public canAccess(resource: string, action: string): boolean {
    const permissionMap: Record<string, Record<string, PermissionType>> = {
      user: {
        create: PermissionType.USER_CREATE,
        read: PermissionType.USER_READ,
        update: PermissionType.USER_UPDATE,
        delete: PermissionType.USER_DELETE,
      },
      inmate: {
        create: PermissionType.INMATE_CREATE,
        read: PermissionType.INMATE_READ,
        update: PermissionType.INMATE_UPDATE,
        delete: PermissionType.INMATE_DELETE,
        transfer: PermissionType.INMATE_TRANSFER,
      },
      incident: {
        create: PermissionType.INCIDENT_CREATE,
        read: PermissionType.INCIDENT_READ,
        update: PermissionType.INCIDENT_UPDATE,
        delete: PermissionType.INCIDENT_DELETE,
        resolve: PermissionType.INCIDENT_RESOLVE,
      },
      visitor: {
        create: PermissionType.VISITOR_CREATE,
        read: PermissionType.VISITOR_READ,
        update: PermissionType.VISITOR_UPDATE,
        delete: PermissionType.VISITOR_DELETE,
        approve: PermissionType.VISITOR_APPROVE,
      },
      cell: {
        create: PermissionType.CELL_CREATE,
        read: PermissionType.CELL_READ,
        update: PermissionType.CELL_UPDATE,
        delete: PermissionType.CELL_DELETE,
        assign: PermissionType.CELL_ASSIGN,
      },
      surveillance: {
        view: PermissionType.SURVEILLANCE_VIEW,
        control: PermissionType.SURVEILLANCE_CONTROL,
        record: PermissionType.SURVEILLANCE_RECORD,
        export: PermissionType.SURVEILLANCE_EXPORT,
      },
      report: {
        create: PermissionType.REPORT_CREATE,
        read: PermissionType.REPORT_READ,
        export: PermissionType.REPORT_EXPORT,
        schedule: PermissionType.REPORT_SCHEDULE,
      },
      ai: {
        access: PermissionType.AI_ACCESS,
        config: PermissionType.AI_CONFIG,
        train: PermissionType.AI_TRAIN,
      },
    };

    const permission = permissionMap[resource]?.[action];
    return permission ? this.hasPermission(permission) : false;
  }

  // Getters
  public getCurrentUser(): User | null {
    return this.currentUser;
  }

  public getToken(): string | null {
    return this.token;
  }

  public isAuthenticated(): boolean {
    return !!this.currentUser && !!this.token;
  }
}

export default AuthService.getInstance();
