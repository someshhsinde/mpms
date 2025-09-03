import * as XLSX from 'xlsx';
import { format } from 'date-fns';

interface ExportColumn {
  header: string;
  key: string;
  width?: number;
}

interface ExportData {
  columns: ExportColumn[];
  data: any[];
  sheetName?: string;
}

class ExcelExporter {
  private workbook: XLSX.WorkBook;

  constructor() {
    this.workbook = XLSX.utils.book_new();
  }

  private createWorksheet(data: any[], columns: ExportColumn[]): XLSX.WorkSheet {
    // Create headers
    const headers = columns.map(col => col.header);
    
    // Transform data to array of arrays
    const rows = data.map(item => {
      return columns.map(col => {
        const value = this.getNestedValue(item, col.key);
        return value !== undefined && value !== null ? value : '';
      });
    });
    
    // Combine headers and data
    const worksheetData = [headers, ...rows];
    
    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    
    // Set column widths
    const colWidths = columns.map(col => ({ wch: col.width || 15 }));
    ws['!cols'] = colWidths;
    
    return ws;
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  exportInmateData(inmates: any[]): Blob {
    const columns: ExportColumn[] = [
      { header: 'Inmate ID', key: 'inmateId', width: 15 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Age', key: 'age', width: 10 },
      { header: 'Gender', key: 'gender', width: 10 },
      { header: 'Category', key: 'category', width: 15 },
      { header: 'Case Number', key: 'caseNumber', width: 20 },
      { header: 'Charges', key: 'charges', width: 30 },
      { header: 'Sentence', key: 'sentence', width: 20 },
      { header: 'Admission Date', key: 'admissionDate', width: 15 },
      { header: 'Expected Release', key: 'expectedRelease', width: 15 },
      { header: 'Cell Block', key: 'cellBlock', width: 12 },
      { header: 'Cell Number', key: 'cellNumber', width: 12 },
      { header: 'Behavior Status', key: 'behaviorStatus', width: 15 },
      { header: 'Medical Conditions', key: 'medicalConditions', width: 25 },
      { header: 'Emergency Contact', key: 'emergencyContact', width: 20 },
      { header: 'Contact Phone', key: 'contactPhone', width: 15 }
    ];

    this.workbook = XLSX.utils.book_new();
    const ws = this.createWorksheet(inmates, columns);
    
    // Add metadata
    if (!ws['!ref']) ws['!ref'] = 'A1';
    
    // Apply header styling (bold)
    const range = XLSX.utils.decode_range(ws['!ref']);
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_col(C) + '1';
      if (!ws[address]) continue;
      if (!ws[address].s) ws[address].s = {};
      ws[address].s.font = { bold: true };
    }
    
    XLSX.utils.book_append_sheet(this.workbook, ws, 'Inmates');
    
    // Generate binary string
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  exportVisitorLog(visitors: any[]): Blob {
    const columns: ExportColumn[] = [
      { header: 'Visit Date', key: 'visitDate', width: 15 },
      { header: 'Visitor Name', key: 'visitorName', width: 25 },
      { header: 'ID Type', key: 'idType', width: 15 },
      { header: 'ID Number', key: 'idNumber', width: 20 },
      { header: 'Relationship', key: 'relationship', width: 15 },
      { header: 'Inmate Name', key: 'inmateName', width: 25 },
      { header: 'Inmate ID', key: 'inmateId', width: 15 },
      { header: 'Time In', key: 'timeIn', width: 12 },
      { header: 'Time Out', key: 'timeOut', width: 12 },
      { header: 'Purpose', key: 'purpose', width: 20 },
      { header: 'Items Brought', key: 'itemsBrought', width: 25 },
      { header: 'Security Check', key: 'securityCheck', width: 15 },
      { header: 'Approved By', key: 'approvedBy', width: 20 },
      { header: 'Notes', key: 'notes', width: 30 }
    ];

    this.workbook = XLSX.utils.book_new();
    const ws = this.createWorksheet(visitors, columns);
    
    XLSX.utils.book_append_sheet(this.workbook, ws, 'Visitor Log');
    
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  exportIncidentReports(incidents: any[]): Blob {
    const columns: ExportColumn[] = [
      { header: 'Incident ID', key: 'incidentId', width: 15 },
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Time', key: 'time', width: 10 },
      { header: 'Type', key: 'type', width: 20 },
      { header: 'Severity', key: 'severity', width: 12 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Description', key: 'description', width: 40 },
      { header: 'Involved Inmates', key: 'involvedInmates', width: 30 },
      { header: 'Involved Staff', key: 'involvedStaff', width: 30 },
      { header: 'Injuries', key: 'injuries', width: 25 },
      { header: 'Property Damage', key: 'propertyDamage', width: 25 },
      { header: 'Actions Taken', key: 'actionsTaken', width: 35 },
      { header: 'Medical Response', key: 'medicalResponse', width: 20 },
      { header: 'Security Response', key: 'securityResponse', width: 20 },
      { header: 'Reported By', key: 'reportedBy', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Follow Up Required', key: 'followUpRequired', width: 18 }
    ];

    this.workbook = XLSX.utils.book_new();
    const ws = this.createWorksheet(incidents, columns);
    
    XLSX.utils.book_append_sheet(this.workbook, ws, 'Incident Reports');
    
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  exportStaffData(staff: any[]): Blob {
    const columns: ExportColumn[] = [
      { header: 'Staff ID', key: 'staffId', width: 15 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Designation', key: 'designation', width: 20 },
      { header: 'Department', key: 'department', width: 20 },
      { header: 'Badge Number', key: 'badgeNumber', width: 15 },
      { header: 'Join Date', key: 'joinDate', width: 12 },
      { header: 'Shift', key: 'shift', width: 12 },
      { header: 'Contact Number', key: 'contactNumber', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Emergency Contact', key: 'emergencyContact', width: 20 },
      { header: 'Emergency Phone', key: 'emergencyPhone', width: 15 },
      { header: 'Qualifications', key: 'qualifications', width: 30 },
      { header: 'Training Completed', key: 'trainingCompleted', width: 30 },
      { header: 'Security Clearance', key: 'securityClearance', width: 18 },
      { header: 'Status', key: 'status', width: 12 }
    ];

    this.workbook = XLSX.utils.book_new();
    const ws = this.createWorksheet(staff, columns);
    
    XLSX.utils.book_append_sheet(this.workbook, ws, 'Staff');
    
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  exportMedicalRecords(records: any[]): Blob {
    const columns: ExportColumn[] = [
      { header: 'Record ID', key: 'recordId', width: 15 },
      { header: 'Inmate ID', key: 'inmateId', width: 15 },
      { header: 'Inmate Name', key: 'inmateName', width: 25 },
      { header: 'Date', key: 'date', width: 12 },
      { header: 'Type', key: 'type', width: 20 },
      { header: 'Chief Complaint', key: 'chiefComplaint', width: 30 },
      { header: 'Diagnosis', key: 'diagnosis', width: 30 },
      { header: 'Treatment', key: 'treatment', width: 35 },
      { header: 'Medications', key: 'medications', width: 30 },
      { header: 'Vital Signs', key: 'vitalSigns', width: 25 },
      { header: 'Doctor', key: 'doctor', width: 20 },
      { header: 'Follow Up Date', key: 'followUpDate', width: 15 },
      { header: 'Notes', key: 'notes', width: 35 }
    ];

    this.workbook = XLSX.utils.book_new();
    const ws = this.createWorksheet(records, columns);
    
    XLSX.utils.book_append_sheet(this.workbook, ws, 'Medical Records');
    
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  exportCustomData(exportData: ExportData | ExportData[]): Blob {
    this.workbook = XLSX.utils.book_new();
    
    const dataArray = Array.isArray(exportData) ? exportData : [exportData];
    
    dataArray.forEach((sheet, index) => {
      const ws = this.createWorksheet(sheet.data, sheet.columns);
      const sheetName = sheet.sheetName || `Sheet${index + 1}`;
      XLSX.utils.book_append_sheet(this.workbook, ws, sheetName);
    });
    
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  exportStatisticsReport(stats: any): Blob {
    this.workbook = XLSX.utils.book_new();
    
    // Overview Sheet
    const overviewData = [
      ['Maharashtra Prison Management System - Statistics Report'],
      ['Generated on:', format(new Date(), 'dd/MM/yyyy HH:mm:ss')],
      [],
      ['Overview'],
      ['Total Inmates:', stats.totalInmates || 0],
      ['Total Staff:', stats.totalStaff || 0],
      ['Total Visitors Today:', stats.visitorsToday || 0],
      ['Active Incidents:', stats.activeIncidents || 0],
      ['Occupancy Rate:', `${stats.occupancyRate || 0}%`],
      [],
      ['Category Breakdown'],
      ['Under Trial:', stats.underTrial || 0],
      ['Convicted:', stats.convicted || 0],
      ['High Security:', stats.highSecurity || 0],
      ['Medium Security:', stats.mediumSecurity || 0],
      ['Low Security:', stats.lowSecurity || 0]
    ];
    
    const overviewWs = XLSX.utils.aoa_to_sheet(overviewData);
    overviewWs['!cols'] = [{ wch: 30 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(this.workbook, overviewWs, 'Overview');
    
    // Monthly Statistics Sheet
    if (stats.monthlyData) {
      const monthlyColumns: ExportColumn[] = [
        { header: 'Month', key: 'month', width: 15 },
        { header: 'New Admissions', key: 'admissions', width: 18 },
        { header: 'Releases', key: 'releases', width: 15 },
        { header: 'Incidents', key: 'incidents', width: 15 },
        { header: 'Medical Cases', key: 'medicalCases', width: 18 },
        { header: 'Visitors', key: 'visitors', width: 15 },
        { header: 'Rehab Programs', key: 'rehabPrograms', width: 18 }
      ];
      
      const monthlyWs = this.createWorksheet(stats.monthlyData, monthlyColumns);
      XLSX.utils.book_append_sheet(this.workbook, monthlyWs, 'Monthly Statistics');
    }
    
    const wbout = XLSX.write(this.workbook, { bookType: 'xlsx', type: 'array' });
    return new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  downloadExcel(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}_${format(new Date(), 'yyyyMMdd_HHmmss')}.xlsx`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export const excelExporter = new ExcelExporter();

export type {
  ExportColumn,
  ExportData
};
