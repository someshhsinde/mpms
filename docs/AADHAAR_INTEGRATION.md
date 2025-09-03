# Aadhaar API Integration Guide

## Overview

This document provides comprehensive guidance for integrating the Aadhaar API into the Maharashtra Prison Management System. The integration enables identity verification, KYC (Know Your Customer) services, and secure authentication using India's Aadhaar system.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Architecture](#architecture)
3. [Setup Instructions](#setup-instructions)
4. [API Features](#api-features)
5. [Security Considerations](#security-considerations)
6. [Testing](#testing)
7. [Production Deployment](#production-deployment)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### Registration Requirements

1. **AUA/KUA License**: Register with UIDAI as an Authentication User Agency (AUA) or KYC User Agency (KUA)
2. **Sub-AUA Agreement**: If operating as a Sub-AUA, establish agreement with a licensed AUA
3. **Security Audit**: Complete STQC security audit and certification
4. **Infrastructure**: Set up secure infrastructure meeting UIDAI specifications

### Technical Requirements

- Node.js 16+ and npm/yarn
- SSL/TLS certificates for secure communication
- Biometric devices (for biometric authentication)
- HSM (Hardware Security Module) for production

## Architecture

### System Components

```
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Prison Mgmt   │────▶│  Aadhaar Service │────▶│   UIDAI APIs   │
│   Application   │◀────│     (Backend)    │◀────│   (External)    │
└─────────────────┘     └──────────────────┘     └─────────────────┘
        │                        │                         │
        │                        │                         │
        ▼                        ▼                         ▼
┌─────────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   User Interface│     │   Encryption     │     │   Audit Logs    │
│   Components    │     │   & Security     │     │   & Compliance  │
└─────────────────┘     └──────────────────┘     └─────────────────┘
```

### Data Flow

1. User provides Aadhaar number/VID in the application
2. Application encrypts data using UIDAI-specified encryption
3. Encrypted request sent to UIDAI servers
4. UIDAI processes and returns encrypted response
5. Application decrypts and displays result

## Setup Instructions

### 1. Install Dependencies

```bash
npm install axios crypto-js zod
npm install --save-dev @types/crypto-js
```

### 2. Configure Environment Variables

Create a `.env` file in your project root:

```env
# Aadhaar API Configuration
VITE_AADHAAR_API_URL=https://api.uidai.gov.in
VITE_AADHAAR_AUTH_URL=https://auth.uidai.gov.in
VITE_AADHAAR_KYC_URL=https://kyc.uidai.gov.in
VITE_AADHAAR_LICENSE_KEY=your_license_key
VITE_AADHAAR_ENCRYPTION_KEY=your_encryption_key
VITE_AADHAAR_SUB_AUA_CODE=your_sub_aua_code
VITE_AADHAAR_AUA_CODE=your_aua_code
```

### 3. Import Services

```typescript
import { aadhaarService } from './services/aadhaarService';
import { AadhaarVerification } from './components/AadhaarVerification';
```

### 4. Add to Your Application

```tsx
// In your main App component or router
import AadhaarVerification from './components/AadhaarVerification';

function App() {
  return (
    <Routes>
      <Route path="/aadhaar-verify" element={<AadhaarVerification />} />
      {/* Other routes */}
    </Routes>
  );
}
```

## API Features

### 1. Authentication Methods

#### OTP Authentication
```typescript
// Generate OTP
const otpResult = await aadhaarService.generateOTP({
  uid: '999999990019',
  captcha: 'ABC123',
  captchaToken: 'token123'
});

// Verify OTP
const authResult = await aadhaarService.authenticateWithOTP({
  uid: '999999990019',
  otpAuth: {
    otp: '123456',
    txnId: otpResult.txnId
  }
});
```

#### Demographic Authentication
```typescript
const authResult = await aadhaarService.authenticateWithDemographic({
  uid: '999999990019',
  demographicAuth: {
    name: 'John Doe',
    dob: '1990-01-01',
    gender: 'M',
    phone: '9876543210',
    email: 'john@example.com'
  }
});
```

#### Biometric Authentication
```typescript
const authResult = await aadhaarService.authenticateWithBiometric({
  uid: '999999990019',
  biometricAuth: {
    fingerprint: 'base64_fingerprint_data',
    iris: 'base64_iris_data',
    face: 'base64_face_data'
  }
});
```

### 2. KYC Services

```typescript
// Perform e-KYC after authentication
const kycResult = await aadhaarService.performKYC({
  uid: '999999990019',
  authCode: authResult.authCode,
  consent: true,
  consentText: 'I consent to share my Aadhaar data'
});

// Access profile data
if (kycResult.success && kycResult.profile) {
  console.log('Name:', kycResult.profile.name);
  console.log('Address:', kycResult.profile.address);
}
```

### 3. Offline KYC

```typescript
// Verify offline KYC XML
const xmlData = await readFile('aadhaar_kyc.xml');
const profile = await aadhaarService.verifyOfflineKYC(
  xmlData,
  '1234' // Share code
);
```

### 4. Virtual ID

```typescript
// Generate Virtual ID
const vidResult = await aadhaarService.generateVirtualId('999999990019');

// Use VID for authentication
const authResult = await aadhaarService.authenticateWithOTP({
  uid: vidResult.vid, // Use VID instead of Aadhaar
  otpAuth: { otp: '123456', txnId: 'txn123' }
});
```

## Security Considerations

### 1. Data Encryption

All sensitive data must be encrypted:

- **AES-256** for data encryption
- **RSA-2048** for key exchange
- **SHA-256** for hashing

### 2. Secure Storage

- Never store Aadhaar numbers in plain text
- Use tokenization for reference
- Implement secure key management

### 3. Access Control

```typescript
// Implement role-based access
const canAccessAadhaar = (user: User) => {
  return user.roles.includes('ADMIN') || 
         user.roles.includes('VERIFICATION_OFFICER');
};
```

### 4. Audit Logging

```typescript
// Log all Aadhaar operations
const logAadhaarOperation = async (operation: string, details: any) => {
  await auditLog.create({
    timestamp: new Date(),
    operation,
    userId: getCurrentUser().id,
    details: JSON.stringify(details),
    ipAddress: getClientIP()
  });
};
```

### 5. Consent Management

Always obtain and record user consent:

```typescript
interface ConsentRecord {
  userId: string;
  aadhaarNumber: string; // Masked
  consentText: string;
  consentDate: Date;
  purpose: string;
  expiryDate: Date;
}
```

## Testing

### Development Testing

Use mock data for development:

```typescript
// Enable test mode
const testMode = process.env.VITE_AADHAAR_TEST_MODE === 'true';

if (testMode) {
  // Use mock authentication
  const result = await aadhaarService.mockAuthenticate('999999990019');
}
```

### Test Aadhaar Numbers

UIDAI provides test Aadhaar numbers for development:
- `999999990019`
- `999999990027`
- `999999990035`

### Integration Testing

```typescript
describe('Aadhaar Service', () => {
  it('should validate Aadhaar number', () => {
    expect(aadhaarService.validateAadhaarNumber('999999990019')).toBe(true);
    expect(aadhaarService.validateAadhaarNumber('123456789012')).toBe(false);
  });

  it('should authenticate with OTP', async () => {
    const result = await aadhaarService.mockAuthenticate('999999990019');
    expect(result.success).toBe(true);
    expect(result.authStatus).toBe('Y');
  });
});
```

## Production Deployment

### 1. Environment Setup

```bash
# Production environment variables
VITE_AADHAAR_API_URL=https://api.uidai.gov.in
VITE_AADHAAR_TEST_MODE=false
VITE_ENABLE_ENCRYPTION=true
```

### 2. Security Checklist

- [ ] SSL/TLS certificates configured
- [ ] HSM integration for key management
- [ ] Firewall rules configured
- [ ] Rate limiting implemented
- [ ] DDoS protection enabled
- [ ] Audit logging enabled
- [ ] Backup and recovery procedures
- [ ] Incident response plan

### 3. Compliance Requirements

- **Data Localization**: Store all Aadhaar data within India
- **Data Retention**: Follow UIDAI guidelines for data retention
- **Privacy Policy**: Update privacy policy to include Aadhaar usage
- **Terms of Service**: Include Aadhaar-specific terms

### 4. Monitoring

```typescript
// Monitor API usage
const monitorAadhaarAPI = {
  totalRequests: 0,
  successfulAuths: 0,
  failedAuths: 0,
  avgResponseTime: 0,
  
  track: async (operation: string, success: boolean, responseTime: number) => {
    // Send to monitoring service
    await metrics.send({
      service: 'aadhaar',
      operation,
      success,
      responseTime
    });
  }
};
```

## Troubleshooting

### Common Issues and Solutions

#### 1. Authentication Failures

**Issue**: Authentication always fails
**Solution**:
- Verify API credentials
- Check network connectivity
- Ensure proper encryption
- Verify Aadhaar number format

#### 2. Timeout Errors

**Issue**: Requests timeout
**Solution**:
```typescript
// Increase timeout
const apiClient = axios.create({
  timeout: 60000 // 60 seconds
});
```

#### 3. Encryption Errors

**Issue**: Encryption/decryption failures
**Solution**:
- Verify encryption keys
- Check key format and encoding
- Ensure proper padding

#### 4. Biometric Device Issues

**Issue**: Biometric device not detected
**Solution**:
- Install device drivers
- Check device connectivity
- Verify device compatibility

### Error Codes

| Code | Description | Solution |
|------|-------------|----------|
| 100 | Invalid Aadhaar number | Verify number format |
| 200 | Authentication failed | Check credentials |
| 300 | KYC data not available | Ensure prior authentication |
| 400 | Invalid OTP | Request new OTP |
| 500 | Server error | Contact UIDAI support |

## API Rate Limits

- **Authentication**: 100 requests/minute
- **KYC**: 50 requests/minute
- **OTP Generation**: 10 requests/minute per user

## Support and Resources

### Official Documentation
- [UIDAI Developer Portal](https://uidai.gov.in/developers)
- [Aadhaar Authentication API](https://uidai.gov.in/images/resource/aadhaar_authentication_api.pdf)
- [e-KYC API Specification](https://uidai.gov.in/images/resource/ekyc_api_specification.pdf)

### Contact Support
- **Technical Support**: techsupport.uidai@gov.in
- **Business Queries**: help@uidai.gov.in
- **Security Issues**: security@uidai.gov.in

### Community Resources
- [Stack Overflow - Aadhaar Tag](https://stackoverflow.com/questions/tagged/aadhaar)
- [GitHub - UIDAI Samples](https://github.com/uidai)

## License and Legal

This integration must comply with:
- Aadhaar Act, 2016
- Aadhaar (Authentication) Regulations, 2016
- Information Technology Act, 2000
- UIDAI circulars and guidelines

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2024-01-20 | Initial implementation |
| 1.1.0 | 2024-01-21 | Added offline KYC support |
| 1.2.0 | 2024-01-22 | Enhanced security features |

## Appendix

### A. Aadhaar Number Validation Algorithm (Verhoeff)

```typescript
function validateAadhaar(aadhaar: string): boolean {
  // Implementation in aadhaarService.ts
  return verifyChecksum(aadhaar);
}
```

### B. Sample Consent Form

```
I, [Name], holder of Aadhaar number XXXX XXXX [Last 4 digits], 
hereby provide my voluntary consent to Maharashtra Prison Management 
System to use my Aadhaar details for the purpose of identity 
verification and maintaining prison records.

I understand that my Aadhaar information will be used only for 
the stated purpose and will be kept confidential.

Date: ___________
Signature: ___________
```

### C. Biometric Device Integration

```typescript
// Sample biometric capture
import BiometricSDK from 'biometric-sdk';

const captureBiometric = async (type: 'fingerprint' | 'iris' | 'face') => {
  const device = await BiometricSDK.getDevice();
  const data = await device.capture(type);
  return data.toBase64();
};
```

---

**Last Updated**: January 2024
**Document Version**: 1.0
**Author**: Maharashtra Prison Management System Team
