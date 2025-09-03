# Complete Aadhaar Integration Implementation Guide

## 🚀 Quick Start

This guide provides step-by-step instructions for implementing the complete Aadhaar API integration with biometric support and advanced security features in your Maharashtra Prison Management System.

## 📋 Table of Contents

1. [System Architecture](#system-architecture)
2. [Installation](#installation)
3. [Configuration](#configuration)
4. [Usage Examples](#usage-examples)
5. [Security Setup](#security-setup)
6. [Deployment](#deployment)
7. [Testing](#testing)
8. [Troubleshooting](#troubleshooting)

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Application                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────┐    ┌──────────────────────────────┐  │
│  │  UI Components  │───▶│  useAadhaarIntegration Hook  │  │
│  └─────────────────┘    └──────────────────────────────┘  │
│                                    │                        │
│                                    ▼                        │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Service Layer                           │  │
│  ├────────────────┬─────────────┬────────────┬────────┤  │
│  │ Aadhaar Service│  Biometric  │  Security  │ Audit  │  │
│  │                │   Service   │  Service   │Service │  │
│  └────────────────┴─────────────┴────────────┴────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
        ┌────────────────────────────────────────┐
        │         External Services              │
        ├────────────────┬───────────────────────┤
        │  UIDAI APIs    │  Biometric Devices    │
        └────────────────┴───────────────────────┘
```

## Installation

### 1. Install Required Dependencies

```bash
# Core dependencies
npm install axios crypto-js zod

# TypeScript types
npm install --save-dev @types/crypto-js

# Additional dependencies for production
npm install node-forge xml2js
```

### 2. Copy Service Files

Copy all service files to your project:

```
src/
├── services/
│   ├── aadhaarService.ts       # Aadhaar API integration
│   ├── biometricService.ts     # Biometric device integration
│   ├── securityService.ts      # Security and encryption
│   ├── auditService.ts         # Audit logging
│   └── monitoringService.ts    # Rate limiting and monitoring
├── hooks/
│   └── useAadhaarIntegration.ts # React hook for easy integration
└── components/
    └── AadhaarVerification.tsx  # UI component
```

## Configuration

### 1. Environment Variables

Create a `.env` file in your project root:

```env
# Aadhaar API Configuration
VITE_AADHAAR_API_URL=https://api.uidai.gov.in
VITE_AADHAAR_AUTH_URL=https://auth.uidai.gov.in
VITE_AADHAAR_KYC_URL=https://kyc.uidai.gov.in
VITE_AADHAAR_LICENSE_KEY=your_license_key_here
VITE_AADHAAR_ENCRYPTION_KEY=your_encryption_key_here
VITE_AADHAAR_SUB_AUA_CODE=your_sub_aua_code_here
VITE_AADHAAR_AUA_CODE=your_aua_code_here

# Security Configuration
VITE_MASTER_KEY=your_master_encryption_key_here
VITE_ENABLE_HSM=false
VITE_HSM_URL=https://hsm.example.com
VITE_HSM_API_KEY=your_hsm_api_key_here

# Monitoring Configuration
VITE_ENABLE_MONITORING=true
VITE_ENABLE_AUDIT_LOGGING=true
VITE_LOG_RETENTION_DAYS=365

# Test Mode
VITE_AADHAAR_TEST_MODE=true # Set to false in production
```

### 2. Database Setup

Create the following table in your Supabase database:

```sql
-- Audit logs table
CREATE TABLE audit_logs (
    id TEXT PRIMARY KEY,
    timestamp TIMESTAMPTZ NOT NULL,
    event_type TEXT NOT NULL,
    severity TEXT NOT NULL,
    user_id TEXT,
    user_name TEXT,
    resource_type TEXT,
    resource_id TEXT,
    operation TEXT,
    result TEXT NOT NULL,
    error_code TEXT,
    error_message TEXT,
    metadata JSONB,
    ip_address INET,
    user_agent TEXT,
    session_id TEXT,
    request_id TEXT,
    response_time INTEGER,
    data_accessed TEXT[],
    compliance_flags TEXT[],
    signature TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX idx_audit_logs_severity ON audit_logs(severity);
CREATE INDEX idx_audit_logs_result ON audit_logs(result);

-- Enable Row Level Security
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create policy for authenticated users
CREATE POLICY "Authenticated users can view audit logs" ON audit_logs
    FOR SELECT
    TO authenticated
    USING (true);

-- Create policy for service role
CREATE POLICY "Service role can insert audit logs" ON audit_logs
    FOR INSERT
    TO service_role
    USING (true);
```

## Usage Examples

### 1. Basic Implementation in React Component

```tsx
import React from 'react';
import { useAadhaarIntegration } from '../hooks/useAadhaarIntegration';
import { Button, TextField, CircularProgress, Alert } from '@mui/material';

function PrisonerVerification() {
  const {
    loading,
    error,
    authStatus,
    profile,
    authenticateWithOTP,
    generateOTP,
    performKYC,
    validateAadhaar,
    maskAadhaar,
  } = useAadhaarIntegration({
    userId: 'current-user-id',
    enableRateLimiting: true,
    enableAuditLogging: true,
  });

  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [otp, setOtp] = useState('');

  const handleGenerateOTP = async () => {
    if (!validateAadhaar(aadhaarNumber)) {
      alert('Invalid Aadhaar number');
      return;
    }

    const txnId = await generateOTP(aadhaarNumber, 'captcha', 'token');
    if (txnId) {
      console.log('OTP sent successfully');
    }
  };

  const handleVerifyOTP = async () => {
    const success = await authenticateWithOTP(aadhaarNumber, otp, 'txnId');
    if (success) {
      // Perform KYC after successful authentication
      const profile = await performKYC(true);
      if (profile) {
        console.log('Verification successful:', profile);
      }
    }
  };

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;

  return (
    <div>
      <h2>Prisoner Aadhaar Verification</h2>
      
      <TextField
        label="Aadhaar Number"
        value={aadhaarNumber}
        onChange={(e) => setAadhaarNumber(e.target.value)}
        helperText="Enter 12-digit Aadhaar number"
      />
      
      <Button onClick={handleGenerateOTP}>
        Generate OTP
      </Button>

      <TextField
        label="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />
      
      <Button onClick={handleVerifyOTP}>
        Verify
      </Button>

      {profile && (
        <div>
          <h3>Verified Profile</h3>
          <p>Name: {profile.name}</p>
          <p>DOB: {profile.dob}</p>
          <p>Address: {profile.address.district}, {profile.address.state}</p>
        </div>
      )}
    </div>
  );
}
```

### 2. Biometric Authentication

```tsx
import { BiometricType } from '../services/biometricService';

function BiometricAuth() {
  const {
    deviceStatus,
    captureBiometric,
    authenticateWithBiometric,
    initializeBiometricDevice,
  } = useAadhaarIntegration();

  const handleBiometricAuth = async () => {
    // Ensure device is connected
    if (deviceStatus !== 'connected') {
      await initializeBiometricDevice();
    }

    // Capture and authenticate
    const captured = await captureBiometric(BiometricType.FINGERPRINT);
    if (captured) {
      const success = await authenticateWithBiometric(aadhaarNumber);
      if (success) {
        console.log('Biometric authentication successful');
      }
    }
  };

  return (
    <Button 
      onClick={handleBiometricAuth}
      disabled={deviceStatus !== 'connected'}
    >
      Authenticate with Fingerprint
    </Button>
  );
}
```

### 3. Monitoring and Alerts

```tsx
import { monitoringService } from '../services/monitoringService';

// Register alerts
monitoringService.registerAlert({
  name: 'High Authentication Failure Rate',
  condition: (metrics) => metrics.errorRate > 0.2,
  severity: 'HIGH',
  cooldownMs: 300000, // 5 minutes
  actions: [
    { type: 'LOG' },
    { type: 'EMAIL', target: 'security@prison.gov' },
  ],
});

// Check system health
const systemStatus = monitoringService.getSystemStatus();
console.log('System Health:', systemStatus.overall);
console.log('Metrics:', systemStatus.metrics);
```

## Security Setup

### 1. Enable Encryption

```typescript
import { securityService } from '../services/securityService';

// Encrypt sensitive data before storage
const encryptedAadhaar = securityService.encryptAES(aadhaarNumber);

// Tokenize for reference
const token = securityService.tokenize(
  aadhaarNumber, 
  TokenType.AADHAAR,
  1440 // 24 hours expiry
);

// Store token instead of actual Aadhaar
await saveToDatabase({
  prisonerId: 'P123',
  aadhaarToken: token.token,
});
```

### 2. Implement Rate Limiting

```typescript
import { RateLimitType } from '../services/monitoringService';

// Check rate limit before API calls
const status = monitoringService.checkRateLimit(
  RateLimitType.AADHAAR_AUTH,
  userId
);

if (!status.allowed) {
  console.log(`Rate limit exceeded. Retry after ${status.retryAfter} seconds`);
  return;
}
```

### 3. Audit Logging

```typescript
import { auditService } from '../services/auditService';

// Query audit logs
const logs = await auditService.query({
  startDate: new Date('2024-01-01'),
  endDate: new Date(),
  eventTypes: [AuditEventType.AADHAAR_AUTH_SUCCESS],
  userId: 'user123',
});

// Generate compliance report
const report = await auditService.generateComplianceReport(
  new Date('2024-01-01'),
  new Date()
);
console.log('Compliance Score:', report.complianceScore);
```

## Deployment

### 1. Production Build

```bash
# Build the application
npm run build

# Environment-specific builds
npm run build:staging
npm run build:production
```

### 2. Security Checklist

- [ ] Configure production API keys
- [ ] Enable HTTPS/TLS
- [ ] Set up firewall rules
- [ ] Configure rate limiting
- [ ] Enable audit logging
- [ ] Set up monitoring alerts
- [ ] Configure backup strategy
- [ ] Test disaster recovery

### 3. Biometric Device Setup

```bash
# Install RD Service (Windows)
1. Download RD Service from device manufacturer
2. Install the service
3. Verify installation:
   curl http://127.0.0.1:11100/rd/info

# Configure device permissions
- Grant USB access permissions
- Configure firewall for RD Service ports (11100-11105)
```

## Testing

### 1. Unit Tests

```typescript
import { aadhaarService } from '../services/aadhaarService';

describe('Aadhaar Service', () => {
  test('validates Aadhaar number', () => {
    expect(aadhaarService.validateAadhaarNumber('999999990019')).toBe(true);
    expect(aadhaarService.validateAadhaarNumber('123456789012')).toBe(false);
  });

  test('masks Aadhaar correctly', () => {
    const masked = securityService.maskData('123456789012', 'AADHAAR');
    expect(masked).toBe('XXXXXXXX9012');
  });
});
```

### 2. Integration Tests

```typescript
describe('Aadhaar Integration', () => {
  test('complete authentication flow', async () => {
    // Use test Aadhaar numbers
    const testAadhaar = '999999990019';
    
    // Mock authentication
    const authResult = await aadhaarService.mockAuthenticate(testAadhaar);
    expect(authResult.success).toBe(true);
    
    // Mock KYC
    const kycResult = await aadhaarService.mockKYC(testAadhaar);
    expect(kycResult.profile).toBeDefined();
  });
});
```

### 3. Load Testing

```bash
# Using Apache Bench
ab -n 1000 -c 10 https://api.example.com/aadhaar/auth

# Monitor metrics
const metrics = monitoringService.getMetrics();
console.log('Average Response Time:', metrics.averageResponseTime);
console.log('P95 Response Time:', metrics.p95ResponseTime);
```

## Troubleshooting

### Common Issues

#### 1. Biometric Device Not Detected

```typescript
// Check device status
const status = await biometricService.getDeviceStatus();
if (!status.connected) {
  console.log('Error:', status.error);
  
  // Try to reinitialize
  await biometricService.resetDevice();
  await biometricService.initialize();
}
```

#### 2. Rate Limit Exceeded

```typescript
// Reset rate limit for testing
monitoringService.resetRateLimit(RateLimitType.AADHAAR_AUTH, userId);

// Check current limits
const status = monitoringService.checkRateLimit(
  RateLimitType.AADHAAR_AUTH,
  userId
);
console.log('Remaining requests:', status.remaining);
console.log('Reset time:', status.resetTime);
```

#### 3. Authentication Failures

```typescript
// Check audit logs for details
const failures = await auditService.query({
  eventTypes: [AuditEventType.AADHAAR_AUTH_FAILED],
  result: 'FAILURE',
  limit: 10,
});

failures.forEach(log => {
  console.log('Failed at:', log.timestamp);
  console.log('Error:', log.errorMessage);
  console.log('Metadata:', log.metadata);
});
```

### Performance Optimization

```typescript
// Enable circuit breaker for external services
const breaker = monitoringService.createCircuitBreaker({
  name: 'aadhaar-api',
  failureThreshold: 5,
  successThreshold: 2,
  timeout: 30000,
  halfOpenRequests: 3,
});

// Use circuit breaker
await breaker.execute(async () => {
  return await aadhaarService.authenticateWithOTP(request);
});
```

## Support and Resources

### API Documentation
- [UIDAI Developer Portal](https://uidai.gov.in/developers)
- [Aadhaar Authentication API](https://uidai.gov.in/images/resource/aadhaar_authentication_api.pdf)

### Device Support
- Morpho: support@morpho.com
- Mantra: support@mantratec.com
- Startek: support@startekfin.com

### Community
- GitHub Issues: Report bugs and request features
- Stack Overflow: Tag questions with `aadhaar-api`

## License and Compliance

This implementation complies with:
- Aadhaar Act, 2016
- Information Technology Act, 2000
- UIDAI Guidelines and Circulars

---

**Last Updated**: January 2025
**Version**: 1.0.0
**Maintained By**: Maharashtra Prison Management System Team
