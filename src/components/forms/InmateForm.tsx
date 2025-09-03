import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Calendar, Upload, User, Fingerprint, Camera } from 'lucide-react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';

const inmateSchema = z.object({
  // Personal Information
  firstName: z.string().min(2, 'First name is required'),
  middleName: z.string().optional(),
  lastName: z.string().min(2, 'Last name is required'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female', 'other']),
  nationality: z.string().min(1, 'Nationality is required'),
  religion: z.string().optional(),
  caste: z.string().optional(),
  maritalStatus: z.enum(['single', 'married', 'divorced', 'widowed']),
  
  // Identification
  aadharNumber: z.string().regex(/^\d{12}$/, 'Invalid Aadhar number'),
  panNumber: z.string().optional(),
  voterIdNumber: z.string().optional(),
  
  // Physical Description
  height: z.string().min(1, 'Height is required'),
  weight: z.string().min(1, 'Weight is required'),
  bloodGroup: z.string().min(1, 'Blood group is required'),
  identificationMarks: z.string().optional(),
  
  // Case Information
  caseNumber: z.string().min(1, 'Case number is required'),
  courtName: z.string().min(1, 'Court name is required'),
  sections: z.string().min(1, 'Sections are required'),
  policeStation: z.string().min(1, 'Police station is required'),
  crime: z.string().min(1, 'Crime details are required'),
  sentence: z.string().min(1, 'Sentence is required'),
  dateOfArrest: z.string().min(1, 'Date of arrest is required'),
  dateOfConviction: z.string().optional(),
  
  // Prison Details
  inmateNumber: z.string().min(1, 'Inmate number is required'),
  admissionDate: z.string().min(1, 'Admission date is required'),
  expectedReleaseDate: z.string().optional(),
  cellBlock: z.string().min(1, 'Cell block is required'),
  cellNumber: z.string().min(1, 'Cell number is required'),
  category: z.enum(['undertrial', 'convicted', 'detainee']),
  securityLevel: z.enum(['minimum', 'medium', 'maximum']),
  
  // Contact Information
  permanentAddress: z.string().min(1, 'Permanent address is required'),
  currentAddress: z.string().optional(),
  phoneNumber: z.string().optional(),
  emergencyContact: z.string().min(1, 'Emergency contact is required'),
  emergencyPhone: z.string().min(1, 'Emergency phone is required'),
  emergencyRelation: z.string().min(1, 'Relation is required'),
  
  // Medical Information
  medicalConditions: z.string().optional(),
  medications: z.string().optional(),
  allergies: z.string().optional(),
  disabilities: z.string().optional(),
  mentalHealthStatus: z.string().optional(),
  
  // Education & Skills
  educationLevel: z.string().optional(),
  occupation: z.string().optional(),
  skills: z.string().optional(),
  languages: z.string().optional(),
});

type InmateFormData = z.infer<typeof inmateSchema>;

interface InmateFormProps {
  onSubmit: (data: InmateFormData) => void;
  initialData?: Partial<InmateFormData>;
  mode?: 'create' | 'edit';
}

export function InmateForm({ onSubmit, initialData, mode = 'create' }: InmateFormProps) {
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<File | null>(null);
  const [fingerprints, setFingerprints] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<InmateFormData>({
    resolver: zodResolver(inmateSchema),
    defaultValues: initialData,
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setPhoto(e.target.files[0]);
      toast.success('Photo uploaded successfully');
    }
  };

  const handleFingerprintUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setFingerprints(e.target.files[0]);
      toast.success('Fingerprints uploaded successfully');
    }
  };

  const onFormSubmit = (data: InmateFormData) => {
    onSubmit(data);
    toast.success(mode === 'create' ? 'Inmate registered successfully' : 'Inmate updated successfully');
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="personal">Personal</TabsTrigger>
          <TabsTrigger value="identification">ID</TabsTrigger>
          <TabsTrigger value="case">Case</TabsTrigger>
          <TabsTrigger value="prison">Prison</TabsTrigger>
          <TabsTrigger value="contact">Contact</TabsTrigger>
          <TabsTrigger value="medical">Medical</TabsTrigger>
        </TabsList>

        <TabsContent value="personal">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Basic personal details of the inmate</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input id="firstName" {...register('firstName')} />
                  {errors.firstName && <p className="text-sm text-red-500">{errors.firstName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="middleName">Middle Name</Label>
                  <Input id="middleName" {...register('middleName')} />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input id="lastName" {...register('lastName')} />
                  {errors.lastName && <p className="text-sm text-red-500">{errors.lastName.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth *</Label>
                  <Input type="date" id="dateOfBirth" {...register('dateOfBirth')} />
                  {errors.dateOfBirth && <p className="text-sm text-red-500">{errors.dateOfBirth.message}</p>}
                </div>
                <div>
                  <Label htmlFor="gender">Gender *</Label>
                  <Select onValueChange={(value) => setValue('gender', value as any)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.gender && <p className="text-sm text-red-500">{errors.gender.message}</p>}
                </div>
                <div>
                  <Label htmlFor="maritalStatus">Marital Status *</Label>
                  <Select onValueChange={(value) => setValue('maritalStatus', value as any)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="married">Married</SelectItem>
                      <SelectItem value="divorced">Divorced</SelectItem>
                      <SelectItem value="widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.maritalStatus && <p className="text-sm text-red-500">{errors.maritalStatus.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="nationality">Nationality *</Label>
                  <Input id="nationality" {...register('nationality')} placeholder="Indian" />
                  {errors.nationality && <p className="text-sm text-red-500">{errors.nationality.message}</p>}
                </div>
                <div>
                  <Label htmlFor="religion">Religion</Label>
                  <Input id="religion" {...register('religion')} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="photo">Photo</Label>
                  <div className="flex gap-2">
                    <Input
                      id="photo"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" size="icon">
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="fingerprints">Fingerprints</Label>
                  <div className="flex gap-2">
                    <Input
                      id="fingerprints"
                      type="file"
                      accept="image/*"
                      onChange={handleFingerprintUpload}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" size="icon">
                      <Fingerprint className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="identification">
          <Card>
            <CardHeader>
              <CardTitle>Identification Details</CardTitle>
              <CardDescription>Government ID and physical description</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="aadharNumber">Aadhar Number *</Label>
                  <Input id="aadharNumber" {...register('aadharNumber')} placeholder="123456789012" maxLength={12} />
                  {errors.aadharNumber && <p className="text-sm text-red-500">{errors.aadharNumber.message}</p>}
                </div>
                <div>
                  <Label htmlFor="panNumber">PAN Number</Label>
                  <Input id="panNumber" {...register('panNumber')} placeholder="ABCDE1234F" />
                </div>
                <div>
                  <Label htmlFor="voterIdNumber">Voter ID</Label>
                  <Input id="voterIdNumber" {...register('voterIdNumber')} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="height">Height (cm) *</Label>
                  <Input id="height" {...register('height')} type="number" placeholder="170" />
                  {errors.height && <p className="text-sm text-red-500">{errors.height.message}</p>}
                </div>
                <div>
                  <Label htmlFor="weight">Weight (kg) *</Label>
                  <Input id="weight" {...register('weight')} type="number" placeholder="65" />
                  {errors.weight && <p className="text-sm text-red-500">{errors.weight.message}</p>}
                </div>
                <div>
                  <Label htmlFor="bloodGroup">Blood Group *</Label>
                  <Select onValueChange={(value) => setValue('bloodGroup', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.bloodGroup && <p className="text-sm text-red-500">{errors.bloodGroup.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="identificationMarks">Identification Marks</Label>
                <Textarea
                  id="identificationMarks"
                  {...register('identificationMarks')}
                  placeholder="Scars, tattoos, birthmarks, etc."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="case">
          <Card>
            <CardHeader>
              <CardTitle>Case Information</CardTitle>
              <CardDescription>Legal case and crime details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="caseNumber">Case Number *</Label>
                  <Input id="caseNumber" {...register('caseNumber')} placeholder="CR/2024/001" />
                  {errors.caseNumber && <p className="text-sm text-red-500">{errors.caseNumber.message}</p>}
                </div>
                <div>
                  <Label htmlFor="courtName">Court Name *</Label>
                  <Input id="courtName" {...register('courtName')} placeholder="District Court, Mumbai" />
                  {errors.courtName && <p className="text-sm text-red-500">{errors.courtName.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="sections">IPC Sections *</Label>
                  <Input id="sections" {...register('sections')} placeholder="302, 307, 120B" />
                  {errors.sections && <p className="text-sm text-red-500">{errors.sections.message}</p>}
                </div>
                <div>
                  <Label htmlFor="policeStation">Police Station *</Label>
                  <Input id="policeStation" {...register('policeStation')} />
                  {errors.policeStation && <p className="text-sm text-red-500">{errors.policeStation.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="crime">Crime Details *</Label>
                <Textarea
                  id="crime"
                  {...register('crime')}
                  placeholder="Description of the crime"
                  rows={3}
                />
                {errors.crime && <p className="text-sm text-red-500">{errors.crime.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="sentence">Sentence *</Label>
                  <Input id="sentence" {...register('sentence')} placeholder="5 years" />
                  {errors.sentence && <p className="text-sm text-red-500">{errors.sentence.message}</p>}
                </div>
                <div>
                  <Label htmlFor="dateOfArrest">Date of Arrest *</Label>
                  <Input type="date" id="dateOfArrest" {...register('dateOfArrest')} />
                  {errors.dateOfArrest && <p className="text-sm text-red-500">{errors.dateOfArrest.message}</p>}
                </div>
                <div>
                  <Label htmlFor="dateOfConviction">Date of Conviction</Label>
                  <Input type="date" id="dateOfConviction" {...register('dateOfConviction')} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="prison">
          <Card>
            <CardHeader>
              <CardTitle>Prison Details</CardTitle>
              <CardDescription>Incarceration and cell information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="inmateNumber">Inmate Number *</Label>
                  <Input id="inmateNumber" {...register('inmateNumber')} placeholder="MH/2024/001" />
                  {errors.inmateNumber && <p className="text-sm text-red-500">{errors.inmateNumber.message}</p>}
                </div>
                <div>
                  <Label htmlFor="admissionDate">Admission Date *</Label>
                  <Input type="date" id="admissionDate" {...register('admissionDate')} />
                  {errors.admissionDate && <p className="text-sm text-red-500">{errors.admissionDate.message}</p>}
                </div>
                <div>
                  <Label htmlFor="expectedReleaseDate">Expected Release Date</Label>
                  <Input type="date" id="expectedReleaseDate" {...register('expectedReleaseDate')} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="cellBlock">Cell Block *</Label>
                  <Select onValueChange={(value) => setValue('cellBlock', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select block" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A">Block A - High Security</SelectItem>
                      <SelectItem value="B">Block B - Medium Security</SelectItem>
                      <SelectItem value="C">Block C - Low Security</SelectItem>
                      <SelectItem value="D">Block D - Women's Ward</SelectItem>
                      <SelectItem value="E">Block E - Juvenile</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.cellBlock && <p className="text-sm text-red-500">{errors.cellBlock.message}</p>}
                </div>
                <div>
                  <Label htmlFor="cellNumber">Cell Number *</Label>
                  <Input id="cellNumber" {...register('cellNumber')} placeholder="A-101" />
                  {errors.cellNumber && <p className="text-sm text-red-500">{errors.cellNumber.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select onValueChange={(value) => setValue('category', value as any)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="undertrial">Under Trial</SelectItem>
                      <SelectItem value="convicted">Convicted</SelectItem>
                      <SelectItem value="detainee">Detainee</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.category && <p className="text-sm text-red-500">{errors.category.message}</p>}
                </div>
                <div>
                  <Label htmlFor="securityLevel">Security Level *</Label>
                  <Select onValueChange={(value) => setValue('securityLevel', value as any)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minimum">Minimum</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="maximum">Maximum</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.securityLevel && <p className="text-sm text-red-500">{errors.securityLevel.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
              <CardDescription>Address and emergency contacts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="permanentAddress">Permanent Address *</Label>
                <Textarea
                  id="permanentAddress"
                  {...register('permanentAddress')}
                  placeholder="Complete address with pin code"
                  rows={3}
                />
                {errors.permanentAddress && <p className="text-sm text-red-500">{errors.permanentAddress.message}</p>}
              </div>

              <div>
                <Label htmlFor="currentAddress">Current Address</Label>
                <Textarea
                  id="currentAddress"
                  {...register('currentAddress')}
                  placeholder="If different from permanent address"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="emergencyContact">Emergency Contact Name *</Label>
                  <Input id="emergencyContact" {...register('emergencyContact')} />
                  {errors.emergencyContact && <p className="text-sm text-red-500">{errors.emergencyContact.message}</p>}
                </div>
                <div>
                  <Label htmlFor="emergencyPhone">Emergency Phone *</Label>
                  <Input id="emergencyPhone" {...register('emergencyPhone')} placeholder="+91 9876543210" />
                  {errors.emergencyPhone && <p className="text-sm text-red-500">{errors.emergencyPhone.message}</p>}
                </div>
                <div>
                  <Label htmlFor="emergencyRelation">Relation *</Label>
                  <Input id="emergencyRelation" {...register('emergencyRelation')} placeholder="Father/Mother/Spouse" />
                  {errors.emergencyRelation && <p className="text-sm text-red-500">{errors.emergencyRelation.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medical">
          <Card>
            <CardHeader>
              <CardTitle>Medical Information</CardTitle>
              <CardDescription>Health conditions and medical history</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="medicalConditions">Medical Conditions</Label>
                <Textarea
                  id="medicalConditions"
                  {...register('medicalConditions')}
                  placeholder="List any chronic conditions, diseases"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="medications">Current Medications</Label>
                <Textarea
                  id="medications"
                  {...register('medications')}
                  placeholder="List all current medications"
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="allergies">Allergies</Label>
                <Textarea
                  id="allergies"
                  {...register('allergies')}
                  placeholder="Food, drug, or other allergies"
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="disabilities">Disabilities</Label>
                <Textarea
                  id="disabilities"
                  {...register('disabilities')}
                  placeholder="Physical or mental disabilities"
                  rows={2}
                />
              </div>

              <div>
                <Label htmlFor="mentalHealthStatus">Mental Health Status</Label>
                <Textarea
                  id="mentalHealthStatus"
                  {...register('mentalHealthStatus')}
                  placeholder="Any mental health conditions or concerns"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline">Cancel</Button>
        <Button type="submit">
          {mode === 'create' ? 'Register Inmate' : 'Update Inmate'}
        </Button>
      </div>
    </form>
  );
}
