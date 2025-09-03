import React, { useState } from 'react';
import {
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  CircularProgress,
  Tab,
  Tabs,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  Avatar,
  Paper,
  Divider,
  IconButton,
  InputAdornment,
} from '@mui/material';
import {
  Fingerprint,
  CameraAlt,
  Visibility,
  Phone,
  Email,
  CheckCircle,
  Error,
  Upload,
  RefreshOutlined,
  PersonOutline,
  HomeOutlined,
  CalendarToday,
} from '@mui/icons-material';
import { aadhaarService } from '../services/aadhaarService';
import type {
  AadhaarProfile,
  AadhaarAuthResponse,
  AadhaarKYCResponse,
} from '../services/aadhaarService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`aadhaar-tabpanel-${index}`}
      aria-labelledby={`aadhaar-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

export const AadhaarVerification: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Form states
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [virtualId, setVirtualId] = useState('');
  const [otp, setOtp] = useState('');
  const [txnId, setTxnId] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaImage, setCaptchaImage] = useState('');
  
  // Demographic auth
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  
  // Biometric auth
  const [fingerprintData, setFingerprintData] = useState('');
  const [irisData, setIrisData] = useState('');
  const [faceData, setFaceData] = useState('');
  
  // KYC
  const [authCode, setAuthCode] = useState('');
  const [consent, setConsent] = useState(false);
  const [profile, setProfile] = useState<AadhaarProfile | null>(null);
  
  // Offline KYC
  const [xmlFile, setXmlFile] = useState<File | null>(null);
  const [shareCode, setShareCode] = useState('');

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
    setError(null);
    setSuccess(null);
  };

  const validateInput = (): boolean => {
    if (!aadhaarNumber && !virtualId) {
      setError('Please enter Aadhaar number or Virtual ID');
      return false;
    }

    if (aadhaarNumber && !aadhaarService.validateAadhaarNumber(aadhaarNumber)) {
      setError('Invalid Aadhaar number format');
      return false;
    }

    if (virtualId && !aadhaarService.validateVirtualId(virtualId)) {
      setError('Invalid Virtual ID format');
      return false;
    }

    return true;
  };

  const generateCaptcha = async () => {
    try {
      setLoading(true);
      const result = await aadhaarService.getCaptcha();
      setCaptchaImage(result.captchaImage);
      setCaptchaToken(result.captchaToken);
    } catch (error) {
      setError('Failed to generate captcha');
    } finally {
      setLoading(false);
    }
  };

  const generateOTP = async () => {
    if (!validateInput()) return;
    if (!captcha || !captchaToken) {
      setError('Please enter captcha');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await aadhaarService.generateOTP({
        uid: aadhaarNumber || virtualId,
        captcha,
        captchaToken,
      });

      if (result.success) {
        setTxnId(result.txnId);
        setSuccess(`OTP sent to ${result.maskedMobile || 'registered mobile'}`);
      } else {
        setError(result.errorMessage || 'Failed to generate OTP');
      }
    } catch (error) {
      setError('Failed to generate OTP');
    } finally {
      setLoading(false);
    }
  };

  const authenticateWithOTP = async () => {
    if (!validateInput()) return;
    if (!otp || !txnId) {
      setError('Please enter OTP');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await aadhaarService.authenticateWithOTP({
        uid: aadhaarNumber || virtualId,
        otpAuth: { otp, txnId },
      });

      handleAuthResponse(result);
    } catch (error) {
      setError('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const authenticateWithDemographic = async () => {
    if (!validateInput()) return;
    if (!name || !dob) {
      setError('Please enter name and date of birth');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await aadhaarService.authenticateWithDemographic({
        uid: aadhaarNumber || virtualId,
        demographicAuth: { name, dob, gender, phone, email },
      });

      handleAuthResponse(result);
    } catch (error) {
      setError('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const authenticateWithBiometric = async () => {
    if (!validateInput()) return;
    if (!fingerprintData && !irisData && !faceData) {
      setError('Please provide at least one biometric');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await aadhaarService.authenticateWithBiometric({
        uid: aadhaarNumber || virtualId,
        biometricAuth: {
          fingerprint: fingerprintData,
          iris: irisData,
          face: faceData,
        },
      });

      handleAuthResponse(result);
    } catch (error) {
      setError('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthResponse = (result: AadhaarAuthResponse) => {
    if (result.success && result.authStatus === 'Y') {
      setAuthCode(result.authCode);
      setSuccess('Authentication successful! You can now perform KYC.');
    } else {
      setError(result.errorMessage || 'Authentication failed');
    }
  };

  const performKYC = async () => {
    if (!authCode) {
      setError('Please authenticate first');
      return;
    }
    if (!consent) {
      setError('Please provide consent for KYC');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const result = await aadhaarService.performKYC({
        uid: aadhaarNumber || virtualId,
        authCode,
        consent,
        consentText: 'I consent to share my Aadhaar data for prison management system verification',
      });

      if (result.success && result.profile) {
        setProfile(result.profile);
        setSuccess('KYC verification successful!');
      } else {
        setError(result.errorMessage || 'KYC verification failed');
      }
    } catch (error) {
      setError('KYC verification failed');
    } finally {
      setLoading(false);
    }
  };

  const verifyOfflineKYC = async () => {
    if (!xmlFile || !shareCode) {
      setError('Please select XML file and enter share code');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const xmlData = await xmlFile.text();
      const result = await aadhaarService.verifyOfflineKYC(xmlData, shareCode);

      if (result) {
        setProfile(result);
        setSuccess('Offline KYC verification successful!');
      } else {
        setError('Offline KYC verification failed');
      }
    } catch (error) {
      setError('Offline KYC verification failed');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'text/xml') {
      setXmlFile(file);
    } else {
      setError('Please select a valid XML file');
    }
  };

  // Mock authentication for testing
  const mockAuthenticate = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use test Aadhaar number
      const testAadhaar = '999999990019';
      setAadhaarNumber(testAadhaar);
      
      const authResult = await aadhaarService.mockAuthenticate(testAadhaar);
      handleAuthResponse(authResult);
      
      if (authResult.success) {
        // Perform mock KYC
        const kycResult = await aadhaarService.mockKYC(testAadhaar);
        if (kycResult.success && kycResult.profile) {
          setProfile(kycResult.profile);
          setSuccess('Mock verification successful!');
        }
      }
    } catch (error) {
      setError('Mock authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card sx={{ maxWidth: 900, mx: 'auto', mt: 2 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Fingerprint color="primary" />
          Aadhaar Verification System
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
            {success}
          </Alert>
        )}

        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab label="OTP Authentication" />
            <Tab label="Demographic Auth" />
            <Tab label="Biometric Auth" />
            <Tab label="KYC Verification" />
            <Tab label="Offline KYC" />
          </Tabs>
        </Box>

        {/* Common Input Fields */}
        <Box sx={{ mt: 3, mb: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Aadhaar Number"
                value={aadhaarNumber}
                onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, '').slice(0, 12))}
                placeholder="Enter 12-digit Aadhaar"
                inputProps={{ maxLength: 12 }}
                helperText="Enter 12-digit Aadhaar number"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Virtual ID (Optional)"
                value={virtualId}
                onChange={(e) => setVirtualId(e.target.value.replace(/\D/g, '').slice(0, 16))}
                placeholder="Enter 16-digit VID"
                inputProps={{ maxLength: 16 }}
                helperText="Enter 16-digit Virtual ID instead of Aadhaar"
              />
            </Grid>
          </Grid>
        </Box>

        {/* OTP Authentication Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {captchaImage && (
                  <img src={captchaImage} alt="Captcha" style={{ height: 50 }} />
                )}
                <TextField
                  label="Enter Captcha"
                  value={captcha}
                  onChange={(e) => setCaptcha(e.target.value)}
                  size="small"
                />
                <IconButton onClick={generateCaptcha} color="primary">
                  <RefreshOutlined />
                </IconButton>
              </Box>
            </Grid>
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                onClick={generateOTP}
                disabled={loading}
                startIcon={<Phone />}
              >
                Generate OTP
              </Button>
            </Grid>

            {txnId && (
              <>
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Enter OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit OTP"
                    inputProps={{ maxLength: 6 }}
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={authenticateWithOTP}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
                  >
                    Verify OTP
                  </Button>
                </Grid>
              </>
            )}
          </Grid>
        </TabPanel>

        {/* Demographic Authentication Tab */}
        <TabPanel value={tabValue} index={1}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Name (as per Aadhaar)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Date of Birth"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  label="Gender"
                >
                  <MenuItem value="M">Male</MenuItem>
                  <MenuItem value="F">Female</MenuItem>
                  <MenuItem value="T">Transgender</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                onClick={authenticateWithDemographic}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={20} /> : <PersonOutline />}
              >
                Authenticate with Demographics
              </Button>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Biometric Authentication Tab */}
        <TabPanel value={tabValue} index={2}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="info">
                Connect biometric devices to capture fingerprint, iris, or face data
              </Alert>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Fingerprint sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="subtitle1">Fingerprint</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mt: 1 }}
                  onClick={() => {
                    // Simulate fingerprint capture
                    setFingerprintData('mock_fingerprint_data');
                    setSuccess('Fingerprint captured');
                  }}
                >
                  Capture
                </Button>
                {fingerprintData && (
                  <CheckCircle sx={{ color: 'success.main', mt: 1 }} />
                )}
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <Visibility sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="subtitle1">Iris Scan</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mt: 1 }}
                  onClick={() => {
                    // Simulate iris capture
                    setIrisData('mock_iris_data');
                    setSuccess('Iris scan captured');
                  }}
                >
                  Capture
                </Button>
                {irisData && (
                  <CheckCircle sx={{ color: 'success.main', mt: 1 }} />
                )}
              </Paper>
            </Grid>
            
            <Grid item xs={12} md={4}>
              <Paper sx={{ p: 2, textAlign: 'center' }}>
                <CameraAlt sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
                <Typography variant="subtitle1">Face Recognition</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  sx={{ mt: 1 }}
                  onClick={() => {
                    // Simulate face capture
                    setFaceData('mock_face_data');
                    setSuccess('Face captured');
                  }}
                >
                  Capture
                </Button>
                {faceData && (
                  <CheckCircle sx={{ color: 'success.main', mt: 1 }} />
                )}
              </Paper>
            </Grid>
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                onClick={authenticateWithBiometric}
                disabled={loading || (!fingerprintData && !irisData && !faceData)}
                startIcon={loading ? <CircularProgress size={20} /> : <Fingerprint />}
              >
                Authenticate with Biometrics
              </Button>
            </Grid>
          </Grid>
        </TabPanel>

        {/* KYC Verification Tab */}
        <TabPanel value={tabValue} index={3}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              {!authCode ? (
                <Alert severity="warning">
                  Please complete authentication first using any of the authentication methods
                </Alert>
              ) : (
                <Alert severity="success">
                  Authentication successful! Auth Code: {authCode}
                </Alert>
              )}
            </Grid>
            
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    color="primary"
                  />
                }
                label="I consent to share my Aadhaar data for verification in the Prison Management System"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                onClick={performKYC}
                disabled={loading || !authCode || !consent}
                startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
              >
                Perform KYC Verification
              </Button>
            </Grid>

            {profile && (
              <Grid item xs={12}>
                <ProfileDisplay profile={profile} />
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Offline KYC Tab */}
        <TabPanel value={tabValue} index={4}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Alert severity="info">
                Upload the digitally signed XML file downloaded from UIDAI website
              </Alert>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                startIcon={<Upload />}
              >
                Upload KYC XML File
                <input
                  type="file"
                  accept=".xml"
                  hidden
                  onChange={handleFileUpload}
                />
              </Button>
              {xmlFile && (
                <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                  Selected: {xmlFile.name}
                </Typography>
              )}
            </Grid>
            
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Share Code"
                type="password"
                value={shareCode}
                onChange={(e) => setShareCode(e.target.value)}
                helperText="4-digit share code used while downloading"
              />
            </Grid>
            
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                onClick={verifyOfflineKYC}
                disabled={loading || !xmlFile || !shareCode}
                startIcon={loading ? <CircularProgress size={20} /> : <CheckCircle />}
              >
                Verify Offline KYC
              </Button>
            </Grid>

            {profile && (
              <Grid item xs={12}>
                <ProfileDisplay profile={profile} />
              </Grid>
            )}
          </Grid>
        </TabPanel>

        {/* Test Mode Button */}
        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Button
            variant="text"
            color="secondary"
            onClick={mockAuthenticate}
            size="small"
          >
            Test with Mock Data
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

// Profile Display Component
const ProfileDisplay: React.FC<{ profile: AadhaarProfile }> = ({ profile }) => {
  return (
    <Paper elevation={2} sx={{ p: 3, mt: 2 }}>
      <Typography variant="h6" gutterBottom>
        KYC Profile Information
      </Typography>
      <Divider sx={{ mb: 2 }} />
      
      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <Box sx={{ textAlign: 'center' }}>
            {profile.photo ? (
              <Avatar
                src={profile.photo}
                sx={{ width: 120, height: 120, mx: 'auto' }}
              />
            ) : (
              <Avatar sx={{ width: 120, height: 120, mx: 'auto' }}>
                <PersonOutline sx={{ fontSize: 60 }} />
              </Avatar>
            )}
          </Box>
        </Grid>
        
        <Grid item xs={12} md={9}>
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <PersonOutline color="action" />
                <Typography variant="body2" color="textSecondary">Name</Typography>
              </Box>
              <Typography variant="body1" fontWeight="medium">
                {profile.name}
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <CalendarToday color="action" />
                <Typography variant="body2" color="textSecondary">Date of Birth</Typography>
              </Box>
              <Typography variant="body1" fontWeight="medium">
                {profile.dob}
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="textSecondary">Gender</Typography>
              <Typography variant="body1">
                {profile.gender === 'M' ? 'Male' : profile.gender === 'F' ? 'Female' : 'Transgender'}
              </Typography>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Typography variant="body2" color="textSecondary">Aadhaar (Masked)</Typography>
              <Typography variant="body1">
                {profile.uid.substring(0, 4)}XXXXXXXX
              </Typography>
            </Grid>
            
            {profile.phone && (
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Phone color="action" />
                  <Typography variant="body2" color="textSecondary">Phone</Typography>
                </Box>
                <Typography variant="body1">{profile.phone}</Typography>
              </Grid>
            )}
            
            {profile.email && (
              <Grid item xs={12} md={6}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Email color="action" />
                  <Typography variant="body2" color="textSecondary">Email</Typography>
                </Box>
                <Typography variant="body1">{profile.email}</Typography>
              </Grid>
            )}
          </Grid>
        </Grid>
        
        <Grid item xs={12}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <HomeOutlined color="action" />
            <Typography variant="body2" color="textSecondary">Address</Typography>
          </Box>
          <Typography variant="body1">
            {[
              profile.address.co,
              profile.address.house,
              profile.address.street,
              profile.address.landmark,
              profile.address.locality,
              profile.address.vtc,
              profile.address.subdist,
              profile.address.district,
              profile.address.state,
              profile.address.pincode,
              profile.address.country,
            ]
              .filter(Boolean)
              .join(', ')}
          </Typography>
        </Grid>
      </Grid>
    </Paper>
  );
};

export default AadhaarVerification;
