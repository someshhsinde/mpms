import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { pool } from '../config/database';
import { User, AuthToken, LoginCredentials, RegisterData, UserRole } from '../models/user.model';
import { AuditService } from './audit.service';
import { NotificationService } from './notification.service';
import { RedisService } from './redis.service';
import { AppError } from '../utils/errors';

export class AuthService {
  private static instance: AuthService;
  private readonly saltRounds = 10;
  private readonly jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
  private readonly jwtExpiresIn = '24h';
  private readonly refreshTokenExpiresIn = '7d';
  private readonly maxLoginAttempts = 5;
  private readonly lockoutDuration = 30 * 60 * 1000; // 30 minutes
  
  private auditService: AuditService;
  private notificationService: NotificationService;
  private redisService: RedisService;

  private constructor() {
    this.auditService = AuditService.getInstance();
    this.notificationService = NotificationService.getInstance();
    this.redisService = RedisService.getInstance();
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<User> {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Check if user already exists
      const existingUser = await client.query(
        'SELECT id FROM users WHERE username = $1 OR email = $2',
        [data.username, data.email]
      );

      if (existingUser.rows.length > 0) {
        throw new AppError('User already exists', 409);
      }

      // Hash password
      const passwordHash = await bcrypt.hash(data.password, this.saltRounds);

      // Generate badge number if role requires it
      const badgeNumber = this.generateBadgeNumber(data.role);

      // Insert new user
      const result = await client.query(
        `INSERT INTO users (
          id, username, email, password_hash, role, 
          first_name, last_name, phone, department, badge_number
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING id, username, email, role, first_name, last_name, 
                  phone, department, badge_number, is_active, created_at`,
        [
          uuidv4(),
          data.username,
          data.email,
          passwordHash,
          data.role,
          data.firstName,
          data.lastName,
          data.phone,
          data.department,
          badgeNumber
        ]
      );

      await client.query('COMMIT');

      const user = result.rows[0];

      // Log registration
      await this.auditService.log({
        userId: user.id,
        action: 'USER_REGISTERED',
        entityType: 'USER',
        entityId: user.id,
        success: true
      });

      // Send welcome notification
      await this.notificationService.send({
        userId: user.id,
        title: 'Welcome to Prison Management System',
        message: `Your account has been created successfully. Role: ${data.role}`,
        type: 'INFO'
      });

      return user;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Login user
   */
  async login(credentials: LoginCredentials, ipAddress: string, userAgent: string): Promise<AuthToken> {
    const client = await pool.connect();
    
    try {
      // Get user
      const result = await client.query(
        `SELECT id, username, email, password_hash, role, first_name, last_name,
                is_active, failed_login_attempts, account_locked_until, 
                two_factor_enabled, two_factor_secret
         FROM users WHERE username = $1 OR email = $1`,
        [credentials.username]
      );

      if (result.rows.length === 0) {
        throw new AppError('Invalid credentials', 401);
      }

      const user = result.rows[0];

      // Check if account is locked
      if (user.account_locked_until && new Date(user.account_locked_until) > new Date()) {
        throw new AppError('Account is locked. Please try again later.', 423);
      }

      // Check if account is active
      if (!user.is_active) {
        throw new AppError('Account is deactivated', 403);
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(credentials.password, user.password_hash);
      
      if (!isPasswordValid) {
        // Increment failed login attempts
        await this.handleFailedLogin(user.id, client);
        throw new AppError('Invalid credentials', 401);
      }

      // Verify 2FA if enabled
      if (user.two_factor_enabled && user.two_factor_secret) {
        if (!credentials.totpCode) {
          throw new AppError('2FA code required', 428);
        }

        const isValidToken = speakeasy.totp.verify({
          secret: user.two_factor_secret,
          encoding: 'base32',
          token: credentials.totpCode,
          window: 2
        });

        if (!isValidToken) {
          throw new AppError('Invalid 2FA code', 401);
        }
      }

      // Reset failed login attempts
      await client.query(
        'UPDATE users SET failed_login_attempts = 0, last_login = NOW() WHERE id = $1',
        [user.id]
      );

      // Generate tokens
      const accessToken = this.generateAccessToken(user);
      const refreshToken = this.generateRefreshToken(user);

      // Store refresh token in Redis
      await this.redisService.set(
        `refresh_token:${user.id}`,
        refreshToken,
        7 * 24 * 60 * 60 // 7 days
      );

      // Create session
      const sessionId = uuidv4();
      await this.redisService.set(
        `session:${sessionId}`,
        JSON.stringify({
          userId: user.id,
          ipAddress,
          userAgent,
          createdAt: new Date()
        }),
        24 * 60 * 60 // 24 hours
      );

      // Log successful login
      await this.auditService.log({
        userId: user.id,
        action: 'USER_LOGIN',
        entityType: 'USER',
        entityId: user.id,
        ipAddress,
        userAgent,
        sessionId,
        success: true
      });

      return {
        accessToken,
        refreshToken,
        sessionId,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          firstName: user.first_name,
          lastName: user.last_name
        }
      };
    } finally {
      client.release();
    }
  }

  /**
   * Logout user
   */
  async logout(userId: string, sessionId: string): Promise<void> {
    // Remove refresh token
    await this.redisService.delete(`refresh_token:${userId}`);
    
    // Remove session
    await this.redisService.delete(`session:${sessionId}`);

    // Log logout
    await this.auditService.log({
      userId,
      action: 'USER_LOGOUT',
      entityType: 'USER',
      entityId: userId,
      sessionId,
      success: true
    });
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<AuthToken> {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, this.jwtSecret) as any;
      
      // Check if refresh token exists in Redis
      const storedToken = await this.redisService.get(`refresh_token:${decoded.userId}`);
      
      if (!storedToken || storedToken !== refreshToken) {
        throw new AppError('Invalid refresh token', 401);
      }

      // Get user
      const result = await pool.query(
        'SELECT id, username, email, role, first_name, last_name FROM users WHERE id = $1 AND is_active = true',
        [decoded.userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('User not found', 404);
      }

      const user = result.rows[0];

      // Generate new access token
      const accessToken = this.generateAccessToken(user);

      return {
        accessToken,
        refreshToken,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          firstName: user.first_name,
          lastName: user.last_name
        }
      };
    } catch (error) {
      if (error instanceof jwt.JsonWebTokenError) {
        throw new AppError('Invalid refresh token', 401);
      }
      throw error;
    }
  }

  /**
   * Change password
   */
  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const client = await pool.connect();
    
    try {
      // Get current password hash
      const result = await client.query(
        'SELECT password_hash FROM users WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('User not found', 404);
      }

      // Verify old password
      const isPasswordValid = await bcrypt.compare(oldPassword, result.rows[0].password_hash);
      
      if (!isPasswordValid) {
        throw new AppError('Invalid old password', 401);
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(newPassword, this.saltRounds);

      // Update password
      await client.query(
        'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
        [newPasswordHash, userId]
      );

      // Log password change
      await this.auditService.log({
        userId,
        action: 'PASSWORD_CHANGED',
        entityType: 'USER',
        entityId: userId,
        success: true
      });

      // Send notification
      await this.notificationService.send({
        userId,
        title: 'Password Changed',
        message: 'Your password has been changed successfully. If you did not make this change, please contact support immediately.',
        type: 'SECURITY',
        priority: 'HIGH'
      });
    } finally {
      client.release();
    }
  }

  /**
   * Setup 2FA
   */
  async setup2FA(userId: string): Promise<{ secret: string; qrCode: string }> {
    const client = await pool.connect();
    
    try {
      // Get user
      const result = await client.query(
        'SELECT username, email FROM users WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('User not found', 404);
      }

      const user = result.rows[0];

      // Generate secret
      const secret = speakeasy.generateSecret({
        name: `PrisonMgmt (${user.username})`,
        issuer: 'Maharashtra Prison Management'
      });

      // Generate QR code
      const qrCode = await QRCode.toDataURL(secret.otpauth_url!);

      // Store secret temporarily (user needs to verify before it's enabled)
      await this.redisService.set(
        `2fa_setup:${userId}`,
        secret.base32,
        10 * 60 // 10 minutes
      );

      return {
        secret: secret.base32,
        qrCode
      };
    } finally {
      client.release();
    }
  }

  /**
   * Verify and enable 2FA
   */
  async verify2FA(userId: string, token: string): Promise<void> {
    const client = await pool.connect();
    
    try {
      // Get temporary secret
      const secret = await this.redisService.get(`2fa_setup:${userId}`);
      
      if (!secret) {
        throw new AppError('2FA setup expired. Please start again.', 400);
      }

      // Verify token
      const isValid = speakeasy.totp.verify({
        secret,
        encoding: 'base32',
        token,
        window: 2
      });

      if (!isValid) {
        throw new AppError('Invalid verification code', 400);
      }

      // Enable 2FA
      await client.query(
        'UPDATE users SET two_factor_enabled = true, two_factor_secret = $1 WHERE id = $2',
        [secret, userId]
      );

      // Remove temporary secret
      await this.redisService.delete(`2fa_setup:${userId}`);

      // Log 2FA enablement
      await this.auditService.log({
        userId,
        action: '2FA_ENABLED',
        entityType: 'USER',
        entityId: userId,
        success: true
      });

      // Send notification
      await this.notificationService.send({
        userId,
        title: '2FA Enabled',
        message: 'Two-factor authentication has been enabled for your account.',
        type: 'SECURITY',
        priority: 'HIGH'
      });
    } finally {
      client.release();
    }
  }

  /**
   * Verify user permissions
   */
  async verifyPermission(userId: string, requiredRole: UserRole | UserRole[]): Promise<boolean> {
    const result = await pool.query(
      'SELECT role FROM users WHERE id = $1 AND is_active = true',
      [userId]
    );

    if (result.rows.length === 0) {
      return false;
    }

    const userRole = result.rows[0].role;
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    
    return roles.includes(userRole) || userRole === 'SUPER_ADMIN';
  }

  /**
   * Handle failed login
   */
  private async handleFailedLogin(userId: string, client: any): Promise<void> {
    const result = await client.query(
      'UPDATE users SET failed_login_attempts = failed_login_attempts + 1 WHERE id = $1 RETURNING failed_login_attempts',
      [userId]
    );

    const attempts = result.rows[0].failed_login_attempts;

    if (attempts >= this.maxLoginAttempts) {
      const lockoutUntil = new Date(Date.now() + this.lockoutDuration);
      
      await client.query(
        'UPDATE users SET account_locked_until = $1 WHERE id = $2',
        [lockoutUntil, userId]
      );

      // Send notification
      await this.notificationService.send({
        userId,
        title: 'Account Locked',
        message: `Your account has been locked due to ${attempts} failed login attempts. It will be unlocked after 30 minutes.`,
        type: 'SECURITY',
        priority: 'HIGH'
      });
    }
  }

  /**
   * Generate access token
   */
  private generateAccessToken(user: any): string {
    return jwt.sign(
      {
        userId: user.id,
        username: user.username,
        role: user.role
      },
      this.jwtSecret,
      { expiresIn: this.jwtExpiresIn }
    );
  }

  /**
   * Generate refresh token
   */
  private generateRefreshToken(user: any): string {
    return jwt.sign(
      {
        userId: user.id,
        type: 'refresh'
      },
      this.jwtSecret,
      { expiresIn: this.refreshTokenExpiresIn }
    );
  }

  /**
   * Generate badge number
   */
  private generateBadgeNumber(role: UserRole): string | null {
    const rolePrefix: Record<string, string> = {
      SUPER_ADMIN: 'SA',
      ADMIN: 'AD',
      WARDEN: 'WD',
      OFFICER: 'OF',
      GUARD: 'GD',
      MEDICAL: 'MD',
      COUNSELOR: 'CN'
    };

    if (!rolePrefix[role]) {
      return null;
    }

    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    
    return `${rolePrefix[role]}${timestamp}${random}`;
  }
}

export default AuthService;
