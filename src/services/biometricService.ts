import axios from 'axios';
import { z } from 'zod';

// Biometric Device Types
export enum BiometricDeviceType {
  MORPHO = 'MORPHO',
  MANTRA = 'MANTRA',
  STARTEK = 'STARTEK',
  PRECISION = 'PRECISION',
  SECUGEN = 'SECUGEN',
  IRIS_GUARD = 'IRIS_GUARD',
  COGENT = 'COGENT'
}

// Biometric Types
export enum BiometricType {
  FINGERPRINT = 'FMR',
  IRIS = 'IIR',
  FACE = 'FID'
}

// Biometric Quality Standards (NIST NFIQ)
export enum BiometricQuality {
  EXCELLENT = 5,
  VERY_GOOD = 4,
  GOOD = 3,
  FAIR = 2,
  POOR = 1,
  UNUSABLE = 0
}

// RD Service Discovery Response
interface RDServiceInfo {
  status: string;
  info: string;
  deviceInfo: {
    dpId: string;
    rdsId: string;
    rdsVer: string;
    dc: string;
    mi: string;
    mc: string;
    serialNo: string;
  };
  servicePort: number;
  serviceUrl: string;
}

// Biometric Capture Request
export interface BioCaptureRequest {
  type: BiometricType;
  timeout: number; // in seconds
  quality: number; // minimum quality threshold
  attempts: number; // number of attempts allowed
  format: 'ISO' | 'ANSI' | 'WSQ';
  pid?: string; // PID format version
}

// Biometric Capture Response
export interface BioCaptureResponse {
  success: boolean;
  errorCode?: string;
  errorInfo?: string;
  pidData?: PidData;
  deviceInfo?: DeviceInfo;
  timestamp: string;
}

// PID (Personal Identity Data) Structure
export interface PidData {
  pidXml: string; // Digitally signed PID XML
  sessionKey: string; // Encrypted session key
  hmac: string; // HMAC of PID data
  ci: string; // Certificate identifier
  type: BiometricType;
  format: string;
  quality: number;
  count: number;
  data: BiometricData[];
}

// Individual Biometric Data
export interface BiometricData {
  type: BiometricType;
  subType?: string; // e.g., 'LEFT_INDEX', 'RIGHT_THUMB'
  quality: number;
  data: string; // Base64 encoded biometric data
  format: string;
  timestamp: string;
}

// Device Information
export interface DeviceInfo {
  deviceId: string;
  deviceType: BiometricDeviceType;
  deviceSubType?: string;
  deviceProvider: string;
  deviceModel: string;
  serialNumber: string;
  deviceVersion: string;
  firmwareVersion: string;
  certification: string;
  serviceVersion: string;
}

// Biometric Match Request
export interface BioMatchRequest {
  template1: string; // Base64 encoded template
  template2: string; // Base64 encoded template
  type: BiometricType;
  algorithm?: 'MINUTIAE' | 'PATTERN' | 'HYBRID';
}

// Biometric Match Response
export interface BioMatchResponse {
  matched: boolean;
  score: number; // Match score (0-100)
  confidence: number; // Confidence level
  falseAcceptRate: number; // FAR
  falseRejectRate: number; // FRR
}

// Configuration
interface BiometricConfig {
  rdServicePort: number;
  rdServiceTimeout: number;
  captureTimeout: number;
  minQualityThreshold: number;
  maxRetries: number;
  enableLiveness: boolean;
  enableSpoof: boolean;
}

// Validation Schemas
const pidDataSchema = z.object({
  pidXml: z.string(),
  sessionKey: z.string(),
  hmac: z.string(),
  ci: z.string(),
  type: z.nativeEnum(BiometricType),
  format: z.string(),
  quality: z.number().min(0).max(100),
  count: z.number().positive(),
  data: z.array(z.object({
    type: z.nativeEnum(BiometricType),
    subType: z.string().optional(),
    quality: z.number(),
    data: z.string(),
    format: z.string(),
    timestamp: z.string()
  }))
});

