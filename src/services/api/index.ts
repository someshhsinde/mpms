/**
 * Domain-specific API Services
 * Centralized API modules for all system features
 */

import apiService from '../api.service';
import { 
  Staff, Shift, Medical, Legal, LegalCase, FinancialRecord, 
  Incident, Alert, Camera, BiometricData, SystemHealth,
  EmergencyProtocol, ThreatAssessment, PerformanceMetrics
} from '@/types';

// Common interfaces
export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface FilterParams {
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  priority?: string;
  category?: string;
  [key: string]: any;
}

export interface BatchOperation<T> {
  ids: string[];
  operation: 'update' | 'delete' | 'archive';
  data?: Partial<T>;
}

// Authentication API
export class AuthAPI {
  static async login(credentials: { username: string; password: string }) {
    return apiService.post('/auth/login', credentials);
  }

  static async logout() {
    return apiService.post('/auth/logout');
  }

  static async register(data: any) {
    return apiService.post('/auth/register', data);
  }

  static async refreshToken() {
    return apiService.post('/auth/refresh');
  }

  static async forgotPassword(email: string) {
    return apiService.post('/auth/forgot-password', { email });
  }

  static async resetPassword(token: string, newPassword: string) {
    return apiService.post('/auth/reset-password', { token, password: newPassword });
  }

  static async changePassword(oldPassword: string, newPassword: string) {
    return apiService.post('/auth/change-password', { oldPassword, newPassword });
  }

  static async verifyEmail(token: string) {
    return apiService.post('/auth/verify-email', { token });
  }

  static async enable2FA() {
    return apiService.post('/auth/2fa/enable');
  }

  static async disable2FA(code: string) {
    return apiService.post('/auth/2fa/disable', { code });
  }

  static async verify2FA(code: string) {
    return apiService.post('/auth/2fa/verify', { code });
  }
}

// Staff Management API
export class StaffAPI {
  static async getAll(params?: PaginationParams & FilterParams) {
    return apiService.get<Staff[]>('/staff', { params });
  }

  static async getById(id: string) {
    return apiService.get<Staff>(`/staff/${id}`);
  }

  static async create(data: Partial<Staff>) {
    return apiService.post<Staff>('/staff', data);
  }

  static async update(id: string, data: Partial<Staff>) {
    return apiService.put<Staff>(`/staff/${id}`, data);
  }

  static async delete(id: string) {
    return apiService.delete(`/staff/${id}`);
  }

  static async batch(operation: BatchOperation<Staff>) {
    return apiService.post('/staff/batch', operation);
  }

  static async uploadPhoto(id: string, file: File) {
    return apiService.uploadFile(`/staff/${id}/photo`, file);
  }

  static async getShifts(id: string, dateRange?: { from: string; to: string }) {
    return apiService.get<Shift[]>(`/staff/${id}/shifts`, { params: dateRange });
  }

  static async assignShift(id: string, shift: Partial<Shift>) {
    return apiService.post(`/staff/${id}/shifts`, shift);
  }

  static async updateStatus(id: string, status: string) {
    return apiService.patch(`/staff/${id}/status`, { status });
  }

  static async getPerformance(id: string, period?: string) {
    return apiService.get(`/staff/${id}/performance`, { params: { period } });
  }
}

// Medical Records API
export class MedicalAPI {
  static async getAll(params?: PaginationParams & FilterParams) {
    return apiService.get<Medical[]>('/medical', { params });
  }

  static async getById(id: string) {
    return apiService.get<Medical>(`/medical/${id}`);
  }

  static async getByPatientId(patientId: string) {
    return apiService.get<Medical[]>(`/medical/patient/${patientId}`);
  }

  static async create(data: Partial<Medical>) {
    return apiService.post<Medical>('/medical', data);
  }

  static async update(id: string, data: Partial<Medical>) {
    return apiService.put<Medical>(`/medical/${id}`, data);
  }

  static async addTreatment(id: string, treatment: any) {
    return apiService.post(`/medical/${id}/treatments`, treatment);
  }

  static async addMedication(id: string, medication: any) {
    return apiService.post(`/medical/${id}/medications`, medication);
  }

