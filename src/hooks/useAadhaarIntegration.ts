import { useState, useCallback, useEffect } from 'react';
import { aadhaarService } from '../services/aadhaarService';
import { biometricService, BiometricType } from '../services/biometricService';
import { securityService, TokenType } from '../services/securityService';
import { auditService, AuditEventType, AuditSeverity } from '../services/auditService';
import { monitoringService, RateLimitType } from '../services/monitoringService';
import type {
  AadhaarAuthRequest,
  AadhaarAuthResponse,
  AadhaarKYCRequest,
  AadhaarKYCResponse,
  AadhaarProfile,
} from '../services/aadhaarService';

// Hook Configuration
interface UseAadhaarConfig {
  enableRateLimiting?: boolean;
  enableAuditLogging?: boolean;
  enableEncryption?: boolean;
  enableMonitoring?: boolean;
  userId?: string;
}

// Hook State
interface AadhaarState {
  loading: boolean;
  error: string | null;
  authStatus: 'idle' | 'authenticated' | 'failed';
  profile: AadhaarProfile | null;
  authCode: string | null;
  txnId: string | null;
  deviceStatus: 'connected' | 'disconnected' | 'unknown';
  rateLimitStatus: {
    allowed: boolean;
    remaining: number;
    resetTime: Date;
  } | null;
}

// Hook Return Type
interface UseAadhaarReturn extends AadhaarState {
  // Authentication Methods
  authenticateWithOTP: (aadhaarNumber: string, otp: string, txnId: string) => Promise<boolean>;
  authenticateWithDemographic: (aadhaarNumber: string, demographics: any) => Promise<boolean>;
  authenticateWithBiometric: (aadhaarNumber: string) => Promise<boolean>;
  
  // KYC Methods
  performKYC: (consent: boolean) => Promise<AadhaarProfile | null>;
  verifyOfflineKYC: (xmlFile: File, shareCode: string) => Promise<AadhaarProfile | null>;
  
  // OTP Methods
  generateOTP: (aadhaarNumber: string, captcha: string, captchaToken: string) => Promise<string | null>;
  
  // Biometric Methods
  captureBiometric: (type: BiometricType) => Promise<boolean>;
  initializeBiometricDevice: () => Promise<boolean>;
  
  // Utility Methods
  validateAadhaar: (aadhaarNumber: string) => boolean;
  maskAadhaar: (aadhaarNumber: string) => string;
  reset: () => void;
}