// Biometric Service Class
export class BiometricService {
  private config: BiometricConfig;
  private rdServiceUrl: string;
  private deviceInfo: DeviceInfo | null = null;
  private isInitialized: boolean = false;

  constructor(config?: Partial<BiometricConfig>) {
    this.config = {
      rdServicePort: config?.rdServicePort || 11100,
      rdServiceTimeout: config?.rdServiceTimeout || 30000,
      captureTimeout: config?.captureTimeout || 60,
      minQualityThreshold: config?.minQualityThreshold || 60,
      maxRetries: config?.maxRetries || 3,
      enableLiveness: config?.enableLiveness || true,
      enableSpoof: config?.enableSpoof || true
    };

    this.rdServiceUrl = `http://127.0.0.1:${this.config.rdServicePort}`;
  }

  // Initialize and discover RD Service
  public async initialize(): Promise<boolean> {
    try {
      console.log('Discovering RD Service...');
      const rdService = await this.discoverRDService();
      
      if (rdService) {
        this.rdServiceUrl = rdService.serviceUrl;
        this.deviceInfo = await this.getDeviceInfo();
        this.isInitialized = true;
        console.log('Biometric service initialized successfully');
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Failed to initialize biometric service:', error);
      return false;
    }
  }

  // Discover available RD Services
  private async discoverRDService(): Promise<RDServiceInfo | null> {
    const ports = [11100, 11101, 11102, 11103, 11104, 11105]; // Common RD service ports
    
    for (const port of ports) {
      try {
        const response = await axios.get(`http://127.0.0.1:${port}/rd/info`, {
          timeout: 2000
        });
        
        if (response.status === 200) {
          console.log(`RD Service found on port ${port}`);
          return {
            status: 'READY',
            info: response.data,
            deviceInfo: this.parseDeviceInfo(response.data),
            servicePort: port,
            serviceUrl: `http://127.0.0.1:${port}`
          };
        }
      } catch (error) {
        // Continue to next port
      }
    }
    
    console.error('No RD Service found');
    return null;
  }

  // Parse device information from RD service response
  private parseDeviceInfo(xmlData: string): any {
    // Parse XML response (simplified - use proper XML parser in production)
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlData, 'text/xml');
    
    return {
      dpId: xmlDoc.querySelector('DeviceInfo')?.getAttribute('dpId') || '',
      rdsId: xmlDoc.querySelector('DeviceInfo')?.getAttribute('rdsId') || '',
      rdsVer: xmlDoc.querySelector('DeviceInfo')?.getAttribute('rdsVer') || '',
      dc: xmlDoc.querySelector('DeviceInfo')?.getAttribute('dc') || '',
      mi: xmlDoc.querySelector('DeviceInfo')?.getAttribute('mi') || '',
      mc: xmlDoc.querySelector('DeviceInfo')?.getAttribute('mc') || '',
      serialNo: xmlDoc.querySelector('DeviceInfo')?.getAttribute('serialNo') || ''
    };
  }

  // Get device information
  public async getDeviceInfo(): Promise<DeviceInfo | null> {
    try {
      const response = await axios.get(`${this.rdServiceUrl}/rd/info`, {
        timeout: this.config.rdServiceTimeout
      });
      
      const info = this.parseDeviceInfo(response.data);
      
      return {
        deviceId: info.serialNo,
        deviceType: this.detectDeviceType(info.mi),
        deviceProvider: info.dpId,
        deviceModel: info.mi,
        serialNumber: info.serialNo,
        deviceVersion: info.dc,
        firmwareVersion: info.mc,
        certification: info.rdsId,
        serviceVersion: info.rdsVer
      };
    } catch (error) {
      console.error('Failed to get device info:', error);
      return null;
    }
  }

