import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FingerprintScanner, FaceRecognition, biometricService } from '@/utils/biometricIntegration';
import { Fingerprint, Camera, UserCheck, UserPlus, Shield, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Biometrics: React.FC = () => {
  const { t } = useTranslation();
  const [userId, setUserId] = useState('');
  const [userType, setUserType] = useState<'inmate' | 'staff' | 'visitor'>('inmate');
  const [mode, setMode] = useState<'enroll' | 'verify'>('verify');
  const [capturedFingerprint, setCapturedFingerprint] = useState<string | null>(null);
  const [capturedFace, setCapturedFace] = useState<string | null>(null);

  const handleFingerprintCapture = async (data: string) => {
    setCapturedFingerprint(data);
    
    if (mode === 'enroll' && userId) {
      const success = await biometricService.enrollBiometric(userId, data, 'fingerprint');
      if (success) {
        toast.success('Fingerprint enrolled successfully');
      } else {
        toast.error('Failed to enroll fingerprint');
      }
    }
  };

  const handleFaceCapture = async (image: string) => {
    setCapturedFace(image);
    
    if (mode === 'enroll' && userId) {
      const success = await biometricService.enrollBiometric(userId, image, 'face');
      if (success) {
        toast.success('Face enrolled successfully');
      } else {
        toast.error('Failed to enroll face');
      }
    }
  };

  const handleFingerprintVerify = async (result: any) => {
    if (result.verified) {
      toast.success(`Identity verified: ${result.message}`);
    } else {
      toast.error(`Verification failed: ${result.message}`);
    }
  };

  const handleFaceVerify = async (result: any) => {
    if (result.verified) {
      toast.success(`Face verified: ${result.message}`);
    } else {
      toast.error(`Face verification failed: ${result.message}`);
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Shield className="h-8 w-8" />
          {t('biometrics.title', 'Biometric Management')}
        </h1>
      </div>

      {/* Configuration */}
      <Card>
        <CardHeader>
          <CardTitle>Biometric Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Mode</Label>
              <Select value={mode} onValueChange={(v) => setMode(v as 'enroll' | 'verify')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="enroll">
                    <div className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4" />
                      Enroll New
                    </div>
                  </SelectItem>
                  <SelectItem value="verify">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      Verify Identity
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>User Type</Label>
              <Select value={userType} onValueChange={(v) => setUserType(v as any)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inmate">Inmate</SelectItem>
                  <SelectItem value="staff">Staff</SelectItem>
                  <SelectItem value="visitor">Visitor</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>User ID</Label>
              <Input
                placeholder={`Enter ${userType} ID`}
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              />
            </div>
          </div>

          {mode === 'enroll' && !userId && (
            <Alert className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please enter a User ID before enrolling biometric data.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Biometric Capture */}
      <Tabs defaultValue="fingerprint" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="fingerprint" className="flex items-center gap-2">
            <Fingerprint className="h-4 w-4" />
            Fingerprint
          </TabsTrigger>
          <TabsTrigger value="face" className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            Face Recognition
          </TabsTrigger>
        </TabsList>

        <TabsContent value="fingerprint">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FingerprintScanner
              onCapture={handleFingerprintCapture}
              onVerify={mode === 'verify' ? handleFingerprintVerify : undefined}
            />

            {/* Fingerprint History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Fingerprint Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">INM001 - John Doe</p>
                        <p className="text-sm text-muted-foreground">Enrolled successfully</p>
                      </div>
                      <Badge className="bg-green-500">Success</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">2 minutes ago</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">STF023 - Officer Smith</p>
                        <p className="text-sm text-muted-foreground">Verification failed</p>
                      </div>
                      <Badge variant="destructive">Failed</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">5 minutes ago</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">VIS456 - Jane Doe</p>
                        <p className="text-sm text-muted-foreground">Identity verified</p>
                      </div>
                      <Badge className="bg-green-500">Success</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">10 minutes ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="face">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FaceRecognition
              onCapture={handleFaceCapture}
              onVerify={mode === 'verify' ? handleFaceVerify : undefined}
            />

            {/* Face Recognition History */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Face Recognition Activities</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">INM003 - Mike Johnson</p>
                        <p className="text-sm text-muted-foreground">Face enrolled</p>
                      </div>
                      <Badge className="bg-green-500">Success</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">3 minutes ago</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">STF045 - Officer Davis</p>
                        <p className="text-sm text-muted-foreground">Face verified</p>
                      </div>
                      <Badge className="bg-green-500">Success</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">8 minutes ago</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">VIS789 - Sarah Wilson</p>
                        <p className="text-sm text-muted-foreground">Low quality image</p>
                      </div>
                      <Badge variant="outline">Warning</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">15 minutes ago</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Enrolled</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,845</div>
            <p className="text-xs text-muted-foreground">Biometric profiles</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Today's Verifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">234</div>
            <p className="text-xs text-muted-foreground">Success rate: 96%</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Scanners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">All operational</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Failed Attempts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Biometrics;
