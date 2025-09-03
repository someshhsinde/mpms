/**
 * Comprehensive Type Definitions
 * Central type definitions for the AI-Enhanced Security Management System
 */

// User & Authentication Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  avatar?: string;
  phone?: string;
  permissions: Permission[];
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
  metadata?: Record<string, any>;
}

export type UserRole = 
  | 'super_admin'
  | 'admin'
  | 'warden'
  | 'officer'
  | 'guard'
  | 'medical_staff'
  | 'counselor'
  | 'visitor'
  | 'viewer';

export type Permission = 
  | 'view_surveillance'
  | 'manage_incidents'
  | 'manage_inmates'
  | 'manage_staff'
  | 'manage_visitors'
  | 'access_tracking'
  | 'manage_system'
  | 'view_reports'
  | 'view_all_reports'
  | 'manage_users'
  | 'emergency_response';

// Inmate Types
export interface Inmate {
  id: string;
  prisonerId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  gender: 'male' | 'female' | 'other';
  photo?: string;
  status: InmateStatus;
  classification: SecurityClassification;
  cellId?: string;
  admissionDate: Date;
  releaseDate?: Date;
  charges: Charge[];
  medicalRecords?: MedicalRecord[];
  visitors?: Visitor[];
  incidents?: Incident[];
  biometrics?: BiometricData;
  riskScore?: number;
  behaviorScore?: number;
  metadata?: Record<string, any>;
}

export type InmateStatus = 
  | 'active'
  | 'released'
  | 'transferred'
  | 'medical'
  | 'solitary'
  | 'deceased';

export type SecurityClassification = 
  | 'minimum'
  | 'medium'
  | 'maximum'
  | 'supermax';

export interface Charge {
  id: string;
  description: string;
  statute: string;
  severity: 'misdemeanor' | 'felony';
  sentenceLength?: string;
  convictionDate?: Date;
}

// Medical Types
export interface MedicalRecord {
  id: string;
  inmateId: string;
  date: Date;
  type: MedicalRecordType;
  diagnosis?: string;
  treatment?: string;
  medications?: Medication[];
  vitals?: VitalSigns;
  notes?: string;
  doctorId: string;
  followUpDate?: Date;
  attachments?: string[];
}

export type MedicalRecordType = 
  | 'checkup'
  | 'emergency'
  | 'surgery'
  | 'mental_health'
  | 'dental'
  | 'vaccination'
  | 'test_result';

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  startDate: Date;
  endDate?: Date;
  prescribedBy: string;
}

export interface VitalSigns {
  bloodPressure?: string;
  heartRate?: number;
  temperature?: number;
  weight?: number;
  height?: number;
  oxygenLevel?: number;
}

// Incident Types
export interface Incident {
  id: string;
  type: IncidentType;
  severity: IncidentSeverity;
  date: Date;
  location: string;
  description: string;
  involvedParties: string[];
  witnesses?: string[];
  reportedBy: string;
  status: IncidentStatus;
  resolution?: string;
  evidence?: Evidence[];
  injuries?: Injury[];
  disciplinaryActions?: DisciplinaryAction[];
  createdAt: Date;
  updatedAt: Date;
}

export type IncidentType = 
  | 'fight'
  | 'contraband'
  | 'escape_attempt'
  | 'self_harm'
  | 'riot'
  | 'medical_emergency'
  | 'death'
  | 'assault'
  | 'property_damage'
  | 'other';

export type IncidentSeverity = 'low' | 'medium' | 'high' | 'critical';

export type IncidentStatus = 
  | 'reported'
  | 'investigating'
  | 'resolved'
  | 'escalated'
  | 'closed';

export interface Evidence {
  id: string;
  type: 'photo' | 'video' | 'document' | 'physical';
  description: string;
  url?: string;
  collectedBy: string;
  collectedAt: Date;
}

export interface Injury {
  personId: string;
  description: string;
  severity: 'minor' | 'moderate' | 'severe' | 'critical';
  treatmentProvided?: string;
}

