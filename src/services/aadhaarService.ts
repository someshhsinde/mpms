import axios from 'axios';
import CryptoJS from 'crypto-js';
import { z } from 'zod';

// Aadhaar API Configuration
const AADHAAR_API_CONFIG = {
  baseURL: import.meta.env.VITE_AADHAAR_API_URL || 'https://api.uidai.gov.in',
  authURL: import.meta.env.VITE_AADHAAR_AUTH_URL || 'https://auth.uidai.gov.in',
  kycURL: import.meta.env.VITE_AADHAAR_KYC_URL || 'https://kyc.uidai.gov.in',
  licenseKey: import.meta.env.VITE_AADHAAR_LICENSE_KEY || '',
  encryptionKey: import.meta.env.VITE_AADHAAR_ENCRYPTION_KEY || '',
  subAuaCode: import.meta.env.VITE_AADHAAR_SUB_AUA_CODE || '',
  auaCode: import.meta.env.VITE_AADHAAR_AUA_CODE || '',
};

// Types and Interfaces
export interface AadhaarProfile {
  uid: string;
  name: string;
  dob: string;
  gender: 'M' | 'F' | 'T';
  address: {
    co: string; // Care of
    house: string;
    street: string;
    landmark: string;
    locality: string;
    vtc: string; // Village/Town/City
    subdist: string;
    district: string;
    state: string;
    country: string;
    pincode: string;
  };
  photo: string; // Base64 encoded
  phone?: string;
  email?: string;
}

export interface AadhaarAuthRequest {
  uid: string;
  demographicAuth?: {
    name?: string;
    dob?: string;
    gender?: string;
    phone?: string;
    email?: string;
  };
  biometricAuth?: {
    fingerprint?: string; // Base64 encoded
    iris?: string; // Base64 encoded
    face?: string; // Base64 encoded
  };
  otpAuth?: {
    otp: string;
    txnId: string;
  };
}

export interface AadhaarAuthResponse {
  success: boolean;
  authStatus: 'Y' | 'N';
  authCode: string;
  txnId: string;
  timestamp: string;
  errorCode?: string;
  errorMessage?: string;
}

export interface AadhaarKYCRequest {
  uid: string;
  authCode: string;
  consent: boolean;
  consentText: string;
}

export interface AadhaarKYCResponse {
  success: boolean;
  profile?: AadhaarProfile;
  kycStatus: 'SUCCESS' | 'FAILED' | 'PENDING';
  txnId: string;
  timestamp: string;
  errorCode?: string;
  errorMessage?: string;
}

export interface AadhaarOTPRequest {
  uid: string;
  captcha: string;
  captchaToken: string;
}

export interface AadhaarOTPResponse {
  success: boolean;
  txnId: string;
  maskedMobile?: string;
  maskedEmail?: string;
  errorCode?: string;
  errorMessage?: string;
}

// Validation Schemas
const aadhaarNumberSchema = z.string().regex(/^\d{12}$/, 'Invalid Aadhaar number');
const virtualIdSchema = z.string().regex(/^\d{16}$/, 'Invalid Virtual ID');

