import apiService from './api.service';
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';

export enum ReportType {
  INCIDENT = 'incident',
  SECURITY = 'security',
  VISITOR = 'visitor',
  INMATE = 'inmate',
  CELL_OCCUPANCY = 'cell_occupancy',
  STAFF_PERFORMANCE = 'staff_performance',
  SYSTEM_AUDIT = 'system_audit',
  COMPLIANCE = 'compliance',
  CUSTOM = 'custom'
}

export enum ReportFormat {
  PDF = 'pdf',
  EXCEL = 'excel',
  CSV = 'csv',
  JSON = 'json',
  HTML = 'html'
}

export enum ReportFrequency {
  DAILY = 'daily',
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
  QUARTERLY = 'quarterly',
  YEARLY = 'yearly',
  ON_DEMAND = 'on_demand'
}

export interface ReportDefinition {
  id: string;
  name: string;
  description?: string;
  type: ReportType;
  format: ReportFormat[];
  parameters: ReportParameter[];
  dataSources: DataSource[];
  layout?: ReportLayout;
  schedule?: ReportSchedule;
  recipients?: string[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReportParameter {
  name: string;
  label: string;
  type: 'date' | 'dateRange' | 'select' | 'multiSelect' | 'text' | 'number';
  required: boolean;
  defaultValue?: any;
  options?: Array<{ label: string; value: any }>;
}

export interface DataSource {
  id: string;
  name: string;
  type: 'api' | 'database' | 'file' | 'computed';
  endpoint?: string;
  query?: string;
  transform?: (data: any) => any;
}

export interface ReportLayout {
  sections: ReportSection[];
  pageSize?: 'A4' | 'Letter' | 'Legal';
  orientation?: 'portrait' | 'landscape';
  margins?: { top: number; right: number; bottom: number; left: number };
}

export interface ReportSection {
  id: string;
  type: 'header' | 'summary' | 'chart' | 'table' | 'text' | 'footer';
  title?: string;
  content?: any;
  style?: Record<string, any>;
}

export interface ReportSchedule {
  frequency: ReportFrequency;
  time?: string; // HH:mm format
  dayOfWeek?: number; // 0-6 (Sunday-Saturday)
  dayOfMonth?: number; // 1-31
  timezone?: string;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
}

export interface ReportInstance {
  id: string;
  reportId: string;
  name: string;
  parameters: Record<string, any>;
  status: 'pending' | 'generating' | 'completed' | 'failed';
  format: ReportFormat;
  fileUrl?: string;
  fileSize?: number;
  generatedBy: string;
  generatedAt?: Date;
  error?: string;
  metadata?: Record<string, any>;
}

export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
    fill?: boolean;
  }>;
}

export interface TableData {
  columns: Array<{
    key: string;
    label: string;
    type?: 'text' | 'number' | 'date' | 'currency' | 'percentage';
    align?: 'left' | 'center' | 'right';
    width?: number;
  }>;
  rows: Array<Record<string, any>>;
  summary?: Record<string, any>;
}

export interface ReportMetrics {
  totalReports: number;
  generatedToday: number;
  scheduledReports: number;
  failedReports: number;
  averageGenerationTime: number;
  mostGeneratedReport: string;
  topUsers: Array<{ userId: string; count: number }>;
}

class ReportingService {
  private static instance: ReportingService;
  private reports: Map<string, ReportDefinition> = new Map();
  private instances: Map<string, ReportInstance> = new Map();
  private schedules: Map<string, NodeJS.Timeout> = new Map();
  private generating: Set<string> = new Set();

  private constructor() {
    this.loadReports();
    this.initializeScheduler();
  }

  public static getInstance(): ReportingService {
    if (!ReportingService.instance) {
      ReportingService.instance = new ReportingService();
    }
    return ReportingService.instance;
  }

  // Report Management
  private async loadReports(): Promise<void> {
    try {
      const response = await apiService.get<ReportDefinition[]>('/api/reports');
      response.data.forEach(report => {
        this.reports.set(report.id, report);
        if (report.schedule?.enabled) {
          this.scheduleReport(report);
        }
      });
    } catch (error) {
      console.error('Failed to load reports:', error);
    }
  }

  public async createReport(report: Omit<ReportDefinition, 'id' | 'createdAt' | 'updatedAt'>): Promise<ReportDefinition> {
    const response = await apiService.post<ReportDefinition>('/api/reports', report);
    this.reports.set(response.data.id, response.data);
    
    if (response.data.schedule?.enabled) {
      this.scheduleReport(response.data);
    }
    
    return response.data;
  }

