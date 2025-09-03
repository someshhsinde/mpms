import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Camera, Fingerprint, Check, X, Loader2, UserCheck } from 'lucide-react';
import { toast } from 'sonner';

interface BiometricData {
  type: 'fingerprint' | 'face';
  data: string;
  timestamp: Date;
  quality: number;
  matchScore?: number;
}

interface BiometricVerificationResult {
  verified: boolean;
  matchScore: number;
  confidence: 'high' | 'medium' | 'low';
  message: string;
}

// Fingerprint Scanner Component
export const FingerprintScanner: React.FC<{
  onCapture: (data: string) => void;
  onVerify?: (result: BiometricVerificationResult) => void;
}> = ({ onCapture, onVerify }) => {
  const [scanning, setScanning] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const handleScan = async () => {
    setScanning(true);
    
    // Simulate fingerprint scanning
    setTimeout(() => {
      const mockFingerprint = btoa(Math.random().toString(36).substring(7));
      setCaptured(true);
      setScanning(false);
      onCapture(mockFingerprint);
      toast.success('Fingerprint captured successfully');
    }, 2000);
  };

  const handleVerify = async () => {
    if (!captured) {
      toast.error('Please capture fingerprint first');
      return;
    }

    setVerifying(true);
    
    // Simulate verification process
    setTimeout(() => {
      const mockResult: BiometricVerificationResult = {
        verified: Math.random() > 0.3,
        matchScore: Math.random() * 100,
        confidence: Math.random() > 0.7 ? 'high' : Math.random() > 0.4 ? 'medium' : 'low',
        message: ''
      };
      
      mockResult.message = mockResult.verified 
        ? `Identity verified with ${mockResult.matchScore.toFixed(1)}% match`
        : 'Verification failed - No match found';
      
      setVerifying(false);
      
      if (onVerify) {
        onVerify(mockResult);
      }
      
      if (mockResult.verified) {
        toast.success(mockResult.message);
      } else {
        toast.error(mockResult.message);
      }
    }, 1500);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Fingerprint className="h-5 w-5" />
          Fingerprint Scanner
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            {scanning ? (
              <div className="space-y-2">
                <Loader2 className="h-16 w-16 mx-auto animate-spin text-blue-500" />
                <p className="text-sm text-muted-foreground">Scanning fingerprint...</p>
              </div>
            ) : captured ? (
              <div className="space-y-2">
                <Check className="h-16 w-16 mx-auto text-green-500" />
                <p className="text-sm text-muted-foreground">Fingerprint captured</p>
              </div>
            ) : (
              <div className="space-y-2">
                <Fingerprint className="h-16 w-16 mx-auto text-gray-400" />
                <p className="text-sm text-muted-foreground">Place finger on scanner</p>
              </div>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button 
              onClick={handleScan} 
              disabled={scanning || captured}
              className="flex-1"
            >
              {scanning ? 'Scanning...' : captured ? 'Captured' : 'Scan Fingerprint'}
            </Button>
            
            {captured && (
              <Button 
                onClick={handleVerify}
                disabled={verifying}
                variant="outline"
                className="flex-1"
              >
                {verifying ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <UserCheck className="mr-2 h-4 w-4" />
                    Verify
                  </>
                )}
              </Button>
            )}
          </div>
          
          {captured && (
            <Button 
              onClick={() => {
                setCaptured(false);
                toast.info('Ready for new scan');
              }}
              variant="ghost"
              size="sm"
              className="w-full"
            >
              Reset Scanner
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Face Recognition Component
export const FaceRecognition: React.FC<{
  onCapture: (image: string) => void;
  onVerify?: (result: BiometricVerificationResult) => void;
}> = ({ onCapture, onVerify }) => {
  const webcamRef = useRef<Webcam>(null);
  const [capturing, setCapturing] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);

  const capture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setImageSrc(imageSrc);
        onCapture(imageSrc);
        toast.success('Face image captured successfully');
      }
    }
  }, [webcamRef, onCapture]);

  const handleVerify = async () => {
    if (!imageSrc) {
      toast.error('Please capture face image first');
      return;
    }

    setVerifying(true);
    
    // Simulate face verification
    setTimeout(() => {
      const mockResult: BiometricVerificationResult = {
        verified: Math.random() > 0.25,
        matchScore: Math.random() * 100,
        confidence: Math.random() > 0.6 ? 'high' : Math.random() > 0.3 ? 'medium' : 'low',
        message: ''
      };
      
      mockResult.message = mockResult.verified 
        ? `Face verified with ${mockResult.confidence} confidence`
        : 'Face verification failed';
      
      setVerifying(false);
      
      if (onVerify) {
        onVerify(mockResult);
      }
      
      if (mockResult.verified) {
        toast.success(mockResult.message);
      } else {
        toast.error(mockResult.message);
      }
    }, 2000);
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Face Recognition
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {!imageSrc ? (
            <>
              <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
                {capturing ? (
                  <Webcam
                    ref={webcamRef}
                    audio={false}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    onUserMedia={() => setCameraReady(true)}
                    onUserMediaError={() => {
                      toast.error('Failed to access camera');
                      setCapturing(false);
                    }}
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Camera className="h-16 w-16 text-gray-600" />
                  </div>
                )}
                
                {capturing && cameraReady && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-green-500 rounded-full"></div>
                    <p className="absolute bottom-4 left-0 right-0 text-center text-white text-sm">
                      Position face within circle
                    </p>
                  </div>
                )}
              </div>
              
              {!capturing ? (
                <Button 
                  onClick={() => setCapturing(true)}
                  className="w-full"
                >
                  <Camera className="mr-2 h-4 w-4" />
                  Start Camera
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button 
                    onClick={capture}
                    disabled={!cameraReady}
                    className="flex-1"
                  >
                    Capture Face
                  </Button>
                  <Button 
                    onClick={() => {
                      setCapturing(false);
                      setCameraReady(false);
                    }}
                    variant="outline"
                    className="flex-1"
                  >
                    Stop Camera
                  </Button>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="relative rounded-lg overflow-hidden aspect-video">
                <img 
                  src={imageSrc} 
                  alt="Captured face" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setImageSrc(null);
                      toast.info('Ready for new capture');
                    }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => setImageSrc(null)}
                  variant="outline"
                  className="flex-1"
                >
                  Retake
                </Button>
                <Button 
                  onClick={handleVerify}
                  disabled={verifying}
                  className="flex-1"
                >
                  {verifying ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      <UserCheck className="mr-2 h-4 w-4" />
                      Verify Face
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

// Biometric Service Class
class BiometricService {
  private storageKey = 'biometric_data';

  // Store biometric data
  storeBiometric(userId: string, data: BiometricData): void {
    const stored = this.getStoredBiometrics();
    if (!stored[userId]) {
      stored[userId] = [];
    }
    stored[userId].push(data);
    localStorage.setItem(this.storageKey, JSON.stringify(stored));
  }

  // Get stored biometrics for a user
  getUserBiometrics(userId: string): BiometricData[] {
    const stored = this.getStoredBiometrics();
    return stored[userId] || [];
  }

  // Get all stored biometrics
  private getStoredBiometrics(): Record<string, BiometricData[]> {
    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : {};
  }

  // Simulate biometric matching
  async matchBiometric(
    inputData: string,
    storedData: string,
    type: 'fingerprint' | 'face'
  ): Promise<BiometricVerificationResult> {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock matching logic
    const matchScore = Math.random() * 100;
    const threshold = type === 'fingerprint' ? 80 : 75;
    const verified = matchScore >= threshold;

    return {
      verified,
      matchScore,
      confidence: matchScore >= 90 ? 'high' : matchScore >= 75 ? 'medium' : 'low',
      message: verified 
        ? `Biometric match successful (${matchScore.toFixed(1)}% match)`
        : `Biometric match failed (${matchScore.toFixed(1)}% match)`
    };
  }

  // Enroll new biometric
  async enrollBiometric(
    userId: string,
    biometricData: string,
    type: 'fingerprint' | 'face'
  ): Promise<boolean> {
    try {
      const data: BiometricData = {
        type,
        data: biometricData,
        timestamp: new Date(),
        quality: Math.random() * 100
      };

      this.storeBiometric(userId, data);
      return true;
    } catch (error) {
      console.error('Failed to enroll biometric:', error);
      return false;
    }
  }

  // Verify biometric against stored data
  async verifyBiometric(
    userId: string,
    inputData: string,
    type: 'fingerprint' | 'face'
  ): Promise<BiometricVerificationResult> {
    const storedBiometrics = this.getUserBiometrics(userId);
    const relevantBiometrics = storedBiometrics.filter(b => b.type === type);

    if (relevantBiometrics.length === 0) {
      return {
        verified: false,
        matchScore: 0,
        confidence: 'low',
        message: 'No biometric data found for verification'
      };
    }

    // Check against most recent biometric
    const latestBiometric = relevantBiometrics[relevantBiometrics.length - 1];
    return this.matchBiometric(inputData, latestBiometric.data, type);
  }
}

export const biometricService = new BiometricService();

export type {
  BiometricData,
  BiometricVerificationResult
};
