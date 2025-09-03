import CryptoJS from 'crypto-js';
import { z } from 'zod';

// Security Configuration
interface SecurityConfig {
  encryptionAlgorithm: 'AES' | 'RSA' | 'HYBRID';
  keySize: 128 | 192 | 256 | 2048 | 4096;
  hashAlgorithm: 'SHA256' | 'SHA384' | 'SHA512';
  saltLength: number;
  iterations: number;
  tokenLength: number;
  hsmEnabled: boolean;
  hsmUrl?: string;
  hsmApiKey?: string;
}

// Encryption Types
export enum EncryptionType {
  SYMMETRIC = 'SYMMETRIC',
  ASYMMETRIC = 'ASYMMETRIC',
  HYBRID = 'HYBRID'
}

// Token Types
export enum TokenType {
  AADHAAR = 'AADHAAR',
  PAN = 'PAN',
  BIOMETRIC = 'BIOMETRIC',
  SESSION = 'SESSION',
  API = 'API'
}

// Key Types
export enum KeyType {
  MASTER = 'MASTER',
  DATA = 'DATA',
  SESSION = 'SESSION',
  API = 'API',
  SIGNING = 'SIGNING'
}

// HSM Operations
export interface HSMOperation {
  operation: 'ENCRYPT' | 'DECRYPT' | 'SIGN' | 'VERIFY' | 'GENERATE_KEY';
  keyId: string;
  data?: string;
  algorithm?: string;
  signature?: string;
}

// Tokenization
export interface TokenData {
  token: string;
  tokenType: TokenType;
  originalDataHash: string;
  createdAt: Date;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

// Encrypted Data
export interface EncryptedData {
  ciphertext: string;
  iv: string;
  salt: string;
  tag?: string; // For authenticated encryption
  keyId?: string;
  algorithm: string;
  timestamp: string;
}

// Key Management
export interface CryptoKey {
  id: string;
  type: KeyType;
  algorithm: string;
  key: string; // Encrypted key
  createdAt: Date;
  expiresAt?: Date;
  rotationSchedule?: string;
  version: number;
}

// Field Level Encryption
export interface FieldEncryption {
  fieldName: string;
  encryptionType: EncryptionType;
  keyId: string;
  searchable: boolean;
  format: 'PRESERVE' | 'BASE64' | 'HEX';
}

// Audit Entry
export interface SecurityAuditEntry {
  id: string;
  timestamp: Date;
  operation: string;
  userId?: string;
  resourceType: string;
  resourceId: string;
  result: 'SUCCESS' | 'FAILURE';
  details?: Record<string, any>;
  ipAddress?: string;
  userAgent?: string;
}

// Validation Schemas
const encryptedDataSchema = z.object({
  ciphertext: z.string(),
  iv: z.string(),
  salt: z.string(),
  tag: z.string().optional(),
  keyId: z.string().optional(),
  algorithm: z.string(),
  timestamp: z.string()
});

const tokenDataSchema = z.object({
  token: z.string(),
  tokenType: z.nativeEnum(TokenType),
  originalDataHash: z.string(),
  createdAt: z.date(),
  expiresAt: z.date().optional(),
  metadata: z.record(z.any()).optional()
});

// Security Service Class
export class SecurityService {
  private config: SecurityConfig;
  private keys: Map<string, CryptoKey> = new Map();
  private tokens: Map<string, TokenData> = new Map();
  private masterKey: string | null = null;

  constructor(config?: Partial<SecurityConfig>) {
    this.config = {
      encryptionAlgorithm: config?.encryptionAlgorithm || 'AES',
      keySize: config?.keySize || 256,
      hashAlgorithm: config?.hashAlgorithm || 'SHA256',
      saltLength: config?.saltLength || 32,
      iterations: config?.iterations || 100000,
      tokenLength: config?.tokenLength || 32,
      hsmEnabled: config?.hsmEnabled || false,
      hsmUrl: config?.hsmUrl,
      hsmApiKey: config?.hsmApiKey
    };

    this.initializeMasterKey();
  }

  // Initialize master key
  private initializeMasterKey(): void {
    // In production, retrieve from secure storage or HSM
    const envKey = import.meta.env.VITE_MASTER_KEY;
    
    if (envKey) {
      this.masterKey = envKey;
    } else {
      // Generate new master key (only for development)
      this.masterKey = this.generateRandomKey(32);
      console.warn('Generated temporary master key - configure proper key management for production');
    }
  }

  // Generate random key
  private generateRandomKey(length: number): string {
    return CryptoJS.lib.WordArray.random(length).toString(CryptoJS.enc.Hex);
  }

  // Generate salt
  private generateSalt(): string {
    return CryptoJS.lib.WordArray.random(this.config.saltLength).toString();
  }