  static async uploadDocument(id: string, file: File, type: string) {
    return apiService.uploadFile(`/medical/${id}/documents`, file, { type });
  }

  static async getEmergencyContacts(patientId: string) {
    return apiService.get(`/medical/patient/${patientId}/emergency-contacts`);
  }

  static async updateEmergencyContacts(patientId: string, contacts: any[]) {
    return apiService.put(`/medical/patient/${patientId}/emergency-contacts`, contacts);
  }
}

// Legal Records API
export class LegalAPI {
  static async getAllRecords(params?: PaginationParams & FilterParams) {
    return apiService.get<Legal[]>('/legal/records', { params });
  }

  static async getRecordById(id: string) {
    return apiService.get<Legal>(`/legal/records/${id}`);
  }

  static async getAllCases(params?: PaginationParams & FilterParams) {
    return apiService.get<LegalCase[]>('/legal/cases', { params });
  }

  static async getCaseById(id: string) {
    return apiService.get<LegalCase>(`/legal/cases/${id}`);
  }

  static async createCase(data: Partial<LegalCase>) {
    return apiService.post<LegalCase>('/legal/cases', data);
  }

  static async updateCase(id: string, data: Partial<LegalCase>) {
    return apiService.put<LegalCase>(`/legal/cases/${id}`, data);
  }

  static async addCaseNote(id: string, note: string) {
    return apiService.post(`/legal/cases/${id}/notes`, { note });
  }

  static async uploadCaseDocument(id: string, file: File, documentType: string) {
    return apiService.uploadFile(`/legal/cases/${id}/documents`, file, { documentType });
  }

  static async scheduleHearing(caseId: string, hearing: any) {
    return apiService.post(`/legal/cases/${caseId}/hearings`, hearing);
  }

  static async getUpcomingHearings(dateRange?: { from: string; to: string }) {
    return apiService.get('/legal/hearings', { params: dateRange });
  }
}

// Financial Records API
export class FinanceAPI {
  static async getAll(params?: PaginationParams & FilterParams) {
    return apiService.get<FinancialRecord[]>('/finance', { params });
  }

  static async getById(id: string) {
    return apiService.get<FinancialRecord>(`/finance/${id}`);
  }

  static async create(data: Partial<FinancialRecord>) {
    return apiService.post<FinancialRecord>('/finance', data);
  }

  static async update(id: string, data: Partial<FinancialRecord>) {
    return apiService.put<FinancialRecord>(`/finance/${id}`, data);
  }

  static async getBalance(accountId: string) {
    return apiService.get(`/finance/accounts/${accountId}/balance`);
  }

  static async getTransactions(accountId: string, params?: PaginationParams & FilterParams) {
    return apiService.get(`/finance/accounts/${accountId}/transactions`, { params });
  }

  static async createTransaction(transaction: any) {
    return apiService.post('/finance/transactions', transaction);
  }

  static async generateReport(type: string, dateRange: { from: string; to: string }) {
    return apiService.get(`/finance/reports/${type}`, { params: dateRange });
  }

  static async exportReport(type: string, format: 'pdf' | 'excel' | 'csv') {
    return apiService.get(`/finance/reports/${type}/export`, { 
      params: { format },
      headers: { Accept: 'application/octet-stream' }
    });
  }
}

// Incidents API
export class IncidentsAPI {
  static async getAll(params?: PaginationParams & FilterParams) {
    return apiService.get<Incident[]>('/incidents', { params });
  }

  static async getById(id: string) {
    return apiService.get<Incident>(`/incidents/${id}`);
  }

  static async create(data: Partial<Incident>) {
    return apiService.post<Incident>('/incidents', data);
  }

  static async update(id: string, data: Partial<Incident>) {
    return apiService.put<Incident>(`/incidents/${id}`, data);
  }

  static async updateStatus(id: string, status: string, notes?: string) {
    return apiService.patch(`/incidents/${id}/status`, { status, notes });
  }

  static async addComment(id: string, comment: string) {
    return apiService.post(`/incidents/${id}/comments`, { comment });
  }

  static async assignOfficer(id: string, officerId: string) {
    return apiService.post(`/incidents/${id}/assign`, { officerId });
  }

