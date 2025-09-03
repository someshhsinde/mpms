import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { 
  AlertTriangle, 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  Camera,
  FileText,
  Shield,
  AlertCircle
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';

const incidentSchema = z.object({
  // Basic Information
  incidentId: z.string().optional(),
  reportedBy: z.string().min(1, 'Reporter name is required'),
  reporterRole: z.enum(['guard', 'officer', 'supervisor', 'medical', 'admin']),
  reportDate: z.string().min(1, 'Report date is required'),
  reportTime: z.string().min(1, 'Report time is required'),
  
  // Incident Details
  incidentDate: z.string().min(1, 'Incident date is required'),
  incidentTime: z.string().min(1, 'Incident time is required'),
  incidentType: z.enum([
    'fight', 'assault', 'contraband', 'escape', 'medical', 
    'riot', 'self-harm', 'property-damage', 'threat', 'other'
  ]),
  incidentLocation: z.string().min(1, 'Location is required'),
  cellBlock: z.string().optional(),
  specificLocation: z.string().min(1, 'Specific location is required'),
  
  // Severity & Status
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  status: z.enum(['reported', 'investigating', 'resolved', 'escalated', 'closed']),
  immediateAction: z.string().min(1, 'Immediate action taken is required'),
  
  // Involved Parties
  inmatesInvolved: z.array(z.object({
    inmateId: z.string(),
    inmateName: z.string(),
    role: z.enum(['victim', 'aggressor', 'witness', 'bystander'])
  })).min(1, 'At least one person must be involved'),
  
  staffInvolved: z.array(z.object({
    staffId: z.string(),
    staffName: z.string(),
    role: z.enum(['responder', 'witness', 'involved'])
  })).optional(),
  
  // Detailed Description
  incidentDescription: z.string().min(10, 'Detailed description is required'),
  injuries: z.string().optional(),
  propertyDamage: z.string().optional(),
  weaponsInvolved: z.string().optional(),
  
  // Evidence
  evidenceCollected: z.boolean().default(false),
  evidenceDetails: z.string().optional(),
  cctvFootage: z.boolean().default(false),
  cctvCameras: z.string().optional(),
  photographs: z.boolean().default(false),
  photographDetails: z.string().optional(),
  witnessStatements: z.boolean().default(false),
  
  // Medical Response
  medicalRequired: z.boolean().default(false),
  medicalResponse: z.string().optional(),
  hospitalization: z.boolean().default(false),
  
  // Security Response
  lockdownInitiated: z.boolean().default(false),
  additionalSecurity: z.boolean().default(false),
  policeNotified: z.boolean().default(false),
  policeReportNumber: z.string().optional(),
  
  // Follow-up Actions
  disciplinaryAction: z.boolean().default(false),
  disciplinaryDetails: z.string().optional(),
  transferRequired: z.boolean().default(false),
  investigationRequired: z.boolean().default(false),
  
  // Recommendations
  recommendations: z.string().optional(),
  preventiveMeasures: z.string().optional(),
});

type IncidentFormData = z.infer<typeof incidentSchema>;

interface IncidentFormProps {
  onSubmit: (data: IncidentFormData) => void;
  initialData?: Partial<IncidentFormData>;
  mode?: 'create' | 'edit';
}

export function IncidentForm({ onSubmit, initialData, mode = 'create' }: IncidentFormProps) {
  const { t } = useTranslation();
  const [inmatesInvolved, setInmatesInvolved] = useState<any[]>([
    { inmateId: '', inmateName: '', role: 'victim' }
  ]);
  const [staffInvolved, setStaffInvolved] = useState<any[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<IncidentFormData>({
    resolver: zodResolver(incidentSchema),
    defaultValues: {
      ...initialData,
      status: 'reported',
      inmatesInvolved: inmatesInvolved,
    },
  });

  const severity = watch('severity');
  const incidentType = watch('incidentType');
  const medicalRequired = watch('medicalRequired');
  const lockdownInitiated = watch('lockdownInitiated');
  const policeNotified = watch('policeNotified');

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'warning';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const addInmateInvolved = () => {
    const newInmate = { inmateId: '', inmateName: '', role: 'witness' };
    setInmatesInvolved([...inmatesInvolved, newInmate]);
  };

  const addStaffInvolved = () => {
    const newStaff = { staffId: '', staffName: '', role: 'responder' };
    setStaffInvolved([...staffInvolved, newStaff]);
  };

  const onFormSubmit = (data: IncidentFormData) => {
    data.inmatesInvolved = inmatesInvolved.filter(i => i.inmateId && i.inmateName);
    data.staffInvolved = staffInvolved.filter(s => s.staffId && s.staffName);
    
    onSubmit(data);
    toast.success('Incident report submitted successfully');
    
    if (data.severity === 'critical') {
      toast.warning('Critical incident - Escalation protocol initiated');
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Alert for Critical Incidents */}
      {severity === 'critical' && (
        <Alert className="border-red-500 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-red-800">
            <strong>CRITICAL INCIDENT:</strong> This report will trigger immediate escalation protocols.
            Senior management and emergency response teams will be notified.
          </AlertDescription>
        </Alert>
      )}

      {/* Reporter Information */}
      <Card>
        <CardHeader>
          <CardTitle>Reporter Information</CardTitle>
          <CardDescription>Details of the person reporting the incident</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="reportedBy">Reported By *</Label>
              <Input id="reportedBy" {...register('reportedBy')} />
              {errors.reportedBy && <p className="text-sm text-red-500">{errors.reportedBy.message}</p>}
            </div>
            <div>
              <Label htmlFor="reporterRole">Reporter Role *</Label>
              <Select onValueChange={(value) => setValue('reporterRole', value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="guard">Security Guard</SelectItem>
                  <SelectItem value="officer">Correctional Officer</SelectItem>
                  <SelectItem value="supervisor">Supervisor</SelectItem>
                  <SelectItem value="medical">Medical Staff</SelectItem>
                  <SelectItem value="admin">Administrator</SelectItem>
                </SelectContent>
              </Select>
              {errors.reporterRole && <p className="text-sm text-red-500">{errors.reporterRole.message}</p>}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="reportDate">Report Date *</Label>
              <Input type="date" id="reportDate" {...register('reportDate')} />
              {errors.reportDate && <p className="text-sm text-red-500">{errors.reportDate.message}</p>}
            </div>
            <div>
              <Label htmlFor="reportTime">Report Time *</Label>
              <Input type="time" id="reportTime" {...register('reportTime')} />
              {errors.reportTime && <p className="text-sm text-red-500">{errors.reportTime.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Incident Details */}
      <Card>
        <CardHeader>
          <CardTitle>Incident Details</CardTitle>
          <CardDescription>Comprehensive information about the incident</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="incidentDate">Incident Date *</Label>
              <Input type="date" id="incidentDate" {...register('incidentDate')} />
              {errors.incidentDate && <p className="text-sm text-red-500">{errors.incidentDate.message}</p>}
            </div>
            <div>
              <Label htmlFor="incidentTime">Incident Time *</Label>
              <Input type="time" id="incidentTime" {...register('incidentTime')} />
              {errors.incidentTime && <p className="text-sm text-red-500">{errors.incidentTime.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="incidentType">Incident Type *</Label>
              <Select onValueChange={(value) => setValue('incidentType', value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fight">Fight/Altercation</SelectItem>
                  <SelectItem value="assault">Assault</SelectItem>
                  <SelectItem value="contraband">Contraband Found</SelectItem>
                  <SelectItem value="escape">Escape Attempt</SelectItem>
                  <SelectItem value="medical">Medical Emergency</SelectItem>
                  <SelectItem value="riot">Riot/Group Disturbance</SelectItem>
                  <SelectItem value="self-harm">Self Harm</SelectItem>
                  <SelectItem value="property-damage">Property Damage</SelectItem>
                  <SelectItem value="threat">Threat</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.incidentType && <p className="text-sm text-red-500">{errors.incidentType.message}</p>}
            </div>
            <div>
              <Label htmlFor="severity">Severity Level *</Label>
              <Select onValueChange={(value) => setValue('severity', value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low - Minor incident</SelectItem>
                  <SelectItem value="medium">Medium - Moderate concern</SelectItem>
                  <SelectItem value="high">High - Serious incident</SelectItem>
                  <SelectItem value="critical">Critical - Emergency response required</SelectItem>
                </SelectContent>
              </Select>
              {errors.severity && <p className="text-sm text-red-500">{errors.severity.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="incidentLocation">Location Type *</Label>
              <Select onValueChange={(value) => setValue('incidentLocation', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="cell">Cell</SelectItem>
                  <SelectItem value="corridor">Corridor</SelectItem>
                  <SelectItem value="yard">Exercise Yard</SelectItem>
                  <SelectItem value="cafeteria">Cafeteria</SelectItem>
                  <SelectItem value="workshop">Workshop</SelectItem>
                  <SelectItem value="medical">Medical Unit</SelectItem>
                  <SelectItem value="visiting">Visiting Area</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.incidentLocation && <p className="text-sm text-red-500">{errors.incidentLocation.message}</p>}
            </div>
            <div>
              <Label htmlFor="cellBlock">Cell Block</Label>
              <Input id="cellBlock" {...register('cellBlock')} placeholder="e.g., Block A" />
            </div>
            <div>
              <Label htmlFor="specificLocation">Specific Location *</Label>
              <Input id="specificLocation" {...register('specificLocation')} placeholder="e.g., Cell A-102" />
              {errors.specificLocation && <p className="text-sm text-red-500">{errors.specificLocation.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="incidentDescription">Incident Description *</Label>
            <Textarea
              id="incidentDescription"
              {...register('incidentDescription')}
              placeholder="Provide a detailed description of what happened..."
              rows={4}
              className="font-mono"
            />
            {errors.incidentDescription && <p className="text-sm text-red-500">{errors.incidentDescription.message}</p>}
          </div>

          <div>
            <Label htmlFor="immediateAction">Immediate Action Taken *</Label>
            <Textarea
              id="immediateAction"
              {...register('immediateAction')}
              placeholder="Describe the immediate response and actions taken..."
              rows={3}
            />
            {errors.immediateAction && <p className="text-sm text-red-500">{errors.immediateAction.message}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Involved Parties */}
      <Card>
        <CardHeader>
          <CardTitle>Involved Parties</CardTitle>
          <CardDescription>Inmates and staff involved in the incident</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Inmates Involved *</Label>
            {inmatesInvolved.map((inmate, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                <Input
                  placeholder="Inmate ID"
                  value={inmate.inmateId}
                  onChange={(e) => {
                    const updated = [...inmatesInvolved];
                    updated[index].inmateId = e.target.value;
                    setInmatesInvolved(updated);
                  }}
                />
                <Input
                  placeholder="Inmate Name"
                  value={inmate.inmateName}
                  onChange={(e) => {
                    const updated = [...inmatesInvolved];
                    updated[index].inmateName = e.target.value;
                    setInmatesInvolved(updated);
                  }}
                />
                <Select
                  value={inmate.role}
                  onValueChange={(value) => {
                    const updated = [...inmatesInvolved];
                    updated[index].role = value;
                    setInmatesInvolved(updated);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="victim">Victim</SelectItem>
                    <SelectItem value="aggressor">Aggressor</SelectItem>
                    <SelectItem value="witness">Witness</SelectItem>
                    <SelectItem value="bystander">Bystander</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addInmateInvolved}>
              Add Another Inmate
            </Button>
          </div>

          <div>
            <Label>Staff Involved</Label>
            {staffInvolved.map((staff, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2 mb-2">
                <Input
                  placeholder="Staff ID"
                  value={staff.staffId}
                  onChange={(e) => {
                    const updated = [...staffInvolved];
                    updated[index].staffId = e.target.value;
                    setStaffInvolved(updated);
                  }}
                />
                <Input
                  placeholder="Staff Name"
                  value={staff.staffName}
                  onChange={(e) => {
                    const updated = [...staffInvolved];
                    updated[index].staffName = e.target.value;
                    setStaffInvolved(updated);
                  }}
                />
                <Select
                  value={staff.role}
                  onValueChange={(value) => {
                    const updated = [...staffInvolved];
                    updated[index].role = value;
                    setStaffInvolved(updated);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="responder">First Responder</SelectItem>
                    <SelectItem value="witness">Witness</SelectItem>
                    <SelectItem value="involved">Involved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addStaffInvolved}>
              Add Staff Member
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Injuries & Damage */}
      <Card>
        <CardHeader>
          <CardTitle>Injuries & Damage</CardTitle>
          <CardDescription>Details of any injuries or property damage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="injuries">Injuries Sustained</Label>
            <Textarea
              id="injuries"
              {...register('injuries')}
              placeholder="Describe any injuries, who was injured, and severity..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="propertyDamage">Property Damage</Label>
            <Textarea
              id="propertyDamage"
              {...register('propertyDamage')}
              placeholder="Describe any damage to property or facilities..."
              rows={2}
            />
          </div>

          <div>
            <Label htmlFor="weaponsInvolved">Weapons/Objects Used</Label>
            <Input
              id="weaponsInvolved"
              {...register('weaponsInvolved')}
              placeholder="List any weapons or objects used in the incident"
            />
          </div>
        </CardContent>
      </Card>

      {/* Evidence */}
      <Card>
        <CardHeader>
          <CardTitle>Evidence Collection</CardTitle>
          <CardDescription>Documentation and evidence gathered</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="evidenceCollected" 
                {...register('evidenceCollected')}
              />
              <Label htmlFor="evidenceCollected">Physical Evidence Collected</Label>
            </div>
            {watch('evidenceCollected') && (
              <Textarea
                {...register('evidenceDetails')}
                placeholder="Describe evidence collected..."
                rows={2}
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="cctvFootage" 
                {...register('cctvFootage')}
              />
              <Label htmlFor="cctvFootage">CCTV Footage Available</Label>
            </div>
            {watch('cctvFootage') && (
              <Input
                {...register('cctvCameras')}
                placeholder="Camera numbers/locations"
              />
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="photographs" 
                {...register('photographs')}
              />
              <Label htmlFor="photographs">Photographs Taken</Label>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox 
              id="witnessStatements" 
              {...register('witnessStatements')}
            />
            <Label htmlFor="witnessStatements">Witness Statements Collected</Label>
          </div>
        </CardContent>
      </Card>

      {/* Response Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Response Actions</CardTitle>
          <CardDescription>Medical and security response measures</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="medicalRequired" 
                {...register('medicalRequired')}
              />
              <Label htmlFor="medicalRequired">Medical Response Required</Label>
            </div>
            {medicalRequired && (
              <>
                <Textarea
                  {...register('medicalResponse')}
                  placeholder="Describe medical response and treatment provided..."
                  rows={2}
                />
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="hospitalization" 
                    {...register('hospitalization')}
                  />
                  <Label htmlFor="hospitalization">Hospitalization Required</Label>
                </div>
              </>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="lockdownInitiated" 
                {...register('lockdownInitiated')}
              />
              <Label htmlFor="lockdownInitiated">Lockdown Initiated</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="additionalSecurity" 
                {...register('additionalSecurity')}
              />
              <Label htmlFor="additionalSecurity">Additional Security Deployed</Label>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="policeNotified" 
                {...register('policeNotified')}
              />
              <Label htmlFor="policeNotified">Police Notified</Label>
            </div>
            {policeNotified && (
              <Input
                {...register('policeReportNumber')}
                placeholder="Police report/FIR number"
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Follow-up Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Follow-up Actions</CardTitle>
          <CardDescription>Required follow-up and preventive measures</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="disciplinaryAction" 
                {...register('disciplinaryAction')}
              />
              <Label htmlFor="disciplinaryAction">Disciplinary Action Required</Label>
            </div>
            {watch('disciplinaryAction') && (
              <Textarea
                {...register('disciplinaryDetails')}
                placeholder="Describe disciplinary measures..."
                rows={2}
              />
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="transferRequired" 
                {...register('transferRequired')}
              />
              <Label htmlFor="transferRequired">Inmate Transfer Required</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="investigationRequired" 
                {...register('investigationRequired')}
              />
              <Label htmlFor="investigationRequired">Further Investigation Required</Label>
            </div>
          </div>

          <div>
            <Label htmlFor="recommendations">Recommendations</Label>
            <Textarea
              id="recommendations"
              {...register('recommendations')}
              placeholder="Recommendations to prevent similar incidents..."
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="preventiveMeasures">Preventive Measures</Label>
            <Textarea
              id="preventiveMeasures"
              {...register('preventiveMeasures')}
              placeholder="Immediate preventive measures to be implemented..."
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          {severity && (
            <Badge variant={getSeverityColor(severity)}>
              {severity.toUpperCase()} SEVERITY
            </Badge>
          )}
          {lockdownInitiated && (
            <Badge variant="destructive">LOCKDOWN ACTIVE</Badge>
          )}
        </div>
        <div className="flex gap-4">
          <Button type="button" variant="outline">Save as Draft</Button>
          <Button type="submit">
            {mode === 'create' ? 'Submit Report' : 'Update Report'}
          </Button>
        </div>
      </div>
    </form>
  );
}