  public async updateReport(id: string, updates: Partial<ReportDefinition>): Promise<ReportDefinition> {
    const response = await apiService.patch<ReportDefinition>(`/api/reports/${id}`, updates);
    this.reports.set(id, response.data);
    
    // Update schedule if needed
    this.cancelSchedule(id);
    if (response.data.schedule?.enabled) {
      this.scheduleReport(response.data);
    }
    
    return response.data;
  }

  public async deleteReport(id: string): Promise<void> {
    await apiService.delete(`/api/reports/${id}`);
    this.reports.delete(id);
    this.cancelSchedule(id);
  }

  // Report Generation
  public async generateReport(
    reportId: string,
    parameters: Record<string, any>,
    format: ReportFormat = ReportFormat.PDF
  ): Promise<ReportInstance> {
    const report = this.reports.get(reportId);
    if (!report) {
      throw new Error(`Report ${reportId} not found`);
    }

    // Validate parameters
    this.validateParameters(report, parameters);

    // Create instance
    const instance: ReportInstance = {
      id: this.generateInstanceId(),
      reportId,
      name: `${report.name}_${format(new Date(), 'yyyyMMdd_HHmmss')}`,
      parameters,
      status: 'pending',
      format,
      generatedBy: 'current_user', // Should get from auth service
      generatedAt: new Date()
    };

    this.instances.set(instance.id, instance);
    this.generating.add(instance.id);

    try {
      // Update status
      instance.status = 'generating';
      
      // Fetch data from sources
      const data = await this.fetchReportData(report, parameters);
      
      // Generate report based on format
      const result = await this.generateReportFile(report, data, format);
      
      // Update instance
      instance.status = 'completed';
      instance.fileUrl = result.url;
      instance.fileSize = result.size;
      
      // Store instance
      await apiService.post('/api/report-instances', instance);
      
      return instance;
    } catch (error: any) {
      instance.status = 'failed';
      instance.error = error.message;
      throw error;
    } finally {
      this.generating.delete(instance.id);
    }
  }

  private async fetchReportData(
    report: ReportDefinition,
    parameters: Record<string, any>
  ): Promise<Record<string, any>> {
    const data: Record<string, any> = {};

    for (const source of report.dataSources) {
      let sourceData: any;

      switch (source.type) {
        case 'api':
          if (source.endpoint) {
            const response = await apiService.get(source.endpoint, { params: parameters });
            sourceData = response.data;
          }
          break;
          
        case 'database':
          if (source.query) {
            const response = await apiService.post('/api/query', {
              query: source.query,
              parameters
            });
            sourceData = response.data;
          }
          break;
          
        case 'computed':
          if (source.transform) {
            sourceData = source.transform(parameters);
          }
          break;
      }

      if (source.transform && sourceData) {
        sourceData = source.transform(sourceData);
      }

      data[source.name] = sourceData;
    }

    return data;
  }

  private async generateReportFile(
    report: ReportDefinition,
    data: Record<string, any>,
    format: ReportFormat
  ): Promise<{ url: string; size: number }> {
    const response = await apiService.post('/api/reports/generate', {
      report,
      data,
      format
    });

    return response.data;
  }

  // Chart Generation
  public generateChartData(
    type: 'line' | 'bar' | 'pie' | 'doughnut' | 'radar' | 'area',
    data: any[],
    config: {
      labelField: string;
      dataFields: Array<{ field: string; label: string; color?: string }>;
      aggregation?: 'sum' | 'count' | 'average' | 'min' | 'max';
    }
  ): ChartData {
    const labels = [...new Set(data.map(item => item[config.labelField]))];
    
    const datasets = config.dataFields.map(field => {
      const values = labels.map(label => {
        const items = data.filter(item => item[config.labelField] === label);
        
        if (config.aggregation === 'count') {
          return items.length;
        } else if (config.aggregation === 'sum') {
          return items.reduce((sum, item) => sum + (item[field.field] || 0), 0);
        } else if (config.aggregation === 'average') {
          const sum = items.reduce((total, item) => total + (item[field.field] || 0), 0);
          return items.length > 0 ? sum / items.length : 0;
        } else if (config.aggregation === 'min') {
          return Math.min(...items.map(item => item[field.field] || 0));
        } else if (config.aggregation === 'max') {
          return Math.max(...items.map(item => item[field.field] || 0));
        }
        
        return items[0]?.[field.field] || 0;
      });

      return {
        label: field.label,
        data: values,
        backgroundColor: field.color || this.getDefaultColor(config.dataFields.indexOf(field)),
        borderColor: field.color || this.getDefaultColor(config.dataFields.indexOf(field)),
        borderWidth: 1,
        fill: type === 'area'
      };
    });

    return { labels, datasets };
  }

