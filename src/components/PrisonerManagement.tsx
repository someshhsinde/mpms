import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Avatar,
  Tabs,
  Tab,
  Alert,
  Snackbar,
  FormControlLabel,
  Checkbox,
  Switch,
  InputAdornment,
  Tooltip,
  Badge,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  ListItemSecondaryAction,
  LinearProgress,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  RadioGroup,
  Radio,
  Autocomplete,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { TimePicker } from '@mui/x-date-pickers/TimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  Add,
  Edit,
  Delete,
  Search,
  FilterList,
  Print,
  Download,
  Upload,
  Person,
  LocationOn,
  Phone,
  Email,
  Badge as BadgeIcon,
  Fingerprint,
  CameraAlt,
  Warning,
  CheckCircle,
  Info,
  Assignment,
  LocalHospital,
  Gavel,
  Home,
  School,
  Work,
  FamilyRestroom,
  Emergency,
  HealthAndSafety,
  Psychology,
  Security,
  Assessment,
  Timeline,
  Face,
  PhotoCamera,
  CloudUpload,
  Visibility,
  VisibilityOff,
  QrCode2,
  History,
  TransferWithinAStation,
  MedicalServices,
  ReportProblem,
  VerifiedUser,
} from '@mui/icons-material';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div hidden={value !== index} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

interface Prisoner {
  id: string;
  prisonerNumber: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: Date;
  age: number;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  
  // Identification
  aadhaarNumber?: string;
  panNumber?: string;
  voterIdNumber?: string;
  drivingLicenseNumber?: string;
  passportNumber?: string;
  
  // Biometrics
  photoUrl?: string;
  fingerprintData?: string;
  irisData?: string;
  height?: number;
  weight?: number;
  bloodGroup?: string;
  identificationMarks?: string[];
  
  // Contact Information
  permanentAddress?: string;
  permanentCity?: string;
  permanentState?: string;
  permanentPincode?: string;
  currentAddress?: string;
  currentCity?: string;
  currentState?: string;
  currentPincode?: string;
  phone?: string;
  alternatePhone?: string;
  email?: string;
  
  // Family Information
  fatherName?: string;
  motherName?: string;
  spouseName?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  emergencyRelation?: string;
  numberOfDependents?: number;
  
  // Prison Information
  status: 'ACTIVE' | 'RELEASED' | 'TRANSFERRED' | 'DECEASED' | 'ESCAPED' | 'ON_BAIL' | 'ON_PAROLE';
  admissionDate: Date;
  expectedReleaseDate?: Date;
  actualReleaseDate?: Date;
  prisonBlock?: string;
  cellNumber?: string;
  bedNumber?: string;
  securityLevel: 'MINIMUM' | 'MEDIUM' | 'MAXIMUM' | 'SUPER_MAX';
  
  // Legal Information
  caseNumber?: string;
  courtName?: string;
  judgeName?: string;
  prosecutorName?: string;
  crimeDescription?: string;
  crimeCategory?: string;
  ipcSections?: string[];
  arrestDate?: Date;
  arrestLocation?: string;
  arrestingOfficer?: string;
  policeStation?: string;
  firNumber?: string;
  sentenceType?: 'LIFE' | 'DEATH' | 'FIXED_TERM' | 'REMAND';
  sentenceDurationYears?: number;
  sentenceDurationMonths?: number;
  sentenceDurationDays?: number;
  bailAmount?: number;
  bailStatus?: 'GRANTED' | 'DENIED' | 'PENDING' | 'NOT_APPLIED';
  lawyerName?: string;
  lawyerContact?: string;
  lawyerEmail?: string;
  
  // Risk Assessment
  riskLevel: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'MINIMAL';
  gangAffiliation?: string;
  violentHistory: boolean;
  escapeRisk: boolean;
  suicideRisk: boolean;
  drugAddiction: boolean;
  mentalHealthIssues: boolean;
  sexualOffender: boolean;
  terrorismRelated: boolean;
  
  // Medical Information
  medicalConditions?: string[];
  medications?: string[];
  allergies?: string[];
  disabilities?: string[];
  lastMedicalCheckup?: Date;
  nextMedicalCheckup?: Date;
  vaccinations?: string[];
  hospitalizationHistory?: string[];
  psychiatricHistory?: string[];
  
