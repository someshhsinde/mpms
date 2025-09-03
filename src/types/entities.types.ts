// Inmate Management Types
export enum InmateStatus {
  ACTIVE = 'active',
  TRANSFERRED = 'transferred',
  RELEASED = 'released',
  IN_MEDICAL = 'in_medical',
  IN_SOLITARY = 'in_solitary',
  IN_COURT = 'in_court',
  DECEASED = 'deceased'
}

export enum SecurityLevel {
  MINIMUM = 'minimum',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  MAXIMUM = 'maximum',
  SUPER_MAX = 'super_max'
}

export interface Inmate {
  id: string;
  inmateNumber: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  race?: string;
  height?: number; // in cm
  weight?: number; // in kg
  eyeColor?: string;
  hairColor?: string;
  identifyingMarks?: string[];
  photo?: string;
  fingerprints?: string;
  status: InmateStatus;
  securityLevel: SecurityLevel;
  cellId?: string;
  blockId?: string;
  admissionDate: Date;
  releaseDate?: Date;
  sentence?: string;
  charges: Charge[];
  medicalConditions?: MedicalCondition[];
  emergencyContacts: EmergencyContact[];
  visitors: string[]; // Visitor IDs
  incidents: string[]; // Incident IDs
  movements: Movement[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Charge {
  id: string;
  code: string;
  description: string;
  severity: 'misdemeanor' | 'felony' | 'infraction';
  sentenceLength?: string;
  convictionDate?: Date;
}

export interface MedicalCondition {
  id: string;
  condition: string;
  severity: 'mild' | 'moderate' | 'severe' | 'critical';
  medications?: string[];
  restrictions?: string[];
  lastCheckup?: Date;
  nextCheckup?: Date;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phoneNumber: string;
  alternatePhone?: string;
  email?: string;
  address?: string;
}

export interface Movement {
  id: string;
  inmateId: string;
  fromLocation: string;
  toLocation: string;
  reason: string;
  escortOfficers: string[];
  departureTime: Date;
  arrivalTime?: Date;
  notes?: string;
}

// Cell Management Types
export enum CellType {
  SINGLE = 'single',
  DOUBLE = 'double',
  DORMITORY = 'dormitory',
  MEDICAL = 'medical',
  SOLITARY = 'solitary',
  HOLDING = 'holding'
}

export enum CellStatus {
  AVAILABLE = 'available',
  OCCUPIED = 'occupied',
  MAINTENANCE = 'maintenance',
  QUARANTINE = 'quarantine',
  RESERVED = 'reserved'
}

export interface Cell {
  id: string;
  cellNumber: string;
  block: string;
  floor: number;
  type: CellType;
  capacity: number;
  currentOccupancy: number;
  status: CellStatus;
  inmates: string[]; // Inmate IDs
  facilities: string[];
  lastInspection?: Date;
  nextInspection?: Date;
  maintenanceHistory: MaintenanceRecord[];
  securityFeatures: string[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MaintenanceRecord {
  id: string;
  date: Date;
  type: 'routine' | 'repair' | 'emergency' | 'upgrade';
  description: string;
  performedBy: string;
  cost?: number;
  duration?: number; // in hours
}

// Incident Management Types
export enum IncidentType {
  FIGHT = 'fight',
  CONTRABAND = 'contraband',
  ESCAPE_ATTEMPT = 'escape_attempt',
  MEDICAL_EMERGENCY = 'medical_emergency',
  SUICIDE_ATTEMPT = 'suicide_attempt',
  PROPERTY_DAMAGE = 'property_damage',
  RIOT = 'riot',
  ASSAULT = 'assault',
  THEFT = 'theft',
  DRUG_RELATED = 'drug_related',
  WEAPON = 'weapon',
  OTHER = 'other'
}

export enum IncidentSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export enum IncidentStatus {
  REPORTED = 'reported',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  ESCALATED = 'escalated',
  CLOSED = 'closed'
}

export interface Incident {
  id: string;
  incidentNumber: string;
  type: IncidentType;
  severity: IncidentSeverity;
  status: IncidentStatus;
  location: string;
  reportedBy: string;
  reportedAt: Date;
  involvedInmates: string[];
  involvedStaff: string[];
  witnesses: string[];
  description: string;
  injuries?: Injury[];
  evidence?: Evidence[];
  actions: ActionTaken[];
  resolution?: string;
  reviewedBy?: string;
  reviewedAt?: Date;
  videoFootage?: string[];
  photos?: string[];
  documents?: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Injury {
  id: string;
  personId: string;
  personType: 'inmate' | 'staff' | 'visitor';
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'critical' | 'fatal';
  treatment?: string;
  hospitalTransfer?: boolean;
}

export interface Evidence {
  id: string;
  type: 'physical' | 'digital' | 'testimonial' | 'document';
  description: string;
  collectedBy: string;
  collectedAt: Date;
  storageLocation?: string;
  chainOfCustody: CustodyRecord[];
}

export interface CustodyRecord {
  id: string;
  fromPerson: string;
  toPerson: string;
  transferDate: Date;
  reason: string;
  signature?: string;
}

export interface ActionTaken {
  id: string;
  action: string;
  takenBy: string;
  takenAt: Date;
  result?: string;
}

// Visitor Management Types
export enum VisitorType {
  FAMILY = 'family',
  FRIEND = 'friend',
  LEGAL = 'legal',
  OFFICIAL = 'official',
  RELIGIOUS = 'religious',
  MEDICAL = 'medical',
  VENDOR = 'vendor',
  OTHER = 'other'
}

export enum VisitStatus {
  SCHEDULED = 'scheduled',
  APPROVED = 'approved',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  DENIED = 'denied',
  NO_SHOW = 'no_show'
}

export interface Visitor {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  governmentId: string;
  idType: string;
  phoneNumber: string;
  email?: string;
  address: string;
  relationship?: string;
  type: VisitorType;
  photo?: string;
  fingerprints?: string;
  backgroundCheckStatus?: 'pending' | 'cleared' | 'flagged' | 'denied';
  backgroundCheckDate?: Date;
  restrictedInmates?: string[];
  approvedInmates: string[];
  visitHistory: Visit[];
  blacklisted?: boolean;
  blacklistReason?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Visit {
  id: string;
  visitorId: string;
  inmateId: string;
  visitDate: Date;
  scheduledTime: Date;
  actualStartTime?: Date;
  actualEndTime?: Date;
  type: VisitorType;
  status: VisitStatus;
  purpose?: string;
  location?: string;
  supervisingOfficer?: string;
  itemsBrought?: string[];
  itemsConfiscated?: string[];
  notes?: string;
  videoRecording?: string;
  violations?: string[];
  nextVisitEligible?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Alert Types
export enum AlertType {
  SECURITY = 'security',
  MEDICAL = 'medical',
  MAINTENANCE = 'maintenance',
  ADMINISTRATIVE = 'administrative',
  EMERGENCY = 'emergency',
  SYSTEM = 'system'
}

export enum AlertPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
  EMERGENCY = 'emergency'
}

export interface Alert {
  id: string;
  type: AlertType;
  priority: AlertPriority;
  title: string;
  message: string;
  location?: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
  isActive: boolean;
  isAcknowledged: boolean;
  acknowledgedBy?: string;
  acknowledgedAt?: Date;
  expiresAt?: Date;
  actions?: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