  // Derive key from password
  private deriveKey(password: string, salt: string): string {
    return CryptoJS.PBKDF2(password, salt, {
      keySize: this.config.keySize / 32,
      iterations: this.config.iterations,
      hasher: CryptoJS.algo[this.config.hashAlgorithm]
    }).toString();
  }

  // AES Encryption
  public encryptAES(data: string, key?: string): EncryptedData {
    const encryptionKey = key || this.masterKey!;
    const iv = CryptoJS.lib.WordArray.random(16);
    const salt = this.generateSalt();
    
    const derivedKey = this.deriveKey(encryptionKey, salt);
    
    const encrypted = CryptoJS.AES.encrypt(data, derivedKey, {
      iv: iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7
    });

    return {
      ciphertext: encrypted.ciphertext.toString(CryptoJS.enc.Base64),
      iv: iv.toString(CryptoJS.enc.Base64),
      salt: salt,
      algorithm: 'AES-CBC',
      timestamp: new Date().toISOString()
    };
  }

  // AES Decryption
  public decryptAES(encryptedData: EncryptedData, key?: string): string {
    const decryptionKey = key || this.masterKey!;
    const derivedKey = this.deriveKey(decryptionKey, encryptedData.salt);
    
    const decrypted = CryptoJS.AES.decrypt(
      {
        ciphertext: CryptoJS.enc.Base64.parse(encryptedData.ciphertext)
      } as any,
      derivedKey,
      {
        iv: CryptoJS.enc.Base64.parse(encryptedData.iv),
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7
      }
    );

    return decrypted.toString(CryptoJS.enc.Utf8);
  }

  // RSA Key Generation (simulated - use proper RSA library in production)
  public generateRSAKeyPair(): { publicKey: string; privateKey: string } {
    // In production, use node-forge or similar library for actual RSA
    return {
      publicKey: this.generateRandomKey(256),
      privateKey: this.generateRandomKey(256)
    };
  }

  // Hash data
  public hash(data: string, algorithm?: 'SHA256' | 'SHA384' | 'SHA512'): string {
    const algo = algorithm || this.config.hashAlgorithm;
    
    switch (algo) {
      case 'SHA256':
        return CryptoJS.SHA256(data).toString();
      case 'SHA384':
        return CryptoJS.SHA384(data).toString();
      case 'SHA512':
        return CryptoJS.SHA512(data).toString();
      default:
        return CryptoJS.SHA256(data).toString();
    }
  }

  // HMAC Generation
  public generateHMAC(data: string, key: string): string {
    return CryptoJS.HmacSHA256(data, key).toString();
  }

  // Verify HMAC
  public verifyHMAC(data: string, hmac: string, key: string): boolean {
    const calculatedHmac = this.generateHMAC(data, key);
    return calculatedHmac === hmac;
  }

  // Tokenization
  public tokenize(data: string, type: TokenType, expiryMinutes?: number): TokenData {
    const token = this.generateRandomKey(this.config.tokenLength);
    const dataHash = this.hash(data);
    
    const tokenData: TokenData = {
      token,
      tokenType: type,
      originalDataHash: dataHash,
      createdAt: new Date(),
      expiresAt: expiryMinutes 
        ? new Date(Date.now() + expiryMinutes * 60000)
        : undefined
    };

    // Store token mapping (in production, use secure database)
    this.tokens.set(token, tokenData);
    
    // Store reverse mapping for detokenization
    this.tokens.set(dataHash, tokenData);
    
    return tokenData;
  }

  // Detokenization
  public detokenize(token: string): string | null {
    const tokenData = this.tokens.get(token);
    
    if (!tokenData) {
      return null;
    }

    // Check expiry
    if (tokenData.expiresAt && tokenData.expiresAt < new Date()) {
      this.tokens.delete(token);
      return null;
    }

    // In production, retrieve original data from secure storage
    // This is a simplified implementation
    return tokenData.originalDataHash;
  }

  // Mask sensitive data
  public maskData(data: string, type: 'AADHAAR' | 'PAN' | 'PHONE' | 'EMAIL'): string {
    switch (type) {
      case 'AADHAAR':
        // Show only last 4 digits
        return data.replace(/\d(?=\d{4})/g, 'X');
      
      case 'PAN':
        // Show first 3 and last 2 characters
        return data.substring(0, 3) + 'XXXX' + data.substring(7);
      
      case 'PHONE':
        // Show last 4 digits
        return 'XXXXXX' + data.substring(6);
      
      case 'EMAIL':
        // Mask email except first 2 and domain
        const [localPart, domain] = data.split('@');
        if (localPart.length > 2) {
          return localPart.substring(0, 2) + '***@' + domain;
        }
        return '***@' + domain;
      
      default:
        return data;
    }
  }

