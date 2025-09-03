// User and Authentication Models
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  WARDEN = 'WARDEN',
  OFFICER = 'OFFICER',
  GUARD = 'GUARD',
  MEDICAL = 'MEDICAL',
  COUNSELOR = 'COUNSELOR',
  VISITOR = 'VISITOR',
  READONLY = 'READONLY'
}

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash?: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  department?: string;
  badgeNumber?: string;
  isActive: boolean;
  lastLogin?: Date;
  failedLoginAttempts: number;
  accountLockedUntil?: Date;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  sessionId?: string;
  user: Partial<User>;
}

export interface LoginCredentials {
  username: string;
  password: string;
  totpCode?: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  phone?: string;
  department?: string;
}

// Prisoner Models
export enum PrisonerStatus {
  ACTIVE = 'ACTIVE',
  RELEASED = 'RELEASED',
  TRANSFERRED = 'TRANSFERRED',
  DECEASED = 'DECEASED',
  ESCAPED = 'ESCAPED'
}

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER'
}

export enum RiskLevel {
  CRITICAL = 'CRITICAL',
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
  MINIMAL = 'MINIMAL'
}

export interface Prisoner {
  id: string;
  prisonerNumber: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: Date;
  gender: Gender;
  aadhaarNumber?: string;
  aadhaarVerified: boolean;
  photoUrl?: string;
  fingerprintData?: Buffer;
  irisData?: Buffer;
  
  // Contact Information
  permanentAddress?: string;
  permanentCity?: string;
  permanentState?: string;
  permanentPincode?: string;
  phone?: string;
  emergencyContact?: string;
  emergencyPhone?: string;
  
  // Prison Information
  prisonId?: string;
  cellId?: string;
  admissionDate: Date;
  expectedReleaseDate?: Date;
  actualReleaseDate?: Date;
  status: PrisonerStatus;
  
  // Legal Information
  caseNumber?: string;
  courtName?: string;
  crimeDescription?: string;
  sentenceDurationMonths?: number;
  bailAmount?: number;
  lawyerName?: string;
  lawyerContact?: string;
  
  // Risk Assessment
  riskLevel: RiskLevel;
  gangAffiliation?: string;
  violentHistory: boolean;
  escapeRisk: boolean;
  suicideRisk: boolean;
  
  // Medical Information
  bloodGroup?: string;
  medicalConditions?: string[];
  medications?: string[];
  allergies?: string[];
  lastMedicalCheckup?: Date;
  
