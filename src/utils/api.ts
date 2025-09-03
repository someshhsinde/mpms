import { projectId, publicAnonKey } from './supabase/info';

const BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-2739cc50`;

class ApiClient {
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    try {
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
          ...options.headers,
        },
      });

      if (!response.ok) {
        let error;
        try {
          error = await response.text();
        } catch {
          error = 'Unknown error';
        }
        throw new Error(`API Error: ${response.status} - ${error}`);
      }

      return response.json();
    } catch (error) {
      // Handle network errors, CORS errors, etc.
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error('Network error: Unable to connect to server');
      }
      throw error;
    }
  }

  // Dashboard API
  async getDashboardStats() {
    return this.request('/dashboard/stats');
  }

  async getRecentIncidents() {
    return this.request('/dashboard/incidents/recent');
  }

  async getRiskAssessment() {
    return this.request('/dashboard/risk-assessment');
  }

  // Surveillance API
  async getCameras() {
    return this.request('/cameras');
  }

  async getCameraDetections(cameraId: string) {
    return this.request(`/cameras/${cameraId}/detections`);
  }

  async getSurveillanceAlerts() {
    return this.request('/surveillance/alerts');
  }

  // Incident Management API
  async getIncidents(filters?: { status?: string; severity?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.severity) params.append('severity', filters.severity);
    
    return this.request(`/incidents?${params.toString()}`);
  }

  async createIncident(incident: any) {
    return this.request('/incidents', {
      method: 'POST',
      body: JSON.stringify(incident),
    });
  }

  async updateIncident(incidentId: string, updates: any) {
    return this.request(`/incidents/${incidentId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Inmate Tracking API
  async getInmates(filters?: { search?: string; zone?: string }) {
    const params = new URLSearchParams();
    if (filters?.search) params.append('search', filters.search);
    if (filters?.zone) params.append('zone', filters.zone);
    
    return this.request(`/inmates?${params.toString()}`);
  }

  async getInmate(inmateId: string) {
    return this.request(`/inmates/${inmateId}`);
  }

  async updateInmateLocation(inmateId: string, location: { currentZone: string; lastSeen?: string }) {
    return this.request(`/inmates/${inmateId}/location`, {
      method: 'PUT',
      body: JSON.stringify(location),
    });
  }

  async getZones() {
    return this.request('/zones');
  }

  // System Status API
  async getSystemMetrics() {
    return this.request('/system/metrics');
  }

  async getServerStatus() {
    return this.request('/system/servers');
  }

  async getNetworkMetrics() {
    return this.request('/system/network');
  }

  async getAIModels() {
    return this.request('/system/ai-models');
  }

  async getSystemAlerts() {
    return this.request('/system/alerts');
  }

  async getSystemInsights() {
    return this.request('/system/insights');
  }

  // Custom Fields API
  async getCustomFields() {
    return this.request('/custom-fields');
  }

  async createCustomField(field: any) {
    return this.request('/custom-fields', {
      method: 'POST',
      body: JSON.stringify(field),
    });
  }

  async updateCustomField(fieldId: string, updates: any) {
    return this.request(`/custom-fields/${fieldId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteCustomField(fieldId: string) {
    return this.request(`/custom-fields/${fieldId}`, {
      method: 'DELETE',
    });
  }

  // System Configuration API
  async getSystemConfigs() {
    return this.request('/system/configs');
  }

  async updateSystemConfig(category: string, key: string, value: any) {
    return this.request('/system/configs', {
      method: 'PUT',
      body: JSON.stringify({ category, key, value }),
    });
  }

  // Visitor Management API
  async getVisitors() {
    return this.request('/visitors');
  }

  async createVisitor(visitor: any) {
    return this.request('/visitors', {
      method: 'POST',
      body: JSON.stringify(visitor),
    });
  }

  async updateVisitor(visitorId: string, updates: any) {
    return this.request(`/visitors/${visitorId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Cell Management API
  async getCells() {
    return this.request('/cells');
  }

  async createCell(cell: any) {
    return this.request('/cells', {
      method: 'POST',
      body: JSON.stringify(cell),
    });
  }

  async updateCell(cellId: string, updates: any) {
    return this.request(`/cells/${cellId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  // Reports API
  async getReports(type?: string) {
    const params = type ? `?type=${type}` : '';
    return this.request(`/reports${params}`);
  }

  async generateReport(reportConfig: any) {
    return this.request('/reports/generate', {
      method: 'POST',
      body: JSON.stringify(reportConfig),
    });
  }

  // User Management API
  async getUsers() {
    return this.request('/users');
  }

  async createUser(user: any) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
  }

  async updateUser(userId: string, updates: any) {
    return this.request(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteUser(userId: string) {
    return this.request(`/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Initialization
  async initializeData() {
    return this.request('/initialize-data', { method: 'POST' });
  }
}

export const api = new ApiClient();