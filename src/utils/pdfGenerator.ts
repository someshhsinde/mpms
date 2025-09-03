import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { format } from 'date-fns';

interface ReportData {
  title: string;
  subtitle?: string;
  content: any;
  author?: string;
  department?: string;
}

interface InmateReportData {
  personalInfo: {
    name: string;
    inmateId: string;
    age: number;
    gender: string;
    category: string;
    photo?: string;
  };
  caseInfo: {
    caseNumber: string;
    charges: string;
    sentence: string;
    dateOfAdmission: string;
    expectedRelease: string;
  };
  behavior: {
    incidents: number;
    goodBehavior: boolean;
    privileges: string[];
  };
  medical: {
    bloodGroup: string;
    conditions: string[];
    medications: string[];
    lastCheckup: string;
  };
  rehabilitation: {
    programs: string[];
    skills: string[];
    education: string;
  };
}

interface VisitorLogData {
  date: string;
  visitors: Array<{
    name: string;
    idNumber: string;
    inmateVisited: string;
    timeIn: string;
    timeOut: string;
    purpose: string;
  }>;
}

interface IncidentReportData {
  incidentId: string;
  date: string;
  time: string;
  type: string;
  severity: string;
  location: string;
  description: string;
  involvedParties: Array<{
    name: string;
    role: string;
    injuries?: string;
  }>;
  actions: string[];
  reportedBy: string;
  status: string;
}

class PDFGenerator {
  private doc: jsPDF;

  constructor() {
    this.doc = new jsPDF();
  }

  private addHeader(title: string, subtitle?: string) {
    // Add prison logo/header
    this.doc.setFontSize(20);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Maharashtra State Prison Department', 105, 20, { align: 'center' });
    
    this.doc.setFontSize(16);
    this.doc.text(title, 105, 35, { align: 'center' });
    
    if (subtitle) {
      this.doc.setFontSize(12);
      this.doc.setFont('helvetica', 'normal');
      this.doc.text(subtitle, 105, 45, { align: 'center' });
    }
    
    // Add date and time
    this.doc.setFontSize(10);
    this.doc.text(`Generated: ${format(new Date(), 'dd/MM/yyyy HH:mm')}`, 10, 60);
    
    // Add separator line
    this.doc.line(10, 65, 200, 65);
  }

  private addFooter(pageNumber: number) {
    this.doc.setFontSize(10);
    this.doc.text(`Page ${pageNumber}`, 105, 285, { align: 'center' });
    this.doc.text('Confidential - Maharashtra Prison Department', 10, 285);
  }

  generateInmateReport(data: InmateReportData): Blob {
    this.doc = new jsPDF();
    this.addHeader('Inmate Report', `ID: ${data.personalInfo.inmateId}`);
    
    let yPos = 75;
    
    // Personal Information Section
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Personal Information', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Name: ${data.personalInfo.name}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Age: ${data.personalInfo.age} | Gender: ${data.personalInfo.gender}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Category: ${data.personalInfo.category}`, 10, yPos);
    yPos += 15;
    
    // Case Information Section
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Case Information', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Case Number: ${data.caseInfo.caseNumber}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Charges: ${data.caseInfo.charges}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Sentence: ${data.caseInfo.sentence}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Admission Date: ${data.caseInfo.dateOfAdmission}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Expected Release: ${data.caseInfo.expectedRelease}`, 10, yPos);
    yPos += 15;
    
    // Behavior Section
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Behavior Record', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Incidents: ${data.behavior.incidents}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Good Behavior: ${data.behavior.goodBehavior ? 'Yes' : 'No'}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Privileges: ${data.behavior.privileges.join(', ')}`, 10, yPos);
    yPos += 15;
    
    // Medical Information
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Medical Information', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Blood Group: ${data.medical.bloodGroup}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Conditions: ${data.medical.conditions.join(', ') || 'None'}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Medications: ${data.medical.medications.join(', ') || 'None'}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Last Checkup: ${data.medical.lastCheckup}`, 10, yPos);
    
    this.addFooter(1);
    
    return this.doc.output('blob');
  }