  static async uploadEvidence(id: string, file: File, description: string) {
    return apiService.uploadFile(`/incidents/${id}/evidence`, file, { description });
  }

  static async getTimeline(id: string) {
    return apiService.get(`/incidents/${id}/timeline`);
  }

  static async linkIncidents(id: string, linkedIds: string[]) {
    return apiService.post(`/incidents/${id}/link`, { linkedIds });
  }

  static async generateReport(id: string, format?: 'pdf' | 'docx') {
    return apiService.get(`/incidents/${id}/report`, { 
      params: { format: format || 'pdf' }
    });
  }
}

// Alerts API
export class AlertsAPI {
  static async getAll(params?: PaginationParams & FilterParams) {
    return apiService.get<Alert[]>('/alerts', { params });
  }

  static async getById(id: string) {
    return apiService.get<Alert>(`/alerts/${id}`);
  }

  static async getActive() {
    return apiService.get<Alert[]>('/alerts/active');
  }

  static async acknowledge(id: string, notes?: string) {
    return apiService.post(`/alerts/${id}/acknowledge`, { notes });
  }

  static async resolve(id: string, resolution: string) {
    return apiService.post(`/alerts/${id}/resolve`, { resolution });
  }

  static async escalate(id: string, reason: string, targetLevel?: number) {
    return apiService.post(`/alerts/${id}/escalate`, { reason, targetLevel });
  }

  static async snooze(id: string, duration: number) {
    return apiService.post(`/alerts/${id}/snooze`, { duration });
  }

  static async getStatistics(period?: string) {
    return apiService.get('/alerts/statistics', { params: { period } });
  }

  static async getHeatmap() {
    return apiService.get('/alerts/heatmap');
  }
}

// Camera & Surveillance API
export class CameraAPI {
  static async getAll(params?: FilterParams) {
    return apiService.get<Camera[]>('/cameras', { params });
  }

  static async getById(id: string) {
    return apiService.get<Camera>(`/cameras/${id}`);
  }

  static async getStream(id: string, quality?: 'low' | 'medium' | 'high') {
    return apiService.get(`/cameras/${id}/stream`, { params: { quality } });
  }

  static async getSnapshot(id: string) {
    return apiService.get(`/cameras/${id}/snapshot`);
  }

  static async control(id: string, command: { pan?: number; tilt?: number; zoom?: number }) {
    return apiService.post(`/cameras/${id}/control`, command);
  }

  static async startRecording(id: string) {
    return apiService.post(`/cameras/${id}/recording/start`);
  }

  static async stopRecording(id: string) {
    return apiService.post(`/cameras/${id}/recording/stop`);
  }

  static async getRecordings(id: string, dateRange?: { from: string; to: string }) {
    return apiService.get(`/cameras/${id}/recordings`, { params: dateRange });
  }

  static async updateSettings(id: string, settings: any) {
    return apiService.put(`/cameras/${id}/settings`, settings);
  }

  static async detectMotion(id: string, enabled: boolean, sensitivity?: number) {
    return apiService.post(`/cameras/${id}/motion-detection`, { enabled, sensitivity });
  }

  static async runAnalytics(id: string, analysisType: string) {
    return apiService.post(`/cameras/${id}/analytics`, { type: analysisType });
  }
}

// Biometric Access API
export class BiometricAPI {
  static async verify(type: 'fingerprint' | 'facial' | 'iris', data: BiometricData) {
    return apiService.post('/biometric/verify', { type, data });
  }

  static async enroll(userId: string, type: string, data: BiometricData) {
    return apiService.post('/biometric/enroll', { userId, type, data });
  }

  static async update(userId: string, type: string, data: BiometricData) {
    return apiService.put(`/biometric/${userId}/${type}`, data);
  }

  static async revoke(userId: string, type?: string) {
    const endpoint = type 
      ? `/biometric/${userId}/${type}/revoke`
      : `/biometric/${userId}/revoke`;
    return apiService.post(endpoint);
  }

  static async getAccessLogs(params?: PaginationParams & FilterParams) {
    return apiService.get('/biometric/access-logs', { params });
  }

  static async getFailedAttempts(dateRange?: { from: string; to: string }) {
    return apiService.get('/biometric/failed-attempts', { params: dateRange });
  }