  // Behavioral Information
  educationLevel?: string;
  literacyStatus?: 'LITERATE' | 'SEMI_LITERATE' | 'ILLITERATE';
  languages?: string[];
  occupation?: string;
  skills?: string[];
  workExperience?: string[];
  behaviorNotes?: string;
  disciplinaryActions?: string[];
  rewards?: string[];
  
  // Rehabilitation Programs
  rehabilitationPrograms?: string[];
  vocationalTraining?: string[];
  educationalPrograms?: string[];
  counselingSessions?: number;
  
  // Financial Information
  prisonAccount?: number;
  monthlyEarnings?: number;
  canteenSpending?: number;
  
  // Visitor Information
  approvedVisitors?: string[];
  visitRestrictions?: string[];
  lastVisitDate?: Date;
  totalVisits?: number;
  
  // Additional Information
  religion?: string;
  caste?: string;
  nationality?: string;
  previousConvictions?: number;
  remarks?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

export const PrisonerManagement: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [prisoners, setPrisoners] = useState<Prisoner[]>([]);
  const [selectedPrisoner, setSelectedPrisoner] = useState<Prisoner | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterRisk, setFilterRisk] = useState('ALL');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as any });
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);

  // Form states for new/edit prisoner
  const [formData, setFormData] = useState<Partial<Prisoner>>({
    gender: 'MALE',
    status: 'ACTIVE',
    securityLevel: 'MEDIUM',
    riskLevel: 'MEDIUM',
    violentHistory: false,
    escapeRisk: false,
    suicideRisk: false,
    drugAddiction: false,
    mentalHealthIssues: false,
    sexualOffender: false,
    terrorismRelated: false,
  });

  // Mock data generation
  useEffect(() => {
    generateMockPrisoners();
  }, []);

  const generateMockPrisoners = () => {
    const mockData: Prisoner[] = [];
    const firstNames = ['Rajesh', 'Amit', 'Suresh', 'Vikram', 'Deepak', 'Arun', 'Mahesh', 'Ganesh'];
    const lastNames = ['Kumar', 'Singh', 'Sharma', 'Patel', 'Reddy', 'Rao', 'Gupta', 'Verma'];
    const crimes = ['Theft', 'Assault', 'Fraud', 'Drug Possession', 'Robbery', 'Burglary'];
    
    for (let i = 1; i <= 20; i++) {
      mockData.push({
        id: `P${1000 + i}`,
        prisonerNumber: `MH-2024-${1000 + i}`,
        firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
        lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
        dateOfBirth: new Date(1970 + Math.floor(Math.random() * 40), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)),
        age: 25 + Math.floor(Math.random() * 40),
        gender: ['MALE', 'FEMALE'][Math.floor(Math.random() * 2)] as any,
        aadhaarNumber: `${Math.floor(Math.random() * 900000000000) + 100000000000}`,
        phone: `+91${Math.floor(Math.random() * 9000000000) + 1000000000}`,
        status: ['ACTIVE', 'ACTIVE', 'ACTIVE', 'RELEASED', 'ON_BAIL'][Math.floor(Math.random() * 5)] as any,
        admissionDate: new Date(2020 + Math.floor(Math.random() * 4), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)),
        expectedReleaseDate: new Date(2025 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)),
        cellNumber: `${['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)]}-${Math.floor(Math.random() * 100) + 1}`,
        securityLevel: ['MINIMUM', 'MEDIUM', 'MAXIMUM'][Math.floor(Math.random() * 3)] as any,
        crimeDescription: crimes[Math.floor(Math.random() * crimes.length)],
        riskLevel: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL'][Math.floor(Math.random() * 5)] as any,
        violentHistory: Math.random() > 0.7,
        escapeRisk: Math.random() > 0.8,
        suicideRisk: Math.random() > 0.9,
        drugAddiction: Math.random() > 0.6,
        mentalHealthIssues: Math.random() > 0.7,
        sexualOffender: false,
        terrorismRelated: false,
        bloodGroup: ['A+', 'B+', 'O+', 'AB+', 'A-', 'B-', 'O-', 'AB-'][Math.floor(Math.random() * 8)],
        educationLevel: ['Primary', 'Secondary', 'Higher Secondary', 'Graduate', 'Illiterate'][Math.floor(Math.random() * 5)],
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    setPrisoners(mockData);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleAddPrisoner = () => {
    setSelectedPrisoner(null);
    setFormData({
      gender: 'MALE',
      status: 'ACTIVE',
      securityLevel: 'MEDIUM',
      riskLevel: 'MEDIUM',
      violentHistory: false,
      escapeRisk: false,
      suicideRisk: false,
      drugAddiction: false,
      mentalHealthIssues: false,
      sexualOffender: false,
      terrorismRelated: false,
    });
    setEditMode(true);
    setOpenDialog(true);
    setActiveStep(0);
  };

  const handleEditPrisoner = (prisoner: Prisoner) => {
    setSelectedPrisoner(prisoner);
    setFormData(prisoner);
    setEditMode(true);
    setOpenDialog(true);
    setActiveStep(0);
  };

  const handleViewPrisoner = (prisoner: Prisoner) => {
    setSelectedPrisoner(prisoner);
    setEditMode(false);
    setOpenDialog(true);
  };

  const handleDeletePrisoner = (id: string) => {
    setPrisoners(prisoners.filter(p => p.id !== id));
    setSnackbar({ open: true, message: 'Prisoner record deleted successfully', severity: 'success' });
  };

  const handleSavePrisoner = () => {
    if (selectedPrisoner) {
      // Update existing prisoner
      setPrisoners(prisoners.map(p => p.id === selectedPrisoner.id ? { ...p, ...formData } : p));
      setSnackbar({ open: true, message: 'Prisoner record updated successfully', severity: 'success' });
    } else {
      // Add new prisoner
      const newPrisoner: Prisoner = {
        ...formData as Prisoner,
        id: `P${Date.now()}`,
        prisonerNumber: `MH-2024-${Date.now()}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      setPrisoners([...prisoners, newPrisoner]);
      setSnackbar({ open: true, message: 'New prisoner added successfully', severity: 'success' });
    }
    setOpenDialog(false);
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const filteredPrisoners = prisoners.filter(prisoner => {
    const matchesSearch = 
      prisoner.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prisoner.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prisoner.prisonerNumber.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'ALL' || prisoner.status === filterStatus;
    const matchesRisk = filterRisk === 'ALL' || prisoner.riskLevel === filterRisk;
    
    return matchesSearch && matchesStatus && matchesRisk;
  });

  const getRiskColor = (risk: string) => {
    const colors: any = {
      CRITICAL: 'error',
      HIGH: 'error',
      MEDIUM: 'warning',
      LOW: 'info',
      MINIMAL: 'success'
    };
    return colors[risk] || 'default';
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      ACTIVE: 'success',
      RELEASED: 'default',
      TRANSFERRED: 'info',
      DECEASED: 'error',
      ESCAPED: 'error',
      ON_BAIL: 'warning',
      ON_PAROLE: 'warning'
    };
    return colors[status] || 'default';
  };

  const steps = [
    'Personal Information',
    'Identification & Contact',
    'Legal Information',
    'Medical & Risk Assessment',
    'Prison Details',
    'Family & Emergency',
  ];

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0: // Personal Information
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="First Name"
                value={formData.firstName || ''}
                onChange={(e) => handleFormChange('firstName', e.target.value)}
                required
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Middle Name"
                value={formData.middleName || ''}
                onChange={(e) => handleFormChange('middleName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Last Name"
                value={formData.lastName || ''}
                onChange={(e) => handleFormChange('lastName', e.target.value)}
                required
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Date of Birth"
                  value={formData.dateOfBirth || null}
                  onChange={(value) => handleFormChange('dateOfBirth', value)}
                  disabled={!editMode}
                  slotProps={{ textField: { fullWidth: true, required: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Gender</InputLabel>
                <Select
                  value={formData.gender || 'MALE'}
                  onChange={(e) => handleFormChange('gender', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="MALE">Male</MenuItem>
                  <MenuItem value="FEMALE">Female</MenuItem>
                  <MenuItem value="OTHER">Other</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Blood Group</InputLabel>
                <Select
                  value={formData.bloodGroup || ''}
                  onChange={(e) => handleFormChange('bloodGroup', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="A+">A+</MenuItem>
                  <MenuItem value="A-">A-</MenuItem>
                  <MenuItem value="B+">B+</MenuItem>
                  <MenuItem value="B-">B-</MenuItem>
                  <MenuItem value="O+">O+</MenuItem>
                  <MenuItem value="O-">O-</MenuItem>
                  <MenuItem value="AB+">AB+</MenuItem>
                  <MenuItem value="AB-">AB-</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Height (cm)"
                type="number"
                value={formData.height || ''}
                onChange={(e) => handleFormChange('height', e.target.value)}
                disabled={!editMode}
                InputProps={{
                  endAdornment: <InputAdornment position="end">cm</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Weight (kg)"
                type="number"
                value={formData.weight || ''}
                onChange={(e) => handleFormChange('weight', e.target.value)}
                disabled={!editMode}
                InputProps={{
                  endAdornment: <InputAdornment position="end">kg</InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Religion"
                value={formData.religion || ''}
                onChange={(e) => handleFormChange('religion', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                fullWidth
                label="Nationality"
                value={formData.nationality || 'Indian'}
                onChange={(e) => handleFormChange('nationality', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Identification Marks"
                multiline
                rows={2}
                value={formData.identificationMarks?.join(', ') || ''}
                onChange={(e) => handleFormChange('identificationMarks', e.target.value.split(', '))}
                disabled={!editMode}
                helperText="Separate multiple marks with commas"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                startIcon={<PhotoCamera />}
                disabled={!editMode}
              >
                Upload Photo
                <input type="file" hidden accept="image/*" />
              </Button>
            </Grid>
            <Grid item xs={12} md={6}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
                startIcon={<Fingerprint />}
                disabled={!editMode}
              >
                Capture Fingerprint
              </Button>
            </Grid>
          </Grid>
        );

      case 1: // Identification & Contact
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Aadhaar Number"
                value={formData.aadhaarNumber || ''}
                onChange={(e) => handleFormChange('aadhaarNumber', e.target.value)}
                disabled={!editMode}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><BadgeIcon /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="PAN Number"
                value={formData.panNumber || ''}
                onChange={(e) => handleFormChange('panNumber', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Voter ID Number"
                value={formData.voterIdNumber || ''}
                onChange={(e) => handleFormChange('voterIdNumber', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Driving License Number"
                value={formData.drivingLicenseNumber || ''}
                onChange={(e) => handleFormChange('drivingLicenseNumber', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider>Permanent Address</Divider>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Address"
                multiline
                rows={2}
                value={formData.permanentAddress || ''}
                onChange={(e) => handleFormChange('permanentAddress', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="City"
                value={formData.permanentCity || ''}
                onChange={(e) => handleFormChange('permanentCity', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="State"
                value={formData.permanentState || 'Maharashtra'}
                onChange={(e) => handleFormChange('permanentState', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Pincode"
                value={formData.permanentPincode || ''}
                onChange={(e) => handleFormChange('permanentPincode', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.currentAddress === formData.permanentAddress}
                    onChange={(e) => {
                      if (e.target.checked) {
                        handleFormChange('currentAddress', formData.permanentAddress);
                        handleFormChange('currentCity', formData.permanentCity);
                        handleFormChange('currentState', formData.permanentState);
                        handleFormChange('currentPincode', formData.permanentPincode);
                      }
                    }}
                    disabled={!editMode}
                  />
                }
                label="Current address same as permanent address"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Phone Number"
                value={formData.phone || ''}
                onChange={(e) => handleFormChange('phone', e.target.value)}
                disabled={!editMode}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Phone /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={formData.email || ''}
                onChange={(e) => handleFormChange('email', e.target.value)}
                disabled={!editMode}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Email /></InputAdornment>,
                }}
              />
            </Grid>
          </Grid>
        );

      case 2: // Legal Information
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Case Number"
                value={formData.caseNumber || ''}
                onChange={(e) => handleFormChange('caseNumber', e.target.value)}
                disabled={!editMode}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="FIR Number"
                value={formData.firNumber || ''}
                onChange={(e) => handleFormChange('firNumber', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Court Name"
                value={formData.courtName || ''}
                onChange={(e) => handleFormChange('courtName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Judge Name"
                value={formData.judgeName || ''}
                onChange={(e) => handleFormChange('judgeName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Crime Description"
                multiline
                rows={3}
                value={formData.crimeDescription || ''}
                onChange={(e) => handleFormChange('crimeDescription', e.target.value)}
                disabled={!editMode}
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="IPC Sections"
                value={formData.ipcSections?.join(', ') || ''}
                onChange={(e) => handleFormChange('ipcSections', e.target.value.split(', '))}
                disabled={!editMode}
                helperText="Separate multiple sections with commas"
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Arrest Date"
                  value={formData.arrestDate || null}
                  onChange={(value) => handleFormChange('arrestDate', value)}
                  disabled={!editMode}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Police Station"
                value={formData.policeStation || ''}
                onChange={(e) => handleFormChange('policeStation', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Arresting Officer"
                value={formData.arrestingOfficer || ''}
                onChange={(e) => handleFormChange('arrestingOfficer', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Sentence Type</InputLabel>
                <Select
                  value={formData.sentenceType || ''}
                  onChange={(e) => handleFormChange('sentenceType', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="LIFE">Life Imprisonment</MenuItem>
                  <MenuItem value="DEATH">Death Sentence</MenuItem>
                  <MenuItem value="FIXED_TERM">Fixed Term</MenuItem>
                  <MenuItem value="REMAND">Remand</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Sentence Duration (Years)"
                type="number"
                value={formData.sentenceDurationYears || ''}
                onChange={(e) => handleFormChange('sentenceDurationYears', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Bail Status</InputLabel>
                <Select
                  value={formData.bailStatus || 'NOT_APPLIED'}
                  onChange={(e) => handleFormChange('bailStatus', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="GRANTED">Granted</MenuItem>
                  <MenuItem value="DENIED">Denied</MenuItem>
                  <MenuItem value="PENDING">Pending</MenuItem>
                  <MenuItem value="NOT_APPLIED">Not Applied</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Divider>Legal Representation</Divider>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Lawyer Name"
                value={formData.lawyerName || ''}
                onChange={(e) => handleFormChange('lawyerName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Lawyer Contact"
                value={formData.lawyerContact || ''}
                onChange={(e) => handleFormChange('lawyerContact', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Lawyer Email"
                type="email"
                value={formData.lawyerEmail || ''}
                onChange={(e) => handleFormChange('lawyerEmail', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
          </Grid>
        );

      case 3: // Medical & Risk Assessment
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Medical Information
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                options={['Diabetes', 'Hypertension', 'Heart Disease', 'Asthma', 'Tuberculosis', 'HIV/AIDS', 'Mental Illness', 'Epilepsy']}
                value={formData.medicalConditions || []}
                onChange={(e, value) => handleFormChange('medicalConditions', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Medical Conditions" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                options={['Paracetamol', 'Insulin', 'Antihypertensives', 'Antibiotics', 'Antidepressants', 'Painkillers']}
                value={formData.medications || []}
                onChange={(e, value) => handleFormChange('medications', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Current Medications" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                options={['Penicillin', 'Sulfa drugs', 'Aspirin', 'Iodine', 'Latex', 'Pollen', 'Dust', 'Food allergies']}
                value={formData.allergies || []}
                onChange={(e, value) => handleFormChange('allergies', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Allergies" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                options={['Physical disability', 'Visual impairment', 'Hearing impairment', 'Speech impairment', 'Mental disability']}
                value={formData.disabilities || []}
                onChange={(e, value) => handleFormChange('disabilities', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Disabilities" />}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider>Risk Assessment</Divider>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Risk Level</InputLabel>
                <Select
                  value={formData.riskLevel || 'MEDIUM'}
                  onChange={(e) => handleFormChange('riskLevel', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="LOW">Low</MenuItem>
                  <MenuItem value="MINIMAL">Minimal</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                label="Gang Affiliation"
                value={formData.gangAffiliation || ''}
                onChange={(e) => handleFormChange('gangAffiliation', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" gutterBottom>
                Risk Factors
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.violentHistory || false}
                    onChange={(e) => handleFormChange('violentHistory', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Violent History"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.escapeRisk || false}
                    onChange={(e) => handleFormChange('escapeRisk', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Escape Risk"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.suicideRisk || false}
                    onChange={(e) => handleFormChange('suicideRisk', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Suicide Risk"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.drugAddiction || false}
                    onChange={(e) => handleFormChange('drugAddiction', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Drug Addiction"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.mentalHealthIssues || false}
                    onChange={(e) => handleFormChange('mentalHealthIssues', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Mental Health Issues"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.sexualOffender || false}
                    onChange={(e) => handleFormChange('sexualOffender', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Sexual Offender"
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControlLabel
                control={
                  <Switch
                    checked={formData.terrorismRelated || false}
                    onChange={(e) => handleFormChange('terrorismRelated', e.target.checked)}
                    disabled={!editMode}
                  />
                }
                label="Terrorism Related"
              />
            </Grid>
          </Grid>
        );

      case 4: // Prison Details
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth required>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status || 'ACTIVE'}
                  onChange={(e) => handleFormChange('status', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="RELEASED">Released</MenuItem>
                  <MenuItem value="TRANSFERRED">Transferred</MenuItem>
                  <MenuItem value="DECEASED">Deceased</MenuItem>
                  <MenuItem value="ESCAPED">Escaped</MenuItem>
                  <MenuItem value="ON_BAIL">On Bail</MenuItem>
                  <MenuItem value="ON_PAROLE">On Parole</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Admission Date"
                  value={formData.admissionDate || null}
                  onChange={(value) => handleFormChange('admissionDate', value)}
                  disabled={!editMode}
                  slotProps={{ textField: { fullWidth: true, required: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={4}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Expected Release Date"
                  value={formData.expectedReleaseDate || null}
                  onChange={(value) => handleFormChange('expectedReleaseDate', value)}
                  disabled={!editMode}
                  slotProps={{ textField: { fullWidth: true } }}
                />
              </LocalizationProvider>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Prison Block</InputLabel>
                <Select
                  value={formData.prisonBlock || ''}
                  onChange={(e) => handleFormChange('prisonBlock', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="A">Block A</MenuItem>
                  <MenuItem value="B">Block B</MenuItem>
                  <MenuItem value="C">Block C</MenuItem>
                  <MenuItem value="D">Block D</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Cell Number"
                value={formData.cellNumber || ''}
                onChange={(e) => handleFormChange('cellNumber', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Bed Number"
                value={formData.bedNumber || ''}
                onChange={(e) => handleFormChange('bedNumber', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth required>
                <InputLabel>Security Level</InputLabel>
                <Select
                  value={formData.securityLevel || 'MEDIUM'}
                  onChange={(e) => handleFormChange('securityLevel', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="MINIMUM">Minimum</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="MAXIMUM">Maximum</MenuItem>
                  <MenuItem value="SUPER_MAX">Super Max</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Previous Convictions"
                type="number"
                value={formData.previousConvictions || 0}
                onChange={(e) => handleFormChange('previousConvictions', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider>Education & Work</Divider>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Education Level</InputLabel>
                <Select
                  value={formData.educationLevel || ''}
                  onChange={(e) => handleFormChange('educationLevel', e.target.value)}
                  disabled={!editMode}
                >
                  <MenuItem value="Illiterate">Illiterate</MenuItem>
                  <MenuItem value="Primary">Primary</MenuItem>
                  <MenuItem value="Secondary">Secondary</MenuItem>
                  <MenuItem value="Higher Secondary">Higher Secondary</MenuItem>
                  <MenuItem value="Graduate">Graduate</MenuItem>
                  <MenuItem value="Post Graduate">Post Graduate</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Occupation (Before Arrest)"
                value={formData.occupation || ''}
                onChange={(e) => handleFormChange('occupation', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <Autocomplete
                multiple
                options={['Carpentry', 'Plumbing', 'Electrical', 'Cooking', 'Tailoring', 'Computer', 'Agriculture', 'Mechanics']}
                value={formData.skills || []}
                onChange={(e, value) => handleFormChange('skills', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Skills" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                options={['Vocational Training', 'Literacy Program', 'Skill Development', 'Yoga', 'Meditation', 'Art Therapy']}
                value={formData.rehabilitationPrograms || []}
                onChange={(e, value) => handleFormChange('rehabilitationPrograms', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Rehabilitation Programs" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Counseling Sessions Attended"
                type="number"
                value={formData.counselingSessions || 0}
                onChange={(e) => handleFormChange('counselingSessions', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
          </Grid>
        );

      case 5: // Family & Emergency
        return (
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <Typography variant="h6" gutterBottom>
                Family Information
              </Typography>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Father's Name"
                value={formData.fatherName || ''}
                onChange={(e) => handleFormChange('fatherName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Mother's Name"
                value={formData.motherName || ''}
                onChange={(e) => handleFormChange('motherName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Spouse Name"
                value={formData.spouseName || ''}
                onChange={(e) => handleFormChange('spouseName', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Number of Dependents"
                type="number"
                value={formData.numberOfDependents || 0}
                onChange={(e) => handleFormChange('numberOfDependents', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider>Emergency Contact</Divider>
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Emergency Contact Name"
                value={formData.emergencyContact || ''}
                onChange={(e) => handleFormChange('emergencyContact', e.target.value)}
                disabled={!editMode}
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Emergency Phone"
                value={formData.emergencyPhone || ''}
                onChange={(e) => handleFormChange('emergencyPhone', e.target.value)}
                disabled={!editMode}
                required
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Relationship"
                value={formData.emergencyRelation || ''}
                onChange={(e) => handleFormChange('emergencyRelation', e.target.value)}
                disabled={!editMode}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <Divider>Visitor Information</Divider>
            </Grid>
            <Grid item xs={12} md={6}>
              <Autocomplete
                multiple
                freeSolo
                options={[]}
                value={formData.approvedVisitors || []}
                onChange={(e, value) => handleFormChange('approvedVisitors', value)}
                disabled={!editMode}
                renderInput={(params) => <TextField {...params} label="Approved Visitors" helperText="Press Enter to add" />}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                label="Visit Restrictions"
                multiline
                rows={2}
                value={formData.visitRestrictions?.join(', ') || ''}
                onChange={(e) => handleFormChange('visitRestrictions', e.target.value.split(', '))}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <Divider>Additional Notes</Divider>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Behavior Notes"
                multiline
                rows={3}
                value={formData.behaviorNotes || ''}
                onChange={(e) => handleFormChange('behaviorNotes', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Remarks"
                multiline
                rows={3}
                value={formData.remarks || ''}
                onChange={(e) => handleFormChange('remarks', e.target.value)}
                disabled={!editMode}
              />
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" component="h1">
          Prisoner Management System
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddPrisoner}
          >
            Add New Prisoner
          </Button>
          <Button
            variant="outlined"
            startIcon={<Upload />}
          >
            Import
          </Button>
          <Button
            variant="outlined"
            startIcon={<Download />}
          >
            Export
          </Button>
          <Button
            variant="outlined"
            startIcon={<Print />}
          >
            Print
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Total Prisoners
                  </Typography>
                  <Typography variant="h4">
                    {prisoners.length}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <Person />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Active
                  </Typography>
                  <Typography variant="h4">
                    {prisoners.filter(p => p.status === 'ACTIVE').length}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <CheckCircle />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    High Risk
                  </Typography>
                  <Typography variant="h4">
                    {prisoners.filter(p => p.riskLevel === 'HIGH' || p.riskLevel === 'CRITICAL').length}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'error.main' }}>
                  <Warning />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom>
                    Released
                  </Typography>
                  <Typography variant="h4">
                    {prisoners.filter(p => p.status === 'RELEASED').length}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'info.main' }}>
                  <CheckCircle />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                variant="outlined"
                placeholder="Search by name or prisoner number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start"><Search /></InputAdornment>,
                }}
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Status Filter</InputLabel>
                <Select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  startAdornment={<InputAdornment position="start"><FilterList /></InputAdornment>}
                >
                  <MenuItem value="ALL">All Status</MenuItem>
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="RELEASED">Released</MenuItem>
                  <MenuItem value="TRANSFERRED">Transferred</MenuItem>
                  <MenuItem value="ON_BAIL">On Bail</MenuItem>
                  <MenuItem value="ON_PAROLE">On Parole</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Risk Level</InputLabel>
                <Select
                  value={filterRisk}
                  onChange={(e) => setFilterRisk(e.target.value)}
                >
                  <MenuItem value="ALL">All Levels</MenuItem>
                  <MenuItem value="CRITICAL">Critical</MenuItem>
                  <MenuItem value="HIGH">High</MenuItem>
                  <MenuItem value="MEDIUM">Medium</MenuItem>
                  <MenuItem value="LOW">Low</MenuItem>
                  <MenuItem value="MINIMAL">Minimal</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setSearchTerm('');
                  setFilterStatus('ALL');
                  setFilterRisk('ALL');
                }}
              >
                Clear Filters
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={handleTabChange}>
          <Tab label="All Prisoners" />
          <Tab label="Recent Admissions" />
          <Tab label="Upcoming Releases" />
          <Tab label="High Risk" />
          <Tab label="Medical Attention" />
          <Tab label="Visitors Today" />
        </Tabs>

        <TabPanel value={tabValue} index={0}>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Photo</TableCell>
                  <TableCell>Prisoner Number</TableCell>
                  <TableCell>Name</TableCell>
                  <TableCell>Age</TableCell>
                  <TableCell>Cell</TableCell>
                  <TableCell>Crime</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Risk Level</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredPrisoners.map((prisoner) => (
                  <TableRow key={prisoner.id} hover>
                    <TableCell>
                      <Avatar src={prisoner.photoUrl}>
                        {prisoner.firstName[0]}{prisoner.lastName[0]}
                      </Avatar>
                    </TableCell>
                    <TableCell>{prisoner.prisonerNumber}</TableCell>
                    <TableCell>{`${prisoner.firstName} ${prisoner.lastName}`}</TableCell>
                    <TableCell>{prisoner.age}</TableCell>
                    <TableCell>{prisoner.cellNumber}</TableCell>
                    <TableCell>{prisoner.crimeDescription}</TableCell>
                    <TableCell>
                      <Chip 
                        label={prisoner.status} 
                        color={getStatusColor(prisoner.status)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={prisoner.riskLevel} 
                        color={getRiskColor(prisoner.riskLevel)}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="View">
                        <IconButton onClick={() => handleViewPrisoner(prisoner)} size="small">
                          <Visibility />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Edit">
                        <IconButton onClick={() => handleEditPrisoner(prisoner)} size="small">
                          <Edit />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete">
                        <IconButton onClick={() => handleDeletePrisoner(prisoner.id)} size="small" color="error">
                          <Delete />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          <Typography>Recent Admissions Content</Typography>
        </TabPanel>

        <TabPanel value={tabValue} index={2}>
          <Typography>Upcoming Releases Content</Typography>
        </TabPanel>

        <TabPanel value={tabValue} index={3}>
          <Typography>High Risk Prisoners Content</Typography>
        </TabPanel>

        <TabPanel value={tabValue} index={4}>
          <Typography>Medical Attention Required Content</Typography>
        </TabPanel>

        <TabPanel value={tabValue} index={5}>
          <Typography>Today's Visitors Content</Typography>
        </TabPanel>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editMode ? (selectedPrisoner ? 'Edit Prisoner' : 'Add New Prisoner') : 'View Prisoner'}
        </DialogTitle>
        <DialogContent>
          {editMode ? (
            <Box sx={{ mt: 2 }}>
              <Stepper activeStep={activeStep} orientation="vertical">
                {steps.map((label, index) => (
                  <Step key={label}>
                    <StepLabel>{label}</StepLabel>
                    <StepContent>
                      {renderStepContent(index)}
                      <Box sx={{ mt: 2 }}>
                        <Button
                          variant="contained"
                          onClick={() => setActiveStep(activeStep + 1)}
                          disabled={activeStep === steps.length - 1}
                        >
                          Next
                        </Button>
                        <Button
                          disabled={activeStep === 0}
                          onClick={() => setActiveStep(activeStep - 1)}
                          sx={{ ml: 1 }}
                        >
                          Back
                        </Button>
                      </Box>
                    </StepContent>
                  </Step>
                ))}
              </Stepper>
            </Box>
          ) : (
            <Box>
              {/* View mode - display prisoner details */}
              <Typography variant="h6">Prisoner Details</Typography>
              {/* Add view mode content here */}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          {editMode && (
            <Button onClick={handleSavePrisoner} variant="contained">
              {selectedPrisoner ? 'Update' : 'Save'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PrisonerManagement;