  // Field-level encryption
  public encryptField(
    value: string,
    fieldConfig: FieldEncryption
  ): string {
    const encrypted = this.encryptAES(value);
    
    if (fieldConfig.format === 'PRESERVE') {
      // Format-preserving encryption (simplified)
      return this.formatPreservingEncrypt(value, encrypted.ciphertext);
    }
    
    return fieldConfig.format === 'HEX' 
      ? Buffer.from(encrypted.ciphertext, 'base64').toString('hex')
      : encrypted.ciphertext;
  }

  // Format-preserving encryption (simplified implementation)
  private formatPreservingEncrypt(original: string, ciphertext: string): string {
    // This is a simplified FPE - use proper FPE library in production
    const format = original.replace(/[a-zA-Z0-9]/g, 'X');
    let result = '';
    let cipherIndex = 0;
    
    for (let i = 0; i < format.length; i++) {
      if (format[i] === 'X' && cipherIndex < ciphertext.length) {
        result += ciphertext[cipherIndex++];
      } else {
        result += format[i];
      }
    }
    
    return result;
  }

  // HSM Integration
  public async hsmOperation(operation: HSMOperation): Promise<any> {
    if (!this.config.hsmEnabled) {
      throw new Error('HSM is not enabled');
    }

    // In production, integrate with actual HSM API
    // This is a simulated implementation
    
    switch (operation.operation) {
      case 'ENCRYPT':
        return this.encryptAES(operation.data!);
      
      case 'DECRYPT':
        return this.decryptAES(JSON.parse(operation.data!));
      
      case 'SIGN':
        return this.generateHMAC(operation.data!, operation.keyId);
      
      case 'VERIFY':
        return this.verifyHMAC(
          operation.data!,
          operation.signature!,
          operation.keyId
        );
      
      case 'GENERATE_KEY':
        return this.generateRandomKey(32);
      
      default:
        throw new Error(`Unsupported HSM operation: ${operation.operation}`);
    }
  }

  // Key rotation
  public async rotateKey(keyId: string): Promise<CryptoKey> {
    const oldKey = this.keys.get(keyId);
    
    if (!oldKey) {
      throw new Error(`Key ${keyId} not found`);
    }

    const newKey: CryptoKey = {
      ...oldKey,
      id: `${keyId}_v${oldKey.version + 1}`,
      key: this.generateRandomKey(32),
      version: oldKey.version + 1,
      createdAt: new Date()
    };

    this.keys.set(newKey.id, newKey);
    
    // Re-encrypt data with new key (in production)
    console.log(`Key ${keyId} rotated to version ${newKey.version}`);
    
    return newKey;
  }

  // Secure key storage
  public storeKey(key: CryptoKey): void {
    // Encrypt key before storing
    const encryptedKey = this.encryptAES(key.key);
    
    const secureKey: CryptoKey = {
      ...key,
      key: encryptedKey.ciphertext
    };
    
    this.keys.set(key.id, secureKey);
  }

  // Retrieve key
  public getKey(keyId: string): CryptoKey | null {
    const key = this.keys.get(keyId);
    
    if (!key) {
      return null;
    }

    // Check expiry
    if (key.expiresAt && key.expiresAt < new Date()) {
      this.keys.delete(keyId);
      return null;
    }

    return key;
  }

  // Generate API key
  public generateAPIKey(userId: string, expiryDays: number = 30): string {
    const payload = {
      userId,
      created: Date.now(),
      expires: Date.now() + (expiryDays * 24 * 60 * 60 * 1000)
    };
    
    const apiKey = Buffer.from(JSON.stringify(payload)).toString('base64');
    const signature = this.generateHMAC(apiKey, this.masterKey!);
    
    return `${apiKey}.${signature}`;
  }

  // Validate API key
  public validateAPIKey(apiKey: string): {
    valid: boolean;
    userId?: string;
    expired?: boolean;
  } {
    try {
      const [payload, signature] = apiKey.split('.');
      
      // Verify signature
      if (!this.verifyHMAC(payload, signature, this.masterKey!)) {
        return { valid: false };
      }
      
      // Decode payload
      const data = JSON.parse(Buffer.from(payload, 'base64').toString());
      
      // Check expiry
      if (data.expires < Date.now()) {
        return { valid: false, expired: true };
      }
      
      return { valid: true, userId: data.userId };
    } catch (error) {
      return { valid: false };
    }
  }

  // Secure random number generation
  public generateSecureRandom(length: number): Uint8Array {
    const array = new Uint8Array(length);
    
    if (typeof window !== 'undefined' && window.crypto) {
      window.crypto.getRandomValues(array);
    } else {
      // Fallback for Node.js environment
      for (let i = 0; i < length; i++) {
        array[i] = Math.floor(Math.random() * 256);
      }
    }
    
    return array;
  }

