import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Camera, Upload, User, Calendar, Clock, Search } from 'lucide-react';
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

const visitorSchema = z.object({
  // Visitor Information
  visitorName: z.string().min(2, 'Visitor name is required'),
  visitorAge: z.string().min(1, 'Age is required'),
  visitorGender: z.enum(['male', 'female', 'other']),
  visitorAddress: z.string().min(1, 'Address is required'),
  visitorCity: z.string().min(1, 'City is required'),
  visitorState: z.string().min(1, 'State is required'),
  visitorPincode: z.string().regex(/^\d{6}$/, 'Invalid pincode'),
  visitorPhone: z.string().regex(/^\d{10}$/, 'Invalid phone number'),
  visitorEmail: z.string().email().optional().or(z.literal('')),
  
  // ID Verification
  idType: z.enum(['aadhar', 'pan', 'voter', 'passport', 'driving']),
  idNumber: z.string().min(1, 'ID number is required'),
  idVerified: z.boolean().default(false),
  
  // Inmate Information
  inmateId: z.string().min(1, 'Inmate ID is required'),
  inmateName: z.string().min(1, 'Inmate name is required'),
  relationship: z.string().min(1, 'Relationship is required'),
  
  // Visit Details
  visitDate: z.string().min(1, 'Visit date is required'),
  visitTime: z.string().min(1, 'Visit time is required'),
  visitPurpose: z.enum(['personal', 'legal', 'official', 'medical', 'other']),
  visitPurposeDetails: z.string().optional(),
  visitDuration: z.string().min(1, 'Duration is required'),
  
  // Items Carried
  itemsCarried: z.string().optional(),
  itemsDeposited: z.string().optional(),
  
  // Security Check
  securityCleared: z.boolean().default(false),
  securityRemarks: z.string().optional(),
  
  // Additional Information
  frequentVisitor: z.boolean().default(false),
  blacklisted: z.boolean().default(false),
  specialPermission: z.boolean().default(false),
  permissionDetails: z.string().optional(),
  
  // Consent
  consentPhotography: z.boolean().default(false),
  consentRules: z.boolean().default(false),
  consentSearch: z.boolean().default(false),
});

type VisitorFormData = z.infer<typeof visitorSchema>;

interface VisitorFormProps {
  onSubmit: (data: VisitorFormData) => void;
  initialData?: Partial<VisitorFormData>;
  mode?: 'register' | 'edit';
}