  generateVisitorLog(data: VisitorLogData): Blob {
    this.doc = new jsPDF();
    this.addHeader('Visitor Log Report', `Date: ${data.date}`);
    
    let yPos = 75;
    
    // Table headers
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Name', 10, yPos);
    this.doc.text('ID Number', 50, yPos);
    this.doc.text('Inmate', 90, yPos);
    this.doc.text('Time In', 125, yPos);
    this.doc.text('Time Out', 150, yPos);
    this.doc.text('Purpose', 175, yPos);
    
    yPos += 5;
    this.doc.line(10, yPos, 200, yPos);
    yPos += 7;
    
    // Table data
    this.doc.setFont('helvetica', 'normal');
    this.doc.setFontSize(10);
    
    data.visitors.forEach((visitor, index) => {
      if (yPos > 260) {
        this.addFooter(this.doc.getNumberOfPages());
        this.doc.addPage();
        yPos = 20;
      }
      
      this.doc.text(visitor.name.substring(0, 15), 10, yPos);
      this.doc.text(visitor.idNumber, 50, yPos);
      this.doc.text(visitor.inmateVisited.substring(0, 15), 90, yPos);
      this.doc.text(visitor.timeIn, 125, yPos);
      this.doc.text(visitor.timeOut, 150, yPos);
      this.doc.text(visitor.purpose.substring(0, 15), 175, yPos);
      
      yPos += 8;
    });
    
    // Summary
    yPos += 10;
    this.doc.setFont('helvetica', 'bold');
    this.doc.text(`Total Visitors: ${data.visitors.length}`, 10, yPos);
    
    this.addFooter(this.doc.getNumberOfPages());
    
    return this.doc.output('blob');
  }

  generateIncidentReport(data: IncidentReportData): Blob {
    this.doc = new jsPDF();
    this.addHeader('Incident Report', `ID: ${data.incidentId}`);
    
    let yPos = 75;
    
    // Incident Details
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Incident Details', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Date: ${data.date} | Time: ${data.time}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Type: ${data.type}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Severity: ${data.severity}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Location: ${data.location}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Status: ${data.status}`, 10, yPos);
    yPos += 15;
    
    // Description
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Description', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    const lines = this.doc.splitTextToSize(data.description, 180);
    lines.forEach((line: string) => {
      this.doc.text(line, 10, yPos);
      yPos += 7;
    });
    yPos += 10;
    
    // Involved Parties
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Involved Parties', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    data.involvedParties.forEach(party => {
      this.doc.text(`• ${party.name} (${party.role})`, 15, yPos);
      if (party.injuries) {
        yPos += 5;
        this.doc.text(`  Injuries: ${party.injuries}`, 20, yPos);
      }
      yPos += 7;
    });
    yPos += 10;
    
    // Actions Taken
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Actions Taken', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    data.actions.forEach(action => {
      this.doc.text(`• ${action}`, 15, yPos);
      yPos += 7;
    });
    
    yPos += 10;
    this.doc.text(`Reported By: ${data.reportedBy}`, 10, yPos);
    
    this.addFooter(1);
    
    return this.doc.output('blob');
  }

  async generateFromHTML(element: HTMLElement, title: string): Promise<Blob> {
    const canvas = await html2canvas(element, {
      scale: 2,
      logging: false,
      useCORS: true
    });
    
    const imgData = canvas.toDataURL('image/png');
    const imgWidth = 210;
    const pageHeight = 295;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    
    this.doc = new jsPDF('p', 'mm', 'a4');
    let position = 0;
    
    this.doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
    
    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      this.doc.addPage();
      this.doc.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }
    
    return this.doc.output('blob');
  }

  exportStatisticsReport(stats: any): Blob {
    this.doc = new jsPDF();
    this.addHeader('Statistics Report', 'Maharashtra Prison Management System');
    
    let yPos = 75;
    
    // Overview Section
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Overview', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Total Inmates: ${stats.totalInmates || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Total Staff: ${stats.totalStaff || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Visitors Today: ${stats.visitorsToday || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Active Incidents: ${stats.activeIncidents || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Occupancy Rate: ${stats.occupancyRate || 0}%`, 10, yPos);
    yPos += 15;
    
    // Category Breakdown
    this.doc.setFontSize(14);
    this.doc.setFont('helvetica', 'bold');
    this.doc.text('Category Breakdown', 10, yPos);
    yPos += 10;
    
    this.doc.setFontSize(11);
    this.doc.setFont('helvetica', 'normal');
    this.doc.text(`Under Trial: ${stats.underTrial || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Convicted: ${stats.convicted || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`High Security: ${stats.highSecurity || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Medium Security: ${stats.mediumSecurity || 0}`, 10, yPos);
    yPos += 7;
    this.doc.text(`Low Security: ${stats.lowSecurity || 0}`, 10, yPos);
    
    this.addFooter(1);
    
    return this.doc.output('blob');
  }

  downloadPDF(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}_${format(new Date(), 'yyyyMMdd_HHmmss')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

export const pdfGenerator = new PDFGenerator();

export type {
  ReportData,
  InmateReportData,
  VisitorLogData,
  IncidentReportData
};
