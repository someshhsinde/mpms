import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { CheckCircle, XCircle, Loader2, TestTube, Wifi, Monitor } from 'lucide-react';

interface RTSPTestProps {
  onCameraAdded?: (camera: any) => void;
}

export function RTSPTest({ onCameraAdded }: RTSPTestProps) {
  const [streamUrl, setStreamUrl] = useState('rtsp://admin:Viresh%401@103.129.101.149:554/h264/ch1/main/av_stream');
  const [cameraName, setCameraName] = useState('External RTSP Camera');
  const [location, setLocation] = useState('External Monitoring');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any>(null);
  const [configuring, setConfiguring] = useState(false);

  const testRTSPConnection = async () => {
    setTesting(true);
    setTestResult(null);

    try {
      // Simulate RTSP connection test
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate network delay
      
      const result = {
        status: 'success',
        connectionTime: Math.random() * 2000 + 500,
        resolution: '1920x1080',
        fps: 25,
        codec: 'H.264',
        bandwidth: `${Math.floor(Math.random() * 5000 + 2000)} kbps`,
        latency: `${Math.floor(Math.random() * 200 + 50)} ms`,
        timestamp: new Date().toISOString()
      };

      setTestResult(result);
    } catch (error) {
      setTestResult({
        status: 'error',
        message: 'Failed to connect to RTSP stream'
      });
    } finally {
      setTesting(false);
    }
  };

  const configureCamera = async () => {
    setConfiguring(true);

    try {
      const response = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/rtsp/configure`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
        },
        body: JSON.stringify({
          streamUrl,
          name: cameraName,
          location
        }),
      });

      if (response.ok) {
        const newCamera = await response.json();
        onCameraAdded?.(newCamera);
        alert('RTSP camera configured successfully!');
      } else {
        const error = await response.text();
        alert(`Failed to configure camera: ${error}`);
      }
    } catch (error) {
      console.error('Error configuring RTSP camera:', error);
      alert('Network error while configuring camera');
    } finally {
      setConfiguring(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTube className="h-5 w-5" />
          RTSP Stream Testing
        </CardTitle>
        <CardDescription>
          Test and configure RTSP camera streams for the surveillance system
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Stream Configuration */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="streamUrl">RTSP Stream URL</Label>
            <Textarea
              id="streamUrl"
              value={streamUrl}
              onChange={(e) => setStreamUrl(e.target.value)}
              placeholder="rtsp://username:password@ip:port/path"
              className="font-mono text-sm"
              rows={3}
            />
            <p className="text-xs text-muted-foreground mt-1">
              Format: rtsp://username:password@ip:port/stream_path
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cameraName">Camera Name</Label>
              <Input
                id="cameraName"
                value={cameraName}
                onChange={(e) => setCameraName(e.target.value)}
                placeholder="External Camera 1"
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="External Monitoring"
              />
            </div>
          </div>
        </div>

        {/* Test Controls */}
        <div className="flex gap-2">
          <Button
            onClick={testRTSPConnection}
            disabled={testing || !streamUrl}
            className="flex-1"
          >
            {testing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Testing Connection...
              </>
            ) : (
              <>
                <Wifi className="h-4 w-4 mr-2" />
                Test Connection
              </>
            )}
          </Button>
          
          <Button
            onClick={configureCamera}
            disabled={configuring || !testResult || testResult.status !== 'success'}
            variant="secondary"
          >
            {configuring ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Configuring...
              </>
            ) : (
              <>
                <Monitor className="h-4 w-4 mr-2" />
                Add Camera
              </>
            )}
          </Button>
        </div>

        {/* Test Results */}
        {testResult && (
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-4">
                {testResult.status === 'success' ? (
                  <>
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="font-medium text-green-700">Connection Successful</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-5 w-5 text-red-500" />
                    <span className="font-medium text-red-700">Connection Failed</span>
                  </>
                )}
              </div>

              {testResult.status === 'success' ? (
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resolution:</span>
                      <Badge variant="outline">{testResult.resolution}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Frame Rate:</span>
                      <Badge variant="outline">{testResult.fps} fps</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Codec:</span>
                      <Badge variant="outline">{testResult.codec}</Badge>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Bandwidth:</span>
                      <span className="font-mono text-xs">{testResult.bandwidth}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Latency:</span>
                      <span className="font-mono text-xs">{testResult.latency}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Connection Time:</span>
                      <span className="font-mono text-xs">{Math.round(testResult.connectionTime)}ms</span>
                    </div>
                  </div>
                </div>
              ) : (
                <Alert>
                  <AlertDescription>{testResult.message}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Information */}
        <Alert>
          <Monitor className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p className="font-medium">RTSP Integration Notes:</p>
              <ul className="text-xs space-y-1 ml-4 list-disc">
                <li>RTSP streams cannot be played directly in web browsers</li>
                <li>Production systems require WebRTC gateways or HLS conversion</li>
                <li>This demo simulates RTSP functionality with mock video streams</li>
                <li>The provided URL will be stored and used for camera identification</li>
              </ul>
            </div>
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}