  // Generate OTP
  public generateOTP(length: number = 6): string {
    const digits = '0123456789';
    let otp = '';
    
    const randomValues = this.generateSecureRandom(length);
    
    for (let i = 0; i < length; i++) {
      otp += digits[randomValues[i] % 10];
    }
    
    return otp;
  }

  // Time-based OTP (TOTP)
  public generateTOTP(secret: string, window: number = 30): string {
    const time = Math.floor(Date.now() / 1000 / window);
    const hmac = this.generateHMAC(time.toString(), secret);
    
    // Extract 6 digits from HMAC
    const offset = parseInt(hmac.slice(-1), 16);
    const binary = parseInt(hmac.substr(offset * 2, 8), 16);
    const otp = (binary & 0x7fffffff) % 1000000;
    
    return otp.toString().padStart(6, '0');
  }

  // Verify TOTP
  public verifyTOTP(
    token: string,
    secret: string,
    window: number = 30,
    tolerance: number = 1
  ): boolean {
    const currentWindow = Math.floor(Date.now() / 1000 / window);
    
    for (let i = -tolerance; i <= tolerance; i++) {
      const testWindow = currentWindow + i;
      const testToken = this.generateTOTP(secret, testWindow);
      
      if (token === testToken) {
        return true;
      }
    }
    
    return false;
  }

  // Data sanitization
  public sanitizeInput(input: string, type: 'SQL' | 'HTML' | 'JS'): string {
    switch (type) {
      case 'SQL':
        // Basic SQL injection prevention
        return input.replace(/['";\\]/g, '');
      
      case 'HTML':
        // HTML encoding
        return input
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;');
      
      case 'JS':
        // JavaScript escaping
        return input
          .replace(/\\/g, '\\\\')
          .replace(/"/g, '\\"')
          .replace(/'/g, "\\'")
          .replace(/\n/g, '\\n')
          .replace(/\r/g, '\\r');
      
      default:
        return input;
    }
  }

  // Password strength validation
  public validatePasswordStrength(password: string): {
    score: number;
    feedback: string[];
    strong: boolean;
  } {
    let score = 0;
    const feedback: string[] = [];
    
    // Length check
    if (password.length >= 8) score += 20;
    else feedback.push('Password should be at least 8 characters');
    
    if (password.length >= 12) score += 10;
    if (password.length >= 16) score += 10;
    
    // Complexity checks
    if (/[a-z]/.test(password)) score += 10;
    else feedback.push('Add lowercase letters');
    
    if (/[A-Z]/.test(password)) score += 10;
    else feedback.push('Add uppercase letters');
    
    if (/\d/.test(password)) score += 10;
    else feedback.push('Add numbers');
    
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 20;
    else feedback.push('Add special characters');
    
    // Pattern checks
    if (!/(.)\1{2,}/.test(password)) score += 10;
    else feedback.push('Avoid repeating characters');
    
    if (!/(?:012|123|234|345|456|567|678|789|890|abc|bcd|cde|def)/i.test(password)) {
      score += 10;
    } else {
      feedback.push('Avoid sequential characters');
    }
    
    return {
      score,
      feedback,
      strong: score >= 70
    };
  }

  // Session token generation
  public generateSessionToken(userId: string, expiryHours: number = 24): string {
    const sessionData = {
      userId,
      sessionId: this.generateRandomKey(16),
      created: Date.now(),
      expires: Date.now() + (expiryHours * 60 * 60 * 1000),
      fingerprint: this.generateRandomKey(8)
    };
    
    const encrypted = this.encryptAES(JSON.stringify(sessionData));
    return Buffer.from(JSON.stringify(encrypted)).toString('base64');
  }

  // Validate session token
  public validateSessionToken(token: string): {
    valid: boolean;
    userId?: string;
    sessionId?: string;
    expired?: boolean;
  } {
    try {
      const encrypted = JSON.parse(Buffer.from(token, 'base64').toString());
      const decrypted = this.decryptAES(encrypted);
      const sessionData = JSON.parse(decrypted);
      
      if (sessionData.expires < Date.now()) {
        return { valid: false, expired: true };
      }
      
      return {
        valid: true,
        userId: sessionData.userId,
        sessionId: sessionData.sessionId
      };
    } catch (error) {
      return { valid: false };
    }
  }

  // Clear expired tokens
  public clearExpiredTokens(): void {
    const now = new Date();
    
    for (const [token, data] of this.tokens.entries()) {
      if (data.expiresAt && data.expiresAt < now) {
        this.tokens.delete(token);
      }
    }
  }

  // Export security configuration
  public exportConfig(): SecurityConfig {
    return { ...this.config };
  }
}

// Export singleton instance
export const securityService = new SecurityService();

// Export default
export default SecurityService;