export function VisitorForm({ onSubmit, initialData, mode = 'register' }: VisitorFormProps) {
  const { t } = useTranslation();
  const [photo, setPhoto] = useState<File | null>(null);
  const [idProof, setIdProof] = useState<File | null>(null);
  const [searchingInmate, setSearchingInmate] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<VisitorFormData>({
    resolver: zodResolver(visitorSchema),
    defaultValues: initialData,
  });

  const visitPurpose = watch('visitPurpose');
  const specialPermission = watch('specialPermission');
  const frequentVisitor = watch('frequentVisitor');

  const handlePhotoCapture = () => {
    // Implement camera capture functionality
    toast.info('Camera capture functionality to be implemented');
  };

  const handleIdUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setIdProof(e.target.files[0]);
      toast.success('ID proof uploaded successfully');
      // Simulate ID verification
      setTimeout(() => {
        setValue('idVerified', true);
        toast.success('ID verified successfully');
      }, 2000);
    }
  };

  const searchInmate = () => {
    setSearchingInmate(true);
    // Simulate inmate search
    setTimeout(() => {
      setValue('inmateName', 'राज कुमार');
      setSearchingInmate(false);
      toast.success('Inmate found');
    }, 1000);
  };

  const onFormSubmit = (data: VisitorFormData) => {
    if (!data.consentRules || !data.consentSearch) {
      toast.error('Please accept all terms and conditions');
      return;
    }
    onSubmit(data);
    toast.success('Visitor registered successfully');
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
      {/* Visitor Information */}
      <Card>
        <CardHeader>
          <CardTitle>Visitor Information</CardTitle>
          <CardDescription>Personal details of the visitor</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <Label htmlFor="visitorName">Full Name *</Label>
              <Input id="visitorName" {...register('visitorName')} />
              {errors.visitorName && <p className="text-sm text-red-500">{errors.visitorName.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitorAge">Age *</Label>
              <Input id="visitorAge" {...register('visitorAge')} type="number" min="18" />
              {errors.visitorAge && <p className="text-sm text-red-500">{errors.visitorAge.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="visitorGender">Gender *</Label>
              <Select onValueChange={(value) => setValue('visitorGender', value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.visitorGender && <p className="text-sm text-red-500">{errors.visitorGender.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitorPhone">Phone Number *</Label>
              <Input id="visitorPhone" {...register('visitorPhone')} placeholder="9876543210" maxLength={10} />
              {errors.visitorPhone && <p className="text-sm text-red-500">{errors.visitorPhone.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitorEmail">Email</Label>
              <Input id="visitorEmail" {...register('visitorEmail')} type="email" />
              {errors.visitorEmail && <p className="text-sm text-red-500">{errors.visitorEmail.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="visitorAddress">Address *</Label>
            <Textarea
              id="visitorAddress"
              {...register('visitorAddress')}
              placeholder="Complete address"
              rows={2}
            />
            {errors.visitorAddress && <p className="text-sm text-red-500">{errors.visitorAddress.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="visitorCity">City *</Label>
              <Input id="visitorCity" {...register('visitorCity')} />
              {errors.visitorCity && <p className="text-sm text-red-500">{errors.visitorCity.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitorState">State *</Label>
              <Input id="visitorState" {...register('visitorState')} placeholder="Maharashtra" />
              {errors.visitorState && <p className="text-sm text-red-500">{errors.visitorState.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitorPincode">Pincode *</Label>
              <Input id="visitorPincode" {...register('visitorPincode')} maxLength={6} />
              {errors.visitorPincode && <p className="text-sm text-red-500">{errors.visitorPincode.message}</p>}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="frequentVisitor" 
                checked={frequentVisitor}
                onCheckedChange={(checked) => setValue('frequentVisitor', checked as boolean)}
              />
              <Label htmlFor="frequentVisitor">Frequent Visitor</Label>
            </div>
            {frequentVisitor && <Badge variant="secondary">Frequent Visitor Pass Available</Badge>}
          </div>
        </CardContent>
      </Card>

      {/* ID Verification */}
      <Card>
        <CardHeader>
          <CardTitle>ID Verification</CardTitle>
          <CardDescription>Government ID proof for verification</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="idType">ID Type *</Label>
              <Select onValueChange={(value) => setValue('idType', value as any)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select ID type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aadhar">Aadhar Card</SelectItem>
                  <SelectItem value="pan">PAN Card</SelectItem>
                  <SelectItem value="voter">Voter ID</SelectItem>
                  <SelectItem value="passport">Passport</SelectItem>
                  <SelectItem value="driving">Driving License</SelectItem>
                </SelectContent>
              </Select>
              {errors.idType && <p className="text-sm text-red-500">{errors.idType.message}</p>}
            </div>
            <div>
              <Label htmlFor="idNumber">ID Number *</Label>
              <Input id="idNumber" {...register('idNumber')} />
              {errors.idNumber && <p className="text-sm text-red-500">{errors.idNumber.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="idProof">Upload ID Proof</Label>
              <div className="flex gap-2">
                <Input
                  id="idProof"
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleIdUpload}
                  className="flex-1"
                />
                <Button type="button" variant="outline" size="icon">
                  <Upload className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div>
              <Label htmlFor="photo">Visitor Photo</Label>
              <div className="flex gap-2">
                <Input
                  id="photo"
                  type="file"
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && setPhoto(e.target.files[0])}
                  className="flex-1"
                />
                <Button type="button" variant="outline" size="icon" onClick={handlePhotoCapture}>
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {watch('idVerified') && (
            <div className="flex items-center gap-2 p-2 bg-green-50 rounded-lg">
              <Badge variant="default" className="bg-green-600">ID Verified</Badge>
              <span className="text-sm text-green-700">Identity verification successful</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inmate Information */}
      <Card>
        <CardHeader>
          <CardTitle>Inmate Information</CardTitle>
          <CardDescription>Details of the inmate to be visited</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="inmateId">Inmate ID *</Label>
              <div className="flex gap-2">
                <Input id="inmateId" {...register('inmateId')} placeholder="MH/2024/001" />
                <Button 
                  type="button" 
                  variant="outline" 
                  size="icon"
                  onClick={searchInmate}
                  disabled={searchingInmate}
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
              {errors.inmateId && <p className="text-sm text-red-500">{errors.inmateId.message}</p>}
            </div>
            <div>
              <Label htmlFor="inmateName">Inmate Name *</Label>
              <Input id="inmateName" {...register('inmateName')} />
              {errors.inmateName && <p className="text-sm text-red-500">{errors.inmateName.message}</p>}
            </div>
            <div>
              <Label htmlFor="relationship">Relationship *</Label>
              <Input id="relationship" {...register('relationship')} placeholder="Father/Mother/Friend" />
              {errors.relationship && <p className="text-sm text-red-500">{errors.relationship.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Visit Details */}
      <Card>
        <CardHeader>
          <CardTitle>Visit Details</CardTitle>
          <CardDescription>Schedule and purpose of visit</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="visitDate">Visit Date *</Label>
              <Input type="date" id="visitDate" {...register('visitDate')} />
              {errors.visitDate && <p className="text-sm text-red-500">{errors.visitDate.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitTime">Visit Time *</Label>
              <Select onValueChange={(value) => setValue('visitTime', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select time slot" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="09:00-10:00">09:00 AM - 10:00 AM</SelectItem>
                  <SelectItem value="10:00-11:00">10:00 AM - 11:00 AM</SelectItem>
                  <SelectItem value="11:00-12:00">11:00 AM - 12:00 PM</SelectItem>
                  <SelectItem value="14:00-15:00">02:00 PM - 03:00 PM</SelectItem>
                  <SelectItem value="15:00-16:00">03:00 PM - 04:00 PM</SelectItem>
                  <SelectItem value="16:00-17:00">04:00 PM - 05:00 PM</SelectItem>
                </SelectContent>
              </Select>
              {errors.visitTime && <p className="text-sm text-red-500">{errors.visitTime.message}</p>}
            </div>
            <div>
              <Label htmlFor="visitDuration">Duration (minutes) *</Label>
              <Select onValueChange={(value) => setValue('visitDuration', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                </SelectContent>
              </Select>
              {errors.visitDuration && <p className="text-sm text-red-500">{errors.visitDuration.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="visitPurpose">Purpose of Visit *</Label>
            <Select onValueChange={(value) => setValue('visitPurpose', value as any)}>
              <SelectTrigger>
                <SelectValue placeholder="Select purpose" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">Personal/Family Visit</SelectItem>
                <SelectItem value="legal">Legal Consultation</SelectItem>
                <SelectItem value="official">Official Visit</SelectItem>
                <SelectItem value="medical">Medical Consultation</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {errors.visitPurpose && <p className="text-sm text-red-500">{errors.visitPurpose.message}</p>}
          </div>

          {visitPurpose === 'other' && (
            <div>
              <Label htmlFor="visitPurposeDetails">Purpose Details</Label>
              <Textarea
                id="visitPurposeDetails"
                {...register('visitPurposeDetails')}
                placeholder="Please specify the purpose"
                rows={2}
              />
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Checkbox 
              id="specialPermission" 
              checked={specialPermission}
              onCheckedChange={(checked) => setValue('specialPermission', checked as boolean)}
            />
            <Label htmlFor="specialPermission">Special Permission Required</Label>
          </div>

          {specialPermission && (
            <div>
              <Label htmlFor="permissionDetails">Permission Details</Label>
              <Textarea
                id="permissionDetails"
                {...register('permissionDetails')}
                placeholder="Provide permission details or reference number"
                rows={2}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Items & Security */}
      <Card>
        <CardHeader>
          <CardTitle>Items & Security Check</CardTitle>
          <CardDescription>Items carried and security clearance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="itemsCarried">Items Carried</Label>
            <Textarea
              id="itemsCarried"
              {...register('itemsCarried')}
              placeholder="List all items being carried"
              rows={2}
            />
          </div>

          <div>
            <Label htmlFor="itemsDeposited">Items to be Deposited</Label>
            <Textarea
              id="itemsDeposited"
              {...register('itemsDeposited')}
              placeholder="Items to be deposited at security"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="securityCleared" 
                {...register('securityCleared')}
              />
              <Label htmlFor="securityCleared">Security Clearance Completed</Label>
            </div>
            <div>
              <Label htmlFor="securityRemarks">Security Remarks</Label>
              <Textarea
                id="securityRemarks"
                {...register('securityRemarks')}
                placeholder="Any security observations or concerns"
                rows={2}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Terms & Conditions */}
      <Card>
        <CardHeader>
          <CardTitle>Terms & Conditions</CardTitle>
          <CardDescription>Visitor must agree to all terms</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="consentRules" 
                {...register('consentRules')}
              />
              <Label htmlFor="consentRules">
                I agree to follow all prison rules and regulations
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="consentSearch" 
                {...register('consentSearch')}
              />
              <Label htmlFor="consentSearch">
                I consent to security search if required
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="consentPhotography" 
                {...register('consentPhotography')}
              />
              <Label htmlFor="consentPhotography">
                I consent to photography/video recording for security purposes
              </Label>
            </div>
          </div>

          <div className="p-4 bg-yellow-50 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> False information may lead to legal action. 
              Prohibited items will be confiscated. Visits may be monitored and recorded.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-4">
        <Button type="button" variant="outline">Cancel</Button>
        <Button type="submit">
          {mode === 'register' ? 'Register Visitor' : 'Update Registration'}
        </Button>
      </div>
    </form>
  );
}
