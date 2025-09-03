/**
 * System Configuration
 * Central configuration file for the AI-Enhanced Security Management System
 */

export const SystemConfig = {
  // Application Information
  app: {
    name: 'AI-Enhanced Security Management System',
    version: '2.0.0',
    environment: 'development',
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
    wsUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:3000',
  },

  // Supabase Configuration
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || 'https://canhuixyxsqgsqykzwys.supabase.co',
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eXNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs',
  },

  // Security Settings
  security: {
    sessionTimeout: 30 * 60 * 1000, // 30 minutes
    passwordMinLength: 8,
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    jwtExpiresIn: '7d',
    refreshTokenExpiresIn: '30d',
  },

  // Performance Monitoring
  performance: {
    enableMonitoring: true,
    reportingInterval: 30000, // 30 seconds
    metricsEndpoint: '/api/performance',
    thresholds: {
      lcp: { good: 2500, needsImprovement: 4000 },
      fid: { good: 100, needsImprovement: 300 },
      cls: { good: 0.1, needsImprovement: 0.25 },
      fcp: { good: 1800, needsImprovement: 3000 },
      ttfb: { good: 800, needsImprovement: 1800 },
    },
  },

  // AI Configuration
  ai: {
    enableAI: true,
    modelEndpoint: import.meta.env.VITE_AI_ENDPOINT || '/api/ai',
    maxTokens: 2000,
    temperature: 0.7,
    behaviorDetection: {
      enabled: true,
      sensitivity: 0.8,
      alertThreshold: 0.9,
    },
    facialRecognition: {
      enabled: true,
      confidence: 0.85,
      maxFaces: 50,
    },
  },

  // Surveillance Settings
  surveillance: {
    maxCameras: 100,
    recordingEnabled: true,
    motionDetection: true,
    nightVision: true,
    resolution: '1080p',
    fps: 30,
    retentionDays: 90,
    alertTypes: [
      'motion',
      'audio',
      'tampering',
      'connection_lost',
      'storage_full',
    ],
  },

  // Communication Settings
  communication: {
    webrtc: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    },
    maxCallDuration: 30 * 60 * 1000, // 30 minutes
    recordCalls: true,
  },

  // Health Management
  health: {
    quarantineThreshold: 3, // days
    testingInterval: 7, // days
    emergencyResponseTime: 180, // seconds
    telemedicineEnabled: true,
  },

  // Alert Configuration
  alerts: {
    priorities: {
      critical: { color: '#ef4444', sound: true, vibrate: true },
      high: { color: '#f97316', sound: true, vibrate: false },
      medium: { color: '#eab308', sound: false, vibrate: false },
      low: { color: '#3b82f6', sound: false, vibrate: false },
    },
    maxActiveAlerts: 50,
    autoCloseTime: 5 * 60 * 1000, // 5 minutes
  },

  // Report Settings
  reports: {
    formats: ['pdf', 'excel', 'csv', 'json'],
    scheduledReports: true,
    maxExportRows: 10000,
    compressionEnabled: true,
  },

  // System Limits
  limits: {
    maxFileSize: 50 * 1024 * 1024, // 50MB
    maxImageSize: 10 * 1024 * 1024, // 10MB
    maxVideoSize: 500 * 1024 * 1024, // 500MB
    maxConcurrentUsers: 500,
    maxApiRequestsPerMinute: 100,
  },

  // Feature Flags
  features: {
    biometricAuth: true,
    blockchainIntegration: false,
    advancedAnalytics: true,
    predictiveAnalytics: true,
    vr_training: true,
    drone_surveillance: true,
    iot_sensors: true,
    epidemic_management: true,
  },

  // Localization
  localization: {
    defaultLanguage: 'en',
    supportedLanguages: ['en', 'hi', 'mr'],
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    timezone: 'Asia/Kolkata',
  },

  // Backup Configuration
  backup: {
    enabled: true,
    interval: 24 * 60 * 60 * 1000, // 24 hours
    retentionDays: 30,
    destinations: ['local', 'cloud'],
  },

  // Audit Settings
  audit: {
    enabled: true,
    logLevel: 'info',
    retentionDays: 365,
    sensitiveDataMasking: true,
  },

  // Emergency Protocols
  emergency: {
    codes: {
      red: 'Fire Emergency',
      blue: 'Medical Emergency',
      yellow: 'Security Breach',
      black: 'Riot/Violence',
      green: 'All Clear',
    },
    autoLockdown: true,
    externalNotification: true,
  },

  // Integration APIs
  integrations: {
    aadhaar: {
      enabled: true,
      endpoint: import.meta.env.VITE_AADHAAR_API || '/api/aadhaar',
    },
    police: {
      enabled: true,
      endpoint: import.meta.env.VITE_POLICE_API || '/api/police',
    },
    court: {
      enabled: true,
      endpoint: import.meta.env.VITE_COURT_API || '/api/court',
    },
  },
};

// Validation function
export function validateConfig(): boolean {
  const required = [
    SystemConfig.app.name,
    SystemConfig.app.version,
    SystemConfig.supabase.url,
    SystemConfig.supabase.anonKey,
  ];

  return required.every(value => value !== undefined && value !== '');
}

// Get feature flag
export function isFeatureEnabled(feature: keyof typeof SystemConfig.features): boolean {
  return SystemConfig.features[feature] ?? false;
}

// Get alert priority
export function getAlertPriority(level: 'critical' | 'high' | 'medium' | 'low') {
  return SystemConfig.alerts.priorities[level];
}

export default SystemConfig;