  // Table Generation
  public generateTableData(
    data: any[],
    columns: Array<{
      key: string;
      label: string;
      type?: 'text' | 'number' | 'date' | 'currency' | 'percentage';
      format?: string;
      aggregate?: 'sum' | 'average' | 'count' | 'min' | 'max';
    }>
  ): TableData {
    const tableColumns = columns.map(col => ({
      key: col.key,
      label: col.label,
      type: col.type || 'text',
      align: col.type === 'number' || col.type === 'currency' || col.type === 'percentage' ? 'right' : 'left'
    }));

    const rows = data.map(item => {
      const row: Record<string, any> = {};
      
      columns.forEach(col => {
        let value = item[col.key];
        
        // Format based on type
        if (col.type === 'date' && value) {
          value = format(new Date(value), col.format || 'yyyy-MM-dd');
        } else if (col.type === 'currency' && typeof value === 'number') {
          value = `$${value.toFixed(2)}`;
        } else if (col.type === 'percentage' && typeof value === 'number') {
          value = `${(value * 100).toFixed(2)}%`;
        }
        
        row[col.key] = value;
      });
      
      return row;
    });

    // Calculate summary if aggregates are defined
    const summary: Record<string, any> = {};
    columns.forEach(col => {
      if (col.aggregate) {
        const values = data.map(item => item[col.key]).filter(v => typeof v === 'number');
        
        switch (col.aggregate) {
          case 'sum':
            summary[col.key] = values.reduce((sum, v) => sum + v, 0);
            break;
          case 'average':
            summary[col.key] = values.length > 0 ? values.reduce((sum, v) => sum + v, 0) / values.length : 0;
            break;
          case 'count':
            summary[col.key] = values.length;
            break;
          case 'min':
            summary[col.key] = Math.min(...values);
            break;
          case 'max':
            summary[col.key] = Math.max(...values);
            break;
        }
      }
    });

    return { columns: tableColumns, rows, summary };
  }

  // Scheduling
  private initializeScheduler(): void {
    // Check for scheduled reports every minute
    setInterval(() => {
      this.checkScheduledReports();
    }, 60000);
  }

  private scheduleReport(report: ReportDefinition): void {
    if (!report.schedule || !report.schedule.enabled) return;

    const nextRun = this.calculateNextRun(report.schedule);
    const delay = nextRun.getTime() - Date.now();

    if (delay > 0) {
      const timeout = setTimeout(() => {
        this.runScheduledReport(report);
        // Reschedule for next run
        this.scheduleReport(report);
      }, delay);

      this.schedules.set(report.id, timeout);
    }
  }

  private cancelSchedule(reportId: string): void {
    const timeout = this.schedules.get(reportId);
    if (timeout) {
      clearTimeout(timeout);
      this.schedules.delete(reportId);
    }
  }

  private calculateNextRun(schedule: ReportSchedule): Date {
    const now = new Date();
    let nextRun: Date;

    switch (schedule.frequency) {
      case ReportFrequency.DAILY:
        nextRun = new Date(now);
        if (schedule.time) {
          const [hours, minutes] = schedule.time.split(':').map(Number);
          nextRun.setHours(hours, minutes, 0, 0);
          if (nextRun <= now) {
            nextRun.setDate(nextRun.getDate() + 1);
          }
        }
        break;

      case ReportFrequency.WEEKLY:
        nextRun = new Date(now);
        const targetDay = schedule.dayOfWeek || 1; // Default to Monday
        const currentDay = now.getDay();
        const daysUntilTarget = (targetDay - currentDay + 7) % 7 || 7;
        nextRun.setDate(now.getDate() + daysUntilTarget);
        
        if (schedule.time) {
          const [hours, minutes] = schedule.time.split(':').map(Number);
          nextRun.setHours(hours, minutes, 0, 0);
        }
        break;

      case ReportFrequency.MONTHLY:
        nextRun = new Date(now);
        nextRun.setDate(schedule.dayOfMonth || 1);
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
        
        if (schedule.time) {
          const [hours, minutes] = schedule.time.split(':').map(Number);
          nextRun.setHours(hours, minutes, 0, 0);
        }
        break;

      default:
        nextRun = new Date(now.getTime() + 86400000); // Default to 24 hours
    }

    return nextRun;
  }