  // Detect device type from model info
  private detectDeviceType(modelInfo: string): BiometricDeviceType {
    const mi = modelInfo.toUpperCase();
    
    if (mi.includes('MORPHO')) return BiometricDeviceType.MORPHO;
    if (mi.includes('MANTRA')) return BiometricDeviceType.MANTRA;
    if (mi.includes('STARTEK')) return BiometricDeviceType.STARTEK;
    if (mi.includes('PRECISION')) return BiometricDeviceType.PRECISION;
    if (mi.includes('SECUGEN')) return BiometricDeviceType.SECUGEN;
    if (mi.includes('IRIS')) return BiometricDeviceType.IRIS_GUARD;
    if (mi.includes('COGENT')) return BiometricDeviceType.COGENT;
    
    return BiometricDeviceType.MORPHO; // Default
  }

  // Capture biometric data
  public async capture(request: BioCaptureRequest): Promise<BioCaptureResponse> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const pidOptions = this.buildPidOptions(request);
      
      const response = await axios.post(
        `${this.rdServiceUrl}/rd/capture`,
        pidOptions,
        {
          headers: {
            'Content-Type': 'text/xml'
          },
          timeout: request.timeout * 1000
        }
      );
      
      const pidData = this.parsePidData(response.data);
      
      // Validate quality
      if (pidData.quality < request.quality) {
        return {
          success: false,
          errorCode: 'LOW_QUALITY',
          errorInfo: `Biometric quality ${pidData.quality} is below threshold ${request.quality}`,
          timestamp: new Date().toISOString()
        };
      }
      