export interface DisciplinaryAction {
  inmateId: string;
  type: 'warning' | 'privilege_loss' | 'solitary' | 'transfer' | 'prosecution';
  duration?: string;
  startDate: Date;
  endDate?: Date;
  reason: string;
  approvedBy: string;
}

// Visitor Types
export interface Visitor {
  id: string;
  firstName: string;
  lastName: string;
  relationship: string;
  idType: string;
  idNumber: string;
  phone: string;
  email?: string;
  address: string;
  photo?: string;
  status: VisitorStatus;
  blacklisted: boolean;
  visits?: Visit[];
  associatedInmates: string[];
}

export type VisitorStatus = 'approved' | 'pending' | 'rejected' | 'blacklisted';

export interface Visit {
  id: string;
  visitorId: string;
  inmateId: string;
  scheduledDate: Date;
  actualDate?: Date;
  duration?: number;
  type: 'in_person' | 'video' | 'phone';
  status: VisitStatus;
  notes?: string;
  supervisedBy?: string;
}

export type VisitStatus = 
  | 'scheduled'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show';

// Cell & Housing Types
export interface Cell {
  id: string;
  number: string;
  block: string;
  floor: number;
  capacity: number;
  currentOccupancy: number;
  type: CellType;
  status: CellStatus;
  amenities: string[];
  inmates: string[];
  lastInspection?: Date;
  maintenanceRequired: boolean;
}

export type CellType = 
  | 'single'
  | 'double'
  | 'dormitory'
  | 'solitary'
  | 'medical'
  | 'protective';

export type CellStatus = 
  | 'available'
  | 'occupied'
  | 'full'
  | 'maintenance'
  | 'quarantine';

// Staff Types
export interface Staff {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  role: StaffRole;
  department: string;
  shift: ShiftType;
  email: string;
  phone: string;
  emergencyContact?: string;
  certifications?: Certification[];
  trainings?: Training[];
  performance?: PerformanceRecord;
  attendance?: AttendanceRecord[];
  status: StaffStatus;
  hireDate: Date;
  supervisorId?: string;
}

export type StaffRole = 
  | 'warden'
  | 'deputy_warden'
  | 'captain'
  | 'lieutenant'
  | 'sergeant'
  | 'officer'
  | 'medical_staff'
  | 'counselor'
  | 'administrator'
  | 'maintenance'
  | 'kitchen_staff';

export type ShiftType = 'day' | 'evening' | 'night' | 'rotating';

export type StaffStatus = 'active' | 'on_leave' | 'suspended' | 'terminated';

export interface Certification {
  name: string;
  issuer: string;
  dateIssued: Date;
  expiryDate?: Date;
  certificateNumber?: string;
}

export interface Training {
  id: string;
  name: string;
  type: string;
  completionDate: Date;
  score?: number;
  instructor?: string;
  certificateUrl?: string;
}

export interface PerformanceRecord {
  rating: number;
  lastReview: Date;
  strengths?: string[];
  improvements?: string[];
  goals?: string[];
}

export interface AttendanceRecord {
  date: Date;
  status: 'present' | 'absent' | 'late' | 'leave';
  checkIn?: Date;
  checkOut?: Date;
  hoursWorked?: number;
  overtime?: number;
}

// Surveillance Types
export interface Camera {
  id: string;
  name: string;
  location: string;
  type: CameraType;
  status: CameraStatus;
  resolution: string;
  fps: number;
  hasAI: boolean;
  hasNightVision: boolean;
  hasMotionDetection: boolean;
  isRecording: boolean;
  lastMaintenance?: Date;
  streamUrl?: string;
}

export type CameraType = 'dome' | 'bullet' | 'ptz' | 'thermal' | 'body_cam' | 'drone';

export type CameraStatus = 'active' | 'inactive' | 'maintenance' | 'error';

// Alert Types
export interface Alert {
  id: string;
  type: AlertType;
  priority: AlertPriority;
  title: string;
  description: string;
  location?: string;
  source: string;
  timestamp: Date;
  status: AlertStatus;
  assignedTo?: string;
  resolvedAt?: Date;
  resolvedBy?: string;
  metadata?: Record<string, any>;
}