  // Behavioral Information
  educationLevel?: string;
  occupation?: string;
  skills?: string[];
  behaviorNotes?: string;
  rehabilitationPrograms?: string[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

// Incident Models
export enum IncidentType {
  VIOLENCE = 'VIOLENCE',
  ESCAPE_ATTEMPT = 'ESCAPE_ATTEMPT',
  CONTRABAND = 'CONTRABAND',
  MEDICAL = 'MEDICAL',
  SELF_HARM = 'SELF_HARM',
  GANG_ACTIVITY = 'GANG_ACTIVITY',
  RIOT = 'RIOT',
  OTHER = 'OTHER'
}

export interface Incident {
  id: string;
  incidentNumber: string;
  prisonId?: string;
  incidentType: IncidentType;
  incidentDate: Date;
  location?: string;
  description: string;
  severity: RiskLevel;
  
  // Involved parties
  reportedBy?: string;
  primaryPrisonerId?: string;
  involvedPrisoners?: string[];
  involvedStaff?: string[];
  witnesses?: string[];
  
  // Response and resolution
  responseTimeMinutes?: number;
  actionsTaken?: string;
  injuriesReported: boolean;
  medicalAttentionRequired: boolean;
  propertyDamage: boolean;
  
  // Investigation
  investigationStatus?: string;
  investigationOfficer?: string;
  investigationNotes?: string;
  evidenceCollected?: string[];
  
  // Outcome
  disciplinaryAction?: string;
  legalActionRequired: boolean;
  caseFiled: boolean;
  resolvedDate?: Date;
  
  // Blockchain
  blockchainHash?: string;
  blockchainVerified: boolean;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
  updatedBy?: string;
}

// AI Prediction Models
export interface AIPrediction {
  id: string;
  prisonerId?: string;
  predictionType: string;
  incidentType?: IncidentType;
  probability: number;
  confidenceScore?: number;
  riskLevel: RiskLevel;
  riskScore?: number;
  
  // Prediction details
  predictionDate: Date;
  validUntil?: Date;
  modelVersion?: string;
  modelName?: string;
  
  // Factors and recommendations
  contributingFactors?: any;
  recommendedActions?: string[];
  alertSent: boolean;
  alertAcknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  
  // Outcome tracking
  incidentOccurred?: boolean;
  actualIncidentId?: string;
  predictionAccuracy?: number;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

// Visitor Models
export enum VisitStatus {
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  NO_SHOW = 'NO_SHOW'
}

export interface Visitor {
  id: string;
  firstName: string;
  lastName: string;
  aadhaarNumber?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  photoUrl?: string;
  fingerprintData?: Buffer;
  
  // Verification
  idVerified: boolean;
  verificationDate?: Date;
  verifiedBy?: string;
  blacklisted: boolean;
  blacklistReason?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface Visit {
  id: string;
  visitNumber: string;
  prisonerId: string;
  visitorId: string;
  
  // Visit details
  scheduledDate: Date;
  scheduledTime: string;
  actualStartTime?: Date;
  actualEndTime?: Date;
  durationMinutes?: number;
  visitType?: string;
  status: VisitStatus;
  
  // Location and security
  visitRoom?: string;
  supervised: boolean;
  supervisingOfficer?: string;
  itemsDeposited?: string[];
  
  // Notes and observations
  visitorNotes?: string;
  officerNotes?: string;
  suspiciousActivity: boolean;
  
  // Approval
  approved: boolean;
  approvedBy?: string;
  approvalDate?: Date;
  rejectionReason?: string;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

// Prison and Cell Models
export interface Prison {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone?: string;
  email?: string;
  wardenId?: string;
  capacity: number;
  currentOccupancy: number;
  securityLevel?: string;
  establishedDate?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CellBlock {
  id: string;
  prisonId: string;
  blockName: string;
  blockCode: string;
  floorNumber?: number;
  capacity: number;
  currentOccupancy: number;
  securityLevel?: string;
  genderRestriction?: Gender;
  isIsolation: boolean;
  isMedical: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Cell {
  id: string;
  blockId: string;
  cellNumber: string;
  capacity: number;
  currentOccupancy: number;
  isSolitary: boolean;
  hasCamera: boolean;
  hasIntercom: boolean;
  maintenanceRequired: boolean;
  lastInspection?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Staff Models
export interface StaffShift {
  id: string;
  staffId: string;
  prisonId: string;
  shiftDate: Date;
  startTime: string;
  endTime: string;
  actualStart?: Date;
  actualEnd?: Date;
  postLocation?: string;
  duties?: string[];
  overtimeHours?: number;
  status?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Audit and Notification Models
export interface AuditLog {
  id: string;
  userId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
  success: boolean;
  errorMessage?: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId?: string;
  title: string;
  message: string;
  type: string;
  priority?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  read: boolean;
  readAt?: Date;
  sentVia?: string[];
  createdAt: Date;
}

// Blockchain Models
export interface BlockchainRecord {
  id: string;
  entityType: string;
  entityId: string;
  transactionHash: string;
  blockNumber?: number;
  blockHash?: string;
  fromAddress?: string;
  toAddress?: string;
  gasUsed?: number;
  status?: string;
  dataHash?: string;
  timestamp: Date;
  verified: boolean;
  verificationDate?: Date;
  createdAt: Date;
}

// API Response Models
export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: any;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

// Request Models
export interface PaginationQuery {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface SearchQuery extends PaginationQuery {
  search?: string;
  filters?: Record<string, any>;
}

// Error Models
export interface ValidationError {
  field: string;
  message: string;
  value?: any;
}

export interface ErrorResponse {
  success: false;
  error: string;
  message: string;
  statusCode: number;
  validationErrors?: ValidationError[];
  stack?: string;
}

// Export type guards
export const isUser = (obj: any): obj is User => {
  return obj && typeof obj.id === 'string' && typeof obj.username === 'string';
};

export const isPrisoner = (obj: any): obj is Prisoner => {
  return obj && typeof obj.id === 'string' && typeof obj.prisonerNumber === 'string';
};

export const isIncident = (obj: any): obj is Incident => {
  return obj && typeof obj.id === 'string' && typeof obj.incidentNumber === 'string';
};