  static async updateSecurityLevel(level: 'low' | 'medium' | 'high' | 'maximum') {
    return apiService.put('/biometric/security-level', { level });
  }
}

// Emergency Response API
export class EmergencyAPI {
  static async getProtocols() {
    return apiService.get<EmergencyProtocol[]>('/emergency/protocols');
  }

  static async getProtocolById(id: string) {
    return apiService.get<EmergencyProtocol>(`/emergency/protocols/${id}`);
  }

  static async activateProtocol(protocolId: string, zones?: string[]) {
    return apiService.post('/emergency/activate', { protocolId, zones });
  }

  static async deactivateProtocol(protocolId: string) {
    return apiService.post('/emergency/deactivate', { protocolId });
  }

  static async initiateLockdown(zones: string[], level: 'partial' | 'full') {
    return apiService.post('/emergency/lockdown', { zones, level });
  }

  static async cancelLockdown(zones?: string[]) {
    return apiService.post('/emergency/lockdown/cancel', { zones });
  }

  static async initiateEvacuation(zones: string[], reason: string) {
    return apiService.post('/emergency/evacuation', { zones, reason });
  }

  static async soundAlarm(type: 'fire' | 'security' | 'medical' | 'general', zones?: string[]) {
    return apiService.post('/emergency/alarm', { type, zones });
  }

  static async silenceAlarm(zones?: string[]) {
    return apiService.post('/emergency/alarm/silence', { zones });
  }

  static async broadcastMessage(message: string, priority: 'low' | 'medium' | 'high' | 'critical') {
    return apiService.post('/emergency/broadcast', { message, priority });
  }

  static async getDrillSchedule() {
    return apiService.get('/emergency/drills/schedule');
  }

  static async scheduleDrill(drill: any) {
    return apiService.post('/emergency/drills/schedule', drill);
  }

  static async startDrill(drillId: string) {
    return apiService.post(`/emergency/drills/${drillId}/start`);
  }

  static async endDrill(drillId: string, results: any) {
    return apiService.post(`/emergency/drills/${drillId}/end`, results);
  }
}

// Communication API
export class CommunicationAPI {
  static async sendMessage(recipient: string, message: string, priority?: string) {
    return apiService.post('/communication/message', { recipient, message, priority });
  }

  static async broadcastMessage(message: string, groups: string[]) {
    return apiService.post('/communication/broadcast', { message, groups });
  }

  static async getMessages(params?: PaginationParams & FilterParams) {
    return apiService.get('/communication/messages', { params });
  }

  static async getConversation(userId: string, params?: PaginationParams) {
    return apiService.get(`/communication/conversation/${userId}`, { params });
  }

  static async markAsRead(messageIds: string[]) {
    return apiService.post('/communication/read', { messageIds });
  }

  static async deleteMessage(id: string) {
    return apiService.delete(`/communication/messages/${id}`);
  }

  static async getChannels() {
    return apiService.get('/communication/channels');
  }

  static async joinChannel(channelId: string) {
    return apiService.post(`/communication/channels/${channelId}/join`);
  }

  static async leaveChannel(channelId: string) {
    return apiService.post(`/communication/channels/${channelId}/leave`);
  }

  static async createChannel(name: string, type: 'public' | 'private', members?: string[]) {
    return apiService.post('/communication/channels', { name, type, members });
  }
}

// Intelligence & Threat Assessment API
export class IntelligenceAPI {
  static async getThreats(params?: PaginationParams & FilterParams) {
    return apiService.get<ThreatAssessment[]>('/intelligence/threats', { params });
  }

  static async getThreatById(id: string) {
    return apiService.get<ThreatAssessment>(`/intelligence/threats/${id}`);
  }

  static async assessThreat(data: any) {
    return apiService.post('/intelligence/assess', data);
  }

  static async updateThreatLevel(id: string, level: string, notes: string) {
    return apiService.patch(`/intelligence/threats/${id}/level`, { level, notes });
  }

  static async getRiskMatrix() {
    return apiService.get('/intelligence/risk-matrix');
  }

  static async getPredictiveAnalysis(params?: any) {
    return apiService.get('/intelligence/predictive', { params });
  }