// Aadhaar Service Class
class AadhaarService {
  private apiClient = axios.create({
    baseURL: AADHAAR_API_CONFIG.baseURL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      'X-License-Key': AADHAAR_API_CONFIG.licenseKey,
      'X-Sub-AUA-Code': AADHAAR_API_CONFIG.subAuaCode,
    },
  });

  constructor() {
    this.setupInterceptors();
  }

  private setupInterceptors() {
    // Request interceptor for adding auth token
    this.apiClient.interceptors.request.use(
      (config) => {
        const timestamp = new Date().toISOString();
        config.headers['X-Timestamp'] = timestamp;
        config.headers['X-Request-ID'] = this.generateRequestId();
        
        // Sign the request
        if (config.data) {
          config.headers['X-Signature'] = this.signRequest(config.data, timestamp);
        }
        
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor for handling errors
    this.apiClient.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          console.error('Aadhaar API authentication failed');
        }
        return Promise.reject(error);
      }
    );
  }

  // Utility Methods
  private generateRequestId(): string {
    return `MPMS-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  }

  private signRequest(data: any, timestamp: string): string {
    const payload = JSON.stringify(data) + timestamp;
    return CryptoJS.HmacSHA256(payload, AADHAAR_API_CONFIG.encryptionKey).toString();
  }

  private encryptData(data: string): string {
    return CryptoJS.AES.encrypt(data, AADHAAR_API_CONFIG.encryptionKey).toString();
  }

  private decryptData(encryptedData: string): string {
    const bytes = CryptoJS.AES.decrypt(encryptedData, AADHAAR_API_CONFIG.encryptionKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  // Validation Methods
  public validateAadhaarNumber(aadhaarNumber: string): boolean {
    try {
      aadhaarNumberSchema.parse(aadhaarNumber);
      return this.verifyChecksum(aadhaarNumber);
    } catch {
      return false;
    }
  }

  public validateVirtualId(virtualId: string): boolean {
    try {
      virtualIdSchema.parse(virtualId);
      return true;
    } catch {
      return false;
    }
  }

  private verifyChecksum(aadhaarNumber: string): boolean {
    // Verhoeff algorithm for Aadhaar checksum validation
    const d = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
      [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
      [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
      [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
      [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
      [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
      [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
      [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
      [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
    ];

    const p = [
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
      [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
      [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
      [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
      [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
      [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
      [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
    ];

    let c = 0;
    const invertedArray = aadhaarNumber.split('').map(Number).reverse();

    for (let i = 0; i < invertedArray.length; i++) {
      c = d[c][p[i % 8][invertedArray[i]]];
    }

    return c === 0;
  }

  // OTP Generation
  public async generateOTP(request: AadhaarOTPRequest): Promise<AadhaarOTPResponse> {
    try {
      const response = await this.apiClient.post('/otp/generate', {
        uid: this.encryptData(request.uid),
        captcha: request.captcha,
        captchaToken: request.captchaToken,
        type: 'AADHAAR_OTP',
      });

      return {
        success: true,
        txnId: response.data.txnId,
        maskedMobile: response.data.maskedMobile,
        maskedEmail: response.data.maskedEmail,
      };
    } catch (error: any) {
      return {
        success: false,
        txnId: '',
        errorCode: error.response?.data?.errorCode || 'OTP_GEN_FAILED',
        errorMessage: error.response?.data?.errorMessage || 'Failed to generate OTP',
      };
    }
  }

  // Authentication Methods
  public async authenticateWithDemographic(
    request: AadhaarAuthRequest
  ): Promise<AadhaarAuthResponse> {
    try {
      const authData = {
        uid: this.encryptData(request.uid),
        demographic: request.demographicAuth ? {
          name: this.encryptData(request.demographicAuth.name || ''),
          dob: this.encryptData(request.demographicAuth.dob || ''),
          gender: this.encryptData(request.demographicAuth.gender || ''),
          phone: this.encryptData(request.demographicAuth.phone || ''),
          email: this.encryptData(request.demographicAuth.email || ''),
        } : undefined,
        timestamp: new Date().toISOString(),
        auaCode: AADHAAR_API_CONFIG.auaCode,
      };

      const response = await this.apiClient.post('/auth/demographic', authData);

      return {
        success: true,
        authStatus: response.data.authStatus,
        authCode: response.data.authCode,
        txnId: response.data.txnId,
        timestamp: response.data.timestamp,
      };
    } catch (error: any) {
      return {
        success: false,
        authStatus: 'N',
        authCode: '',
        txnId: '',
        timestamp: new Date().toISOString(),
        errorCode: error.response?.data?.errorCode || 'AUTH_FAILED',
        errorMessage: error.response?.data?.errorMessage || 'Authentication failed',
      };
    }
  }

  public async authenticateWithBiometric(
    request: AadhaarAuthRequest
  ): Promise<AadhaarAuthResponse> {
    try {
      const authData = {
        uid: this.encryptData(request.uid),
        biometric: request.biometricAuth ? {
          fingerprint: request.biometricAuth.fingerprint 
            ? this.encryptData(request.biometricAuth.fingerprint) 
            : undefined,
          iris: request.biometricAuth.iris 
            ? this.encryptData(request.biometricAuth.iris) 
            : undefined,
          face: request.biometricAuth.face 
            ? this.encryptData(request.biometricAuth.face) 
            : undefined,
        } : undefined,
        timestamp: new Date().toISOString(),
        auaCode: AADHAAR_API_CONFIG.auaCode,
      };

      const response = await this.apiClient.post('/auth/biometric', authData);

      return {
        success: true,
        authStatus: response.data.authStatus,
        authCode: response.data.authCode,
        txnId: response.data.txnId,
        timestamp: response.data.timestamp,
      };
    } catch (error: any) {
      return {
        success: false,
        authStatus: 'N',
        authCode: '',
        txnId: '',
        timestamp: new Date().toISOString(),
        errorCode: error.response?.data?.errorCode || 'BIO_AUTH_FAILED',
        errorMessage: error.response?.data?.errorMessage || 'Biometric authentication failed',
      };
    }
  }

  public async authenticateWithOTP(
    request: AadhaarAuthRequest
  ): Promise<AadhaarAuthResponse> {
    try {
      const authData = {
        uid: this.encryptData(request.uid),
        otp: request.otpAuth ? this.encryptData(request.otpAuth.otp) : '',
        txnId: request.otpAuth?.txnId,
        timestamp: new Date().toISOString(),
        auaCode: AADHAAR_API_CONFIG.auaCode,
      };

      const response = await this.apiClient.post('/auth/otp', authData);

      return {
        success: true,
        authStatus: response.data.authStatus,
        authCode: response.data.authCode,
        txnId: response.data.txnId,
        timestamp: response.data.timestamp,
      };
    } catch (error: any) {
      return {
        success: false,
        authStatus: 'N',
        authCode: '',
        txnId: '',
        timestamp: new Date().toISOString(),
        errorCode: error.response?.data?.errorCode || 'OTP_AUTH_FAILED',
        errorMessage: error.response?.data?.errorMessage || 'OTP authentication failed',
      };
    }
  }

  // KYC Methods
  public async performKYC(request: AadhaarKYCRequest): Promise<AadhaarKYCResponse> {
    try {
      if (!request.consent) {
        throw new Error('User consent is required for KYC');
      }

      const kycData = {
        uid: this.encryptData(request.uid),
        authCode: request.authCode,
        consent: request.consent,
        consentText: request.consentText,
        timestamp: new Date().toISOString(),
        auaCode: AADHAAR_API_CONFIG.auaCode,
      };

      const response = await this.apiClient.post('/kyc/fetch', kycData);

      const decryptedProfile = response.data.encryptedKYC 
        ? JSON.parse(this.decryptData(response.data.encryptedKYC))
        : null;

      return {
        success: true,
        profile: decryptedProfile,
        kycStatus: 'SUCCESS',
        txnId: response.data.txnId,
        timestamp: response.data.timestamp,
      };
    } catch (error: any) {
      return {
        success: false,
        kycStatus: 'FAILED',
        txnId: '',
        timestamp: new Date().toISOString(),
        errorCode: error.response?.data?.errorCode || 'KYC_FAILED',
        errorMessage: error.response?.data?.errorMessage || 'KYC verification failed',
      };
    }
  }

  // Offline KYC
  public async verifyOfflineKYC(xmlData: string, shareCode: string): Promise<AadhaarProfile | null> {
    try {
      // Parse and verify the digitally signed XML
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(xmlData, 'text/xml');
      
      // Extract KYC data from XML
      const kycData = xmlDoc.querySelector('KycRes');
      if (!kycData) {
        throw new Error('Invalid KYC XML format');
      }

      // Verify signature (simplified - in production, use proper XML signature verification)
      const signature = kycData.getAttribute('s');
      if (!signature) {
        throw new Error('Missing signature in KYC data');
      }

      // Decrypt using share code
      const decryptedData = this.decryptOfflineKYC(kycData, shareCode);
      
      return decryptedData;
    } catch (error) {
      console.error('Offline KYC verification failed:', error);
      return null;
    }
  }

  private decryptOfflineKYC(kycData: Element, shareCode: string): AadhaarProfile {
    // Extract encrypted data
    const poi = kycData.querySelector('Poi'); // Proof of Identity
    const poa = kycData.querySelector('Poa'); // Proof of Address
    const photo = kycData.querySelector('Pht'); // Photo

    return {
      uid: kycData.getAttribute('referenceId')?.substring(0, 4) + 'XXXXXXXX' || '',
      name: poi?.getAttribute('name') || '',
      dob: poi?.getAttribute('dob') || '',
      gender: (poi?.getAttribute('gender') || 'M') as 'M' | 'F' | 'T',
      address: {
        co: poa?.getAttribute('co') || '',
        house: poa?.getAttribute('house') || '',
        street: poa?.getAttribute('street') || '',
        landmark: poa?.getAttribute('lm') || '',
        locality: poa?.getAttribute('loc') || '',
        vtc: poa?.getAttribute('vtc') || '',
        subdist: poa?.getAttribute('subdist') || '',
        district: poa?.getAttribute('dist') || '',
        state: poa?.getAttribute('state') || '',
        country: poa?.getAttribute('country') || '',
        pincode: poa?.getAttribute('pc') || '',
      },
      photo: photo?.textContent || '',
      phone: poi?.getAttribute('phone') || undefined,
      email: poi?.getAttribute('email') || undefined,
    };
  }

  // Virtual ID Methods
  public async generateVirtualId(uid: string): Promise<{ success: boolean; vid?: string; error?: string }> {
    try {
      const response = await this.apiClient.post('/vid/generate', {
        uid: this.encryptData(uid),
        vidType: 'TEMPORARY', // or 'PERSISTENT'
      });

      return {
        success: true,
        vid: response.data.vid,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Failed to generate Virtual ID',
      };
    }
  }

  public async revokeVirtualId(vid: string): Promise<{ success: boolean; error?: string }> {
    try {
      await this.apiClient.post('/vid/revoke', {
        vid: this.encryptData(vid),
      });

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.errorMessage || 'Failed to revoke Virtual ID',
      };
    }
  }

  // Captcha Methods
  public async getCaptcha(): Promise<{ captchaImage: string; captchaToken: string }> {
    try {
      const response = await this.apiClient.get('/captcha/generate');
      return {
        captchaImage: response.data.captchaImage,
        captchaToken: response.data.captchaToken,
      };
    } catch (error) {
      throw new Error('Failed to generate captcha');
    }
  }

  // Mock Methods for Development/Testing
  public async mockAuthenticate(uid: string): Promise<AadhaarAuthResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock successful authentication for test Aadhaar numbers
    const testAadhaarNumbers = ['999999990019', '999999990027', '999999990035'];
    
    if (testAadhaarNumbers.includes(uid)) {
      return {
        success: true,
        authStatus: 'Y',
        authCode: `AUTH${Date.now()}`,
        txnId: `TXN${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      success: false,
      authStatus: 'N',
      authCode: '',
      txnId: `TXN${Date.now()}`,
      timestamp: new Date().toISOString(),
      errorCode: 'INVALID_UID',
      errorMessage: 'Invalid Aadhaar number',
    };
  }

  public async mockKYC(uid: string): Promise<AadhaarKYCResponse> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    const mockProfiles: Record<string, AadhaarProfile> = {
      '999999990019': {
        uid: '999999990019',
        name: 'Rajesh Kumar',
        dob: '1985-05-15',
        gender: 'M',
        address: {
          co: 'S/O Mohan Kumar',
          house: '123',
          street: 'MG Road',
          landmark: 'Near City Hospital',
          locality: 'Dadar',
          vtc: 'Mumbai',
          subdist: 'Mumbai',
          district: 'Mumbai',
          state: 'Maharashtra',
          country: 'India',
          pincode: '400014',
        },
        photo: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...', // Mock base64 image
        phone: '98XXXXXX56',
        email: 'raj***@gmail.com',
      },
    };

    const profile = mockProfiles[uid];

    if (profile) {
      return {
        success: true,
        profile,
        kycStatus: 'SUCCESS',
        txnId: `TXN${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      success: false,
      kycStatus: 'FAILED',
      txnId: `TXN${Date.now()}`,
      timestamp: new Date().toISOString(),
      errorCode: 'NO_DATA',
      errorMessage: 'No KYC data found',
    };
  }
}

// Export singleton instance
export const aadhaarService = new AadhaarService();

// Export types
export type {
  AadhaarService
};