      return {
        success: true,
        pidData,
        deviceInfo: this.deviceInfo || undefined,
        timestamp: new Date().toISOString()
      };
    } catch (error: any) {
      return {
        success: false,
        errorCode: 'CAPTURE_FAILED',
        errorInfo: error.message || 'Failed to capture biometric',
        timestamp: new Date().toISOString()
      };
    }
  }

  // Build PID options XML
  private buildPidOptions(request: BioCaptureRequest): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
      <PidOptions ver="2.0">
        <Opts fCount="${request.attempts}" fType="${request.type}" format="${request.format}" 
              pidVer="${request.pid || '2.0'}" timeout="${request.timeout * 1000}" 
              wadh="" posh="UNKNOWN" env="P">
          <Demo></Demo>
          <CustOpts>
            <Param name="LockScan" value="false"/>
            <Param name="Liveness" value="${this.config.enableLiveness}"/>
            <Param name="AntiSpoof" value="${this.config.enableSpoof}"/>
            <Param name="MinQuality" value="${request.quality}"/>
          </CustOpts>
        </Opts>
      </PidOptions>`;
  }

  // Parse PID data from response
  private parsePidData(xmlData: string): PidData {
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(xmlData, 'text/xml');
    
    const pidDataElement = xmlDoc.querySelector('PidData');
    const resp = xmlDoc.querySelector('Resp');
    
    if (resp?.getAttribute('errCode') !== '0') {
      throw new Error(resp?.getAttribute('errInfo') || 'Capture failed');
    }
    
    const bioData: BiometricData[] = [];
    const bioElements = xmlDoc.querySelectorAll('Bios Bio');
    
    bioElements.forEach(bio => {
      bioData.push({
        type: bio.getAttribute('type') as BiometricType,
        subType: bio.getAttribute('posh') || undefined,
        quality: parseInt(bio.getAttribute('qScore') || '0'),
        data: bio.textContent || '',
        format: bio.getAttribute('format') || 'ISO',
        timestamp: new Date().toISOString()
      });
    });
    
    return {
      pidXml: xmlData,
      sessionKey: pidDataElement?.querySelector('Skey')?.textContent || '',
      hmac: pidDataElement?.querySelector('Hmac')?.textContent || '',
      ci: pidDataElement?.querySelector('Skey')?.getAttribute('ci') || '',
      type: bioData[0]?.type || BiometricType.FINGERPRINT,
      format: bioData[0]?.format || 'ISO',
      quality: bioData[0]?.quality || 0,
      count: bioData.length,
      data: bioData
    };
  }

  // Capture fingerprint
  public async captureFingerprint(
    fingers: string[] = ['LEFT_INDEX'],
    minQuality: number = 60
  ): Promise<BioCaptureResponse> {
    return this.capture({
      type: BiometricType.FINGERPRINT,
      timeout: this.config.captureTimeout,
      quality: minQuality,
      attempts: this.config.maxRetries,
      format: 'ISO'
    });
  }

  // Capture iris
  public async captureIris(
    eyes: string[] = ['LEFT', 'RIGHT'],
    minQuality: number = 70
  ): Promise<BioCaptureResponse> {
    return this.capture({
      type: BiometricType.IRIS,
      timeout: this.config.captureTimeout,
      quality: minQuality,
      attempts: this.config.maxRetries,
      format: 'ISO'
    });
  }

  // Capture face
  public async captureFace(minQuality: number = 50): Promise<BioCaptureResponse> {
    return this.capture({
      type: BiometricType.FACE,
      timeout: this.config.captureTimeout,
      quality: minQuality,
      attempts: 1,
      format: 'ISO'
    });
  }

  // Match two biometric templates
  public async matchBiometric(request: BioMatchRequest): Promise<BioMatchResponse> {
    try {
      // This would typically call a matching service or SDK
      // For demonstration, we'll simulate the matching process
      
      const score = this.calculateMatchScore(
        request.template1,
        request.template2,
        request.type
      );
      
      const threshold = this.getMatchThreshold(request.type);
      const matched = score >= threshold;
      
      return {
        matched,
        score,
        confidence: matched ? score / 100 : 0,
        falseAcceptRate: this.calculateFAR(score, request.type),
        falseRejectRate: this.calculateFRR(score, request.type)
      };
    } catch (error) {
      throw new Error('Biometric matching failed');
    }
  }

  // Calculate match score (simplified - use actual matching algorithm)
  private calculateMatchScore(
    template1: string,
    template2: string,
    type: BiometricType
  ): number {
    // In production, use actual biometric matching SDK
    // This is a placeholder implementation
    
    if (template1 === template2) return 100;
    
    // Simulate score based on template similarity
    const similarity = this.calculateSimilarity(template1, template2);
    
    // Apply type-specific adjustments
    let score = similarity;
    switch (type) {
      case BiometricType.FINGERPRINT:
        score *= 0.95; // Fingerprint typically has high accuracy
        break;
      case BiometricType.IRIS:
        score *= 0.98; // Iris has highest accuracy
        break;
      case BiometricType.FACE:
        score *= 0.85; // Face has lower accuracy
        break;
    }
    
    return Math.min(100, Math.max(0, score));
  }

  // Calculate template similarity (placeholder)
  private calculateSimilarity(template1: string, template2: string): number {
    // This is a simplified similarity calculation
    // In production, use proper biometric comparison
    const len = Math.min(template1.length, template2.length);
    let matches = 0;
    
    for (let i = 0; i < len; i++) {
      if (template1[i] === template2[i]) matches++;
    }
    
    return (matches / len) * 100;
  }

  // Get matching threshold for biometric type
  private getMatchThreshold(type: BiometricType): number {
    switch (type) {
      case BiometricType.FINGERPRINT:
        return 70; // 70% match threshold for fingerprint
      case BiometricType.IRIS:
        return 75; // 75% match threshold for iris
      case BiometricType.FACE:
        return 65; // 65% match threshold for face
      default:
        return 70;
    }
  }

  // Calculate False Accept Rate
  private calculateFAR(score: number, type: BiometricType): number {
    // Simplified FAR calculation
    const threshold = this.getMatchThreshold(type);
    if (score < threshold) return 0;
    
    const farBase = {
      [BiometricType.FINGERPRINT]: 0.001,
      [BiometricType.IRIS]: 0.0001,
      [BiometricType.FACE]: 0.01
    };
    
    return farBase[type] * (100 - score) / 100;
  }

  // Calculate False Reject Rate
  private calculateFRR(score: number, type: BiometricType): number {
    // Simplified FRR calculation
    const threshold = this.getMatchThreshold(type);
    if (score >= threshold) return 0;
    
    const frrBase = {
      [BiometricType.FINGERPRINT]: 0.005,
      [BiometricType.IRIS]: 0.001,
      [BiometricType.FACE]: 0.02
    };
    
    return frrBase[type] * (threshold - score) / threshold;
  }

  // Verify liveness of biometric
  public async verifyLiveness(
    biometricData: string,
    type: BiometricType
  ): Promise<{ isLive: boolean; confidence: number }> {
    // This would integrate with liveness detection SDK
    // Placeholder implementation
    
    try {
      // Simulate liveness check
      const livenessScore = Math.random() * 100;
      const threshold = type === BiometricType.FACE ? 80 : 70;
      
      return {
        isLive: livenessScore >= threshold,
        confidence: livenessScore
      };
    } catch (error) {
      throw new Error('Liveness verification failed');
    }
  }

  // Quality check for biometric data
  public checkQuality(biometricData: BiometricData): BiometricQuality {
    const quality = biometricData.quality;
    
    if (quality >= 90) return BiometricQuality.EXCELLENT;
    if (quality >= 75) return BiometricQuality.VERY_GOOD;
    if (quality >= 60) return BiometricQuality.GOOD;
    if (quality >= 40) return BiometricQuality.FAIR;
    if (quality >= 20) return BiometricQuality.POOR;
    return BiometricQuality.UNUSABLE;
  }

  // Convert biometric format
  public async convertFormat(
    data: string,
    fromFormat: string,
    toFormat: string,
    type: BiometricType
  ): Promise<string> {
    // This would use format conversion libraries
    // Placeholder implementation
    
    if (fromFormat === toFormat) return data;
    
    // In production, use actual format conversion
    console.log(`Converting ${type} from ${fromFormat} to ${toFormat}`);
    return data; // Return same data for now
  }

  // Extract minutiae from fingerprint
  public async extractMinutiae(
    fingerprintData: string,
    format: string = 'ISO'
  ): Promise<{ minutiae: any[]; quality: number }> {
    // This would use fingerprint SDK for minutiae extraction
    // Placeholder implementation
    
    return {
      minutiae: [
        { x: 100, y: 150, angle: 45, type: 'bifurcation' },
        { x: 200, y: 250, angle: 90, type: 'ending' },
        // More minutiae points...
      ],
      quality: 75
    };
  }

  // Reset device
  public async resetDevice(): Promise<boolean> {
    try {
      await axios.post(`${this.rdServiceUrl}/rd/reset`, null, {
        timeout: 5000
      });
      return true;
    } catch (error) {
      console.error('Failed to reset device:', error);
      return false;
    }
  }

  // Get device status
  public async getDeviceStatus(): Promise<{
    connected: boolean;
    ready: boolean;
    error?: string;
  }> {
    try {
      const response = await axios.get(`${this.rdServiceUrl}/rd/info`, {
        timeout: 2000
      });
      
      return {
        connected: true,
        ready: response.status === 200
      };
    } catch (error) {
      return {
        connected: false,
        ready: false,
        error: 'Device not connected or RD service not running'
      };
    }
  }

  // Calibrate device
  public async calibrateDevice(): Promise<boolean> {
    try {
      // Device-specific calibration
      console.log('Calibrating biometric device...');
      
      // This would call device-specific calibration API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Device calibration completed');
      return true;
    } catch (error) {
      console.error('Device calibration failed:', error);
      return false;
    }
  }

  // Test capture
  public async testCapture(type: BiometricType): Promise<boolean> {
    try {
      const result = await this.capture({
        type,
        timeout: 10,
        quality: 30, // Low quality for testing
        attempts: 1,
        format: 'ISO'
      });
      
      return result.success;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const biometricService = new BiometricService();

// Export default
export default BiometricService;