  static async getAnomalies(dateRange?: { from: string; to: string }) {
    return apiService.get('/intelligence/anomalies', { params: dateRange });
  }

  static async flagAnomaly(id: string, severity: string) {
    return apiService.post(`/intelligence/anomalies/${id}/flag`, { severity });
  }

  static async getIntelligenceReports(params?: PaginationParams) {
    return apiService.get('/intelligence/reports', { params });
  }

  static async generateReport(type: string, params: any) {
    return apiService.post('/intelligence/reports/generate', { type, params });
  }
}

// System & Performance API
export class SystemAPI {
  static async getHealth() {
    return apiService.get<SystemHealth>('/system/health');
  }

  static async getMetrics() {
    return apiService.get<PerformanceMetrics>('/system/metrics');
  }

  static async getStatus() {
    return apiService.get('/system/status');
  }

  static async getLogs(params?: PaginationParams & FilterParams) {
    return apiService.get('/system/logs', { params });
  }

  static async getAuditLogs(params?: PaginationParams & FilterParams) {
    return apiService.get('/system/audit', { params });
  }

  static async getConfiguration() {
    return apiService.get('/system/config');
  }

  static async updateConfiguration(config: any) {
    return apiService.put('/system/config', config);
  }

  static async runDiagnostics() {
    return apiService.post('/system/diagnostics');
  }

  static async clearCache(type?: string) {
    return apiService.post('/system/cache/clear', { type });
  }

  static async backup(options?: any) {
    return apiService.post('/system/backup', options);
  }

  static async restore(backupId: string) {
    return apiService.post('/system/restore', { backupId });
  }

  static async getBackups() {
    return apiService.get('/system/backups');
  }

  static async performMaintenance(type: string) {
    return apiService.post('/system/maintenance', { type });
  }

  static async getScheduledMaintenance() {
    return apiService.get('/system/maintenance/scheduled');
  }
}

// Analytics API
export class AnalyticsAPI {
  static async getDashboard(period: 'day' | 'week' | 'month' | 'quarter' | 'year') {
    return apiService.get('/analytics/dashboard', { params: { period } });
  }

  static async getKPIs(kpiIds?: string[]) {
    return apiService.get('/analytics/kpis', { params: { ids: kpiIds } });
  }

  static async getTrends(metric: string, period: string) {
    return apiService.get('/analytics/trends', { params: { metric, period } });
  }

  static async getHeatmap(type: 'incidents' | 'access' | 'alerts' | 'activity') {
    return apiService.get(`/analytics/heatmap/${type}`);
  }

  static async getPredictions(model: string, params?: any) {
    return apiService.post('/analytics/predict', { model, params });
  }

  static async getReports(params?: PaginationParams) {
    return apiService.get('/analytics/reports', { params });
  }

  static async generateReport(type: string, config: any) {
    return apiService.post('/analytics/reports/generate', { type, config });
  }

  static async scheduleReport(schedule: any) {
    return apiService.post('/analytics/reports/schedule', schedule);
  }

  static async exportData(format: 'json' | 'csv' | 'excel', filters?: any) {
    return apiService.post('/analytics/export', { format, filters });
  }

  static async getComparison(metrics: string[], periods: string[]) {
    return apiService.get('/analytics/compare', { params: { metrics, periods } });
  }
}

// Export all API services
export {
  AuthAPI,
  StaffAPI,
  MedicalAPI,
  LegalAPI,
  FinanceAPI,
  IncidentsAPI,
  AlertsAPI,
  CameraAPI,
  BiometricAPI,
  EmergencyAPI,
  CommunicationAPI,
  IntelligenceAPI,
  SystemAPI,
  AnalyticsAPI
};

// Default export with all services
export default {
  auth: AuthAPI,
  staff: StaffAPI,
  medical: MedicalAPI,
  legal: LegalAPI,
  finance: FinanceAPI,
  incidents: IncidentsAPI,
  alerts: AlertsAPI,
  cameras: CameraAPI,
  biometric: BiometricAPI,
  emergency: EmergencyAPI,
  communication: CommunicationAPI,
  intelligence: IntelligenceAPI,
  system: SystemAPI,
  analytics: AnalyticsAPI
};