export type AlertType = 
  | 'security'
  | 'medical'
  | 'fire'
  | 'system'
  | 'maintenance'
  | 'emergency';

export type AlertPriority = 'low' | 'medium' | 'high' | 'critical';

export type AlertStatus = 'active' | 'acknowledged' | 'resolved' | 'false_alarm';

// Biometric Types
export interface BiometricData {
  id: string;
  personId: string;
  type: 'inmate' | 'staff' | 'visitor';
  fingerprints?: FingerprintData[];
  faceData?: FaceData;
  irisData?: IrisData;
  voiceprint?: VoiceprintData;
  createdAt: Date;
  updatedAt: Date;
}

export interface FingerprintData {
  finger: string;
  template: string;
  quality: number;
}

export interface FaceData {
  encodings: number[];
  landmarks: any;
  quality: number;
}

export interface IrisData {
  leftEye?: string;
  rightEye?: string;
  quality: number;
}

export interface VoiceprintData {
  sample: string;
  features: number[];
  quality: number;
}

// Report Types
export interface Report {
  id: string;
  type: ReportType;
  title: string;
  description?: string;
  generatedBy: string;
  generatedAt: Date;
  period: {
    start: Date;
    end: Date;
  };
  data: any;
  format: 'pdf' | 'excel' | 'csv' | 'json';
  url?: string;
  scheduled: boolean;
  recipients?: string[];
}

export type ReportType = 
  | 'daily'
  | 'weekly'
  | 'monthly'
  | 'incident'
  | 'population'
  | 'financial'
  | 'medical'
  | 'security'
  | 'custom';

// System Types
export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'critical';
  uptime: number;
  cpu: number;
  memory: number;
  disk: number;
  activeUsers: number;
  activeAlerts: number;
  services: ServiceStatus[];
  lastCheck: Date;
}

export interface ServiceStatus {
  name: string;
  status: 'running' | 'stopped' | 'error';
  uptime?: number;
  lastError?: string;
  metrics?: Record<string, any>;
}

// Communication Types
export interface Message {
  id: string;
  from: string;
  to: string | string[];
  subject?: string;
  content: string;
  type: MessageType;
  priority: MessagePriority;
  timestamp: Date;
  read: boolean;
  attachments?: Attachment[];
}

export type MessageType = 'text' | 'voice' | 'video' | 'emergency' | 'broadcast';

export type MessagePriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
}

// Financial Types
export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  currency: string;
  date: Date;
  description: string;
  category: string;
  fromAccount?: string;
  toAccount?: string;
  approvedBy?: string;
  status: TransactionStatus;
  receipt?: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer' | 'adjustment';

export type TransactionStatus = 'pending' | 'approved' | 'completed' | 'rejected' | 'cancelled';

// Emergency Types
export interface EmergencyProtocol {
  id: string;
  code: string;
  name: string;
  type: EmergencyType;
  description: string;
  steps: string[];
  contactList: EmergencyContact[];
  resources: string[];
  lastDrill?: Date;
  status: 'active' | 'inactive' | 'testing';
}

export type EmergencyType = 
  | 'fire'
  | 'medical'
  | 'riot'
  | 'escape'
  | 'natural_disaster'
  | 'hazmat'
  | 'lockdown';

export interface EmergencyContact {
  name: string;
  role: string;
  phone: string;
  email?: string;
  priority: number;
}

// Analytics Types
export interface AnalyticsData {
  id: string;
  metric: string;
  value: number;
  timestamp: Date;
  dimension?: string;
  metadata?: Record<string, any>;
}

export interface PredictiveModel {
  id: string;
  name: string;
  type: ModelType;
  accuracy: number;
  lastTrained: Date;
  nextTraining?: Date;
  status: 'active' | 'training' | 'inactive';
  predictions?: Prediction[];
}

export type ModelType = 
  | 'incident_prediction'
  | 'risk_assessment'
  | 'behavior_analysis'
  | 'resource_optimization';

export interface Prediction {
  id: string;
  modelId: string;
  type: string;
  probability: number;
  confidence: number;
  timestamp: Date;
  data: any;
}

// Export all types
export type * from './index';