export function useAadhaarIntegration(config: UseAadhaarConfig = {}): UseAadhaarReturn {
  const {
    enableRateLimiting = true,
    enableAuditLogging = true,
    enableEncryption = true,
    enableMonitoring = true,
    userId = 'anonymous',
  } = config;

  // State Management
  const [state, setState] = useState<AadhaarState>({
    loading: false,
    error: null,
    authStatus: 'idle',
    profile: null,
    authCode: null,
    txnId: null,
    deviceStatus: 'unknown',
    rateLimitStatus: null,
  });

  // Initialize biometric device on mount
  useEffect(() => {
    initializeBiometricDevice();
  }, []);

  // Check rate limit
  const checkRateLimit = useCallback(
    async (type: RateLimitType): Promise<boolean> => {
      if (!enableRateLimiting) return true;

      const status = monitoringService.checkRateLimit(type, userId);
      
      setState(prev => ({
        ...prev,
        rateLimitStatus: {
          allowed: status.allowed,
          remaining: status.remaining,
          resetTime: status.resetTime,
        },
      }));

      if (!status.allowed) {
        setState(prev => ({
          ...prev,
          error: `Rate limit exceeded. Try again after ${status.retryAfter} seconds.`,
        }));
        
        if (enableAuditLogging) {
          await auditService.log({
            eventType: AuditEventType.AADHAAR_AUTH_FAILED,
            severity: AuditSeverity.WARNING,
            userId,
            result: 'FAILURE',
            errorMessage: 'Rate limit exceeded',
            metadata: { type, remaining: status.remaining },
          });
        }
        
        return false;
      }

      return true;
    },
    [enableRateLimiting, enableAuditLogging, userId]
  );

  // Record metric
  const recordMetric = useCallback(
    (operation: string, responseTime: number, success: boolean, errorCode?: string) => {
      if (!enableMonitoring) return;

      monitoringService.recordMetric({
        timestamp: new Date(),
        operation,
        responseTime,
        success,
        errorCode,
        metadata: { userId },
      });
    },
    [enableMonitoring, userId]
  );

  // Initialize biometric device
  const initializeBiometricDevice = useCallback(async (): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      const initialized = await biometricService.initialize();
      
      setState(prev => ({
        ...prev,
        loading: false,
        deviceStatus: initialized ? 'connected' : 'disconnected',
      }));

      if (enableAuditLogging) {
        await auditService.logBiometric(
          userId,
          'CAPTURE',
          'DEVICE_INIT',
          initialized
        );
      }

      return initialized;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message,
        deviceStatus: 'disconnected',
      }));
      return false;
    }
  }, [enableAuditLogging, userId]);

  // Capture biometric
  const captureBiometric = useCallback(async (type: BiometricType): Promise<boolean> => {
    const startTime = Date.now();
    
    try {
      if (!(await checkRateLimit(RateLimitType.BIOMETRIC_CAPTURE))) {
        return false;
      }

      setState(prev => ({ ...prev, loading: true, error: null }));

      let result;
      switch (type) {
        case BiometricType.FINGERPRINT:
          result = await biometricService.captureFingerprint();
          break;
        case BiometricType.IRIS:
          result = await biometricService.captureIris();
          break;
        case BiometricType.FACE:
          result = await biometricService.captureFace();
          break;
        default:
          throw new Error('Invalid biometric type');
      }

      const success = result.success;
      
      setState(prev => ({ ...prev, loading: false }));

      recordMetric(
        `BIOMETRIC_CAPTURE_${type}`,
        Date.now() - startTime,
        success,
        result.errorCode
      );

      if (enableAuditLogging) {
        await auditService.logBiometric(
          userId,
          'CAPTURE',
          type,
          success,
          result.pidData?.quality
        );
      }

      return success;
    } catch (error: any) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: error.message,
      }));
      
      recordMetric(
        `BIOMETRIC_CAPTURE_${type}`,
        Date.now() - startTime,
        false,
        'CAPTURE_ERROR'
      );
      
      return false;
    }
  }, [checkRateLimit, recordMetric, enableAuditLogging, userId]);

  // Generate OTP
  const generateOTP = useCallback(
    async (aadhaarNumber: string, captcha: string, captchaToken: string): Promise<string | null> => {
      const startTime = Date.now();
      
      try {
        if (!(await checkRateLimit(RateLimitType.AADHAAR_OTP))) {
          return null;
        }

        setState(prev => ({ ...prev, loading: true, error: null }));

        // Validate Aadhaar number
        if (!aadhaarService.validateAadhaarNumber(aadhaarNumber)) {
          throw new Error('Invalid Aadhaar number');
        }

        // Encrypt Aadhaar if enabled
        const uid = enableEncryption
          ? securityService.tokenize(aadhaarNumber, TokenType.AADHAAR).token
          : aadhaarNumber;

        const result = await aadhaarService.generateOTP({
          uid: aadhaarNumber,
          captcha,
          captchaToken,
        });

        if (result.success) {
          setState(prev => ({
            ...prev,
            loading: false,
            txnId: result.txnId,
          }));

          recordMetric('AADHAAR_OTP_GENERATE', Date.now() - startTime, true);

          if (enableAuditLogging) {
            await auditService.log({
              eventType: AuditEventType.AADHAAR_OTP_GENERATED,
              severity: AuditSeverity.INFO,
              userId,
              resourceId: securityService.maskData(aadhaarNumber, 'AADHAAR'),
              result: 'SUCCESS',
            });
          }

          return result.txnId;
        } else {
          throw new Error(result.errorMessage || 'Failed to generate OTP');
        }
      } catch (error: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message,
        }));

        recordMetric('AADHAAR_OTP_GENERATE', Date.now() - startTime, false, 'OTP_GEN_FAILED');
        
        return null;
      }
    },
    [checkRateLimit, enableEncryption, recordMetric, enableAuditLogging, userId]
  );

  // Authenticate with OTP
  const authenticateWithOTP = useCallback(
    async (aadhaarNumber: string, otp: string, txnId: string): Promise<boolean> => {
      const startTime = Date.now();
      
      try {
        if (!(await checkRateLimit(RateLimitType.AADHAAR_AUTH))) {
          return false;
        }

        setState(prev => ({ ...prev, loading: true, error: null }));

        const result = await aadhaarService.authenticateWithOTP({
          uid: aadhaarNumber,
          otpAuth: { otp, txnId },
        });

        const success = result.success && result.authStatus === 'Y';

        setState(prev => ({
          ...prev,
          loading: false,
          authStatus: success ? 'authenticated' : 'failed',
          authCode: success ? result.authCode : null,
        }));

        recordMetric('AADHAAR_AUTH_OTP', Date.now() - startTime, success);

        if (enableAuditLogging) {
          await auditService.logAadhaarAuth(
            userId,
            aadhaarNumber,
            'OTP',
            success,
            result.errorMessage
          );
        }

        return success;
      } catch (error: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message,
          authStatus: 'failed',
        }));
        
        recordMetric('AADHAAR_AUTH_OTP', Date.now() - startTime, false, 'AUTH_ERROR');
        
        return false;
      }
    },
    [checkRateLimit, recordMetric, enableAuditLogging, userId]
  );

  // Authenticate with Demographics
  const authenticateWithDemographic = useCallback(
    async (aadhaarNumber: string, demographics: any): Promise<boolean> => {
      const startTime = Date.now();
      
      try {
        if (!(await checkRateLimit(RateLimitType.AADHAAR_AUTH))) {
          return false;
        }

        setState(prev => ({ ...prev, loading: true, error: null }));

        const result = await aadhaarService.authenticateWithDemographic({
          uid: aadhaarNumber,
          demographicAuth: demographics,
        });

        const success = result.success && result.authStatus === 'Y';

        setState(prev => ({
          ...prev,
          loading: false,
          authStatus: success ? 'authenticated' : 'failed',
          authCode: success ? result.authCode : null,
        }));

        recordMetric('AADHAAR_AUTH_DEMOGRAPHIC', Date.now() - startTime, success);

        if (enableAuditLogging) {
          await auditService.logAadhaarAuth(
            userId,
            aadhaarNumber,
            'DEMOGRAPHIC',
            success,
            result.errorMessage
          );
        }

        return success;
      } catch (error: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message,
          authStatus: 'failed',
        }));
        
        recordMetric('AADHAAR_AUTH_DEMOGRAPHIC', Date.now() - startTime, false, 'AUTH_ERROR');
        
        return false;
      }
    },
    [checkRateLimit, recordMetric, enableAuditLogging, userId]
  );

  // Authenticate with Biometric
  const authenticateWithBiometric = useCallback(
    async (aadhaarNumber: string): Promise<boolean> => {
      const startTime = Date.now();
      
      try {
        if (!(await checkRateLimit(RateLimitType.AADHAAR_AUTH))) {
          return false;
        }

        setState(prev => ({ ...prev, loading: true, error: null }));

        // Capture biometric first
        const captureResult = await biometricService.captureFingerprint();
        
        if (!captureResult.success || !captureResult.pidData) {
          throw new Error('Failed to capture biometric');
        }

        const result = await aadhaarService.authenticateWithBiometric({
          uid: aadhaarNumber,
          biometricAuth: {
            fingerprint: captureResult.pidData.pidXml,
          },
        });

        const success = result.success && result.authStatus === 'Y';

        setState(prev => ({
          ...prev,
          loading: false,
          authStatus: success ? 'authenticated' : 'failed',
          authCode: success ? result.authCode : null,
        }));

        recordMetric('AADHAAR_AUTH_BIOMETRIC', Date.now() - startTime, success);

        if (enableAuditLogging) {
          await auditService.logAadhaarAuth(
            userId,
            aadhaarNumber,
            'BIOMETRIC',
            success,
            result.errorMessage
          );
        }

        return success;
      } catch (error: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message,
          authStatus: 'failed',
        }));
        
        recordMetric('AADHAAR_AUTH_BIOMETRIC', Date.now() - startTime, false, 'AUTH_ERROR');
        
        return false;
      }
    },
    [checkRateLimit, recordMetric, enableAuditLogging, userId]
  );

  // Perform KYC
  const performKYC = useCallback(
    async (consent: boolean): Promise<AadhaarProfile | null> => {
      const startTime = Date.now();
      
      try {
        if (!(await checkRateLimit(RateLimitType.AADHAAR_KYC))) {
          return null;
        }

        if (!state.authCode) {
          throw new Error('Authentication required before KYC');
        }

        setState(prev => ({ ...prev, loading: true, error: null }));

        const result = await aadhaarService.performKYC({
          uid: '', // Will be retrieved from auth session
          authCode: state.authCode,
          consent,
          consentText: 'I consent to share my Aadhaar data for verification',
        });

        if (result.success && result.profile) {
          // Encrypt profile data if enabled
          const profile = enableEncryption
            ? {
                ...result.profile,
                uid: securityService.maskData(result.profile.uid, 'AADHAAR'),
              }
            : result.profile;

          setState(prev => ({
            ...prev,
            loading: false,
            profile,
          }));

          recordMetric('AADHAAR_KYC', Date.now() - startTime, true);

          if (enableAuditLogging) {
            await auditService.logKYC(
              userId,
              result.profile.uid,
              'ONLINE',
              true,
              result.profile
            );
          }

          return profile;
        } else {
          throw new Error(result.errorMessage || 'KYC verification failed');
        }
      } catch (error: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message,
        }));
        
        recordMetric('AADHAAR_KYC', Date.now() - startTime, false, 'KYC_FAILED');
        
        return null;
      }
    },
    [state.authCode, checkRateLimit, enableEncryption, recordMetric, enableAuditLogging, userId]
  );

  // Verify Offline KYC
  const verifyOfflineKYC = useCallback(
    async (xmlFile: File, shareCode: string): Promise<AadhaarProfile | null> => {
      const startTime = Date.now();
      
      try {
        setState(prev => ({ ...prev, loading: true, error: null }));

        const xmlData = await xmlFile.text();
        const profile = await aadhaarService.verifyOfflineKYC(xmlData, shareCode);

        if (profile) {
          setState(prev => ({
            ...prev,
            loading: false,
            profile,
            authStatus: 'authenticated',
          }));

          recordMetric('AADHAAR_OFFLINE_KYC', Date.now() - startTime, true);

          if (enableAuditLogging) {
            await auditService.logKYC(
              userId,
              profile.uid,
              'OFFLINE',
              true,
              profile
            );
          }

          return profile;
        } else {
          throw new Error('Offline KYC verification failed');
        }
      } catch (error: any) {
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.message,
        }));
        
        recordMetric('AADHAAR_OFFLINE_KYC', Date.now() - startTime, false, 'OFFLINE_KYC_FAILED');
        
        return null;
      }
    },
    [recordMetric, enableAuditLogging, userId]
  );

  // Validate Aadhaar number
  const validateAadhaar = useCallback((aadhaarNumber: string): boolean => {
    return aadhaarService.validateAadhaarNumber(aadhaarNumber);
  }, []);

  // Mask Aadhaar number
  const maskAadhaar = useCallback((aadhaarNumber: string): string => {
    return securityService.maskData(aadhaarNumber, 'AADHAAR');
  }, []);

  // Reset state
  const reset = useCallback(() => {
    setState({
      loading: false,
      error: null,
      authStatus: 'idle',
      profile: null,
      authCode: null,
      txnId: null,
      deviceStatus: state.deviceStatus,
      rateLimitStatus: null,
    });
  }, [state.deviceStatus]);

  return {
    ...state,
    authenticateWithOTP,
    authenticateWithDemographic,
    authenticateWithBiometric,
    performKYC,
    verifyOfflineKYC,
    generateOTP,
    captureBiometric,
    initializeBiometricDevice,
    validateAadhaar,
    maskAadhaar,
    reset,
  };
}

export default useAadhaarIntegration;