  private async checkScheduledReports(): Promise<void> {
    const now = new Date();
    
    for (const [reportId, report] of this.reports) {
      if (report.schedule?.enabled && report.schedule.nextRun && report.schedule.nextRun <= now) {
        await this.runScheduledReport(report);
      }
    }
  }

  private async runScheduledReport(report: ReportDefinition): Promise<void> {
    try {
      // Calculate date range based on frequency
      const dateRange = this.getDateRangeForFrequency(report.schedule!.frequency);
      
      // Generate report with default parameters
      const parameters = {
        startDate: dateRange.start,
        endDate: dateRange.end,
        ...this.getDefaultParameters(report)
      };

      const instance = await this.generateReport(report.id, parameters, ReportFormat.PDF);

      // Send to recipients
      if (report.recipients?.length) {
        await this.sendReportToRecipients(instance, report.recipients);
      }

      // Update last run time
      await this.updateReport(report.id, {
        schedule: {
          ...report.schedule,
          lastRun: new Date(),
          nextRun: this.calculateNextRun(report.schedule!)
        }
      });
    } catch (error) {
      console.error(`Failed to run scheduled report ${report.id}:`, error);
    }
  }

  private getDateRangeForFrequency(frequency: ReportFrequency): { start: Date; end: Date } {
    const now = new Date();
    
    switch (frequency) {
      case ReportFrequency.DAILY:
        return {
          start: startOfDay(now),
          end: endOfDay(now)
        };
      
      case ReportFrequency.WEEKLY:
        return {
          start: startOfWeek(now),
          end: endOfWeek(now)
        };
      
      case ReportFrequency.MONTHLY:
        return {
          start: startOfMonth(now),
          end: endOfMonth(now)
        };
      
      default:
        return {
          start: startOfDay(now),
          end: endOfDay(now)
        };
    }
  }

  private async sendReportToRecipients(instance: ReportInstance, recipients: string[]): Promise<void> {
    await apiService.post('/api/reports/send', {
      instanceId: instance.id,
      recipients,
      subject: `Report: ${instance.name}`,
      message: `Please find attached the generated report.`,
      attachmentUrl: instance.fileUrl
    });
  }

  // Validation
  private validateParameters(report: ReportDefinition, parameters: Record<string, any>): void {
    for (const param of report.parameters) {
      if (param.required && !parameters[param.name]) {
        throw new Error(`Required parameter '${param.name}' is missing`);
      }

      // Type validation
      const value = parameters[param.name];
      if (value !== undefined) {
        switch (param.type) {
          case 'number':
            if (typeof value !== 'number') {
              throw new Error(`Parameter '${param.name}' must be a number`);
            }
            break;
          
          case 'date':
          case 'dateRange':
            if (!Date.parse(value)) {
              throw new Error(`Parameter '${param.name}' must be a valid date`);
            }
            break;
        }
      }
    }
  }

  private getDefaultParameters(report: ReportDefinition): Record<string, any> {
    const defaults: Record<string, any> = {};
    
    report.parameters.forEach(param => {
      if (param.defaultValue !== undefined) {
        defaults[param.name] = param.defaultValue;
      }
    });
    
    return defaults;
  }

  // Helpers
  private generateInstanceId(): string {
    return `inst_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getDefaultColor(index: number): string {
    const colors = [
      '#3b82f6', // blue
      '#10b981', // green
      '#f59e0b', // amber
      '#ef4444', // red
      '#8b5cf6', // purple
      '#ec4899', // pink
      '#14b8a6', // teal
      '#f97316', // orange
    ];
    return colors[index % colors.length];
  }

  // Public API
  public getReports(): ReportDefinition[] {
    return Array.from(this.reports.values());
  }

  public getReport(id: string): ReportDefinition | undefined {
    return this.reports.get(id);
  }

  public getInstances(reportId?: string): ReportInstance[] {
    const instances = Array.from(this.instances.values());
    return reportId ? instances.filter(i => i.reportId === reportId) : instances;
  }

  public getInstance(id: string): ReportInstance | undefined {
    return this.instances.get(id);
  }

  public isGenerating(instanceId: string): boolean {
    return this.generating.has(instanceId);
  }

  public async getMetrics(): Promise<ReportMetrics> {
    const response = await apiService.get<ReportMetrics>('/api/reports/metrics');
    return response.data;
  }
}

export default ReportingService.getInstance();
