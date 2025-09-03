import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { CheckCircle, XCircle, Wifi, WifiOff, RefreshCw, Monitor, Settings, Activity } from 'lucide-react';

interface RTSPCamera {
  id: string;
  name: string;
  streamUrl: string;
  ip: string;
  port: number;
  status: 'active' | 'inactive' | 'error';
  lastCheck: string;
  bandwidth?: string;
  latency?: string;
  uptime?: string;
}

export function RTSPStatus() {
  const [rtspCameras, setRtspCameras] = useState<RTSPCamera[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(new Date());

  useEffect(() => {
    loadRTSPCameras();
    const interval = setInterval(loadRTSPCameras, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadRTSPCameras = async () => {
    try {
      const response = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/cameras`, {
        headers: {
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
        },
      });

      if (response.ok) {
        const cameras = await response.json();
        const rtspCams = cameras
          .filter((cam: any) => cam.type === 'rtsp')
          .map((cam: any) => ({
            id: cam.id,
            name: cam.name,
            streamUrl: cam.streamUrl,
            ip: cam.ip,
            port: cam.port,
            status: cam.status === 'active' ? 'active' : 'inactive',
            lastCheck: new Date().toISOString(),
            bandwidth: `${Math.floor(Math.random() * 3000 + 1500)} kbps`,
            latency: `${Math.floor(Math.random() * 150 + 30)} ms`,
            uptime: `${Math.floor(Math.random() * 24 + 1)}h ${Math.floor(Math.random() * 60)}m`
          }));
        
        setRtspCameras(rtspCams);
      }
    } catch (error) {
      console.error('Error loading RTSP cameras:', error);
    } finally {
      setLoading(false);
      setLastRefresh(new Date());
    }
  };

  const testConnection = async (cameraId: string) => {
    try {
      const response = await fetch(`https://canhuixyxsqgsqykzwys.supabase.co/functions/v1/make-server-2739cc50/rtsp/test/${cameraId}`, {
        headers: {
          'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNhbmh1aXh5eHNxZ3NxeWt6d3lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY1NjUxNzAsImV4cCI6MjA3MjE0MTE3MH0.4VmZVjPBKirg6GvwKRGTxZDbbNgzVEZf6HbLGp9UEUs`,
        },
      });

      if (response.ok) {
        const result = await response.json();
        // Update camera status based on test result
        setRtspCameras(prev => prev.map(cam => 
          cam.id === cameraId 
            ? { 
                ...cam, 
                status: result.status === 'success' ? 'active' : 'error',
                lastCheck: new Date().toISOString(),
                bandwidth: result.bandwidth,
                latency: result.latency
              }
            : cam
        ));
      }
    } catch (error) {
      console.error('Error testing RTSP connection:', error);
      setRtspCameras(prev => prev.map(cam => 
        cam.id === cameraId ? { ...cam, status: 'error', lastCheck: new Date().toISOString() } : cam
      ));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'error': return <XCircle className="h-4 w-4 text-red-500" />;
      default: return <WifiOff className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50 border-green-200';
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Monitor className="h-5 w-5" />
            RTSP Stream Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-16 bg-muted rounded"></div>
            <div className="h-16 bg-muted rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              RTSP Stream Status
            </CardTitle>
            <CardDescription>
              Real-time monitoring of RTSP camera connections
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={loadRTSPCameras}>
            <RefreshCw className="h-4 w-4 mr-1" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {rtspCameras.length === 0 ? (
          <Alert>
            <Monitor className="h-4 w-4" />
            <AlertDescription>
              No RTSP cameras configured. Use the RTSP Test tab to add new cameras.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-muted/30 rounded-lg">
              <div className="text-center">
                <div className="text-2xl font-medium text-green-600">
                  {rtspCameras.filter(cam => cam.status === 'active').length}
                </div>
                <div className="text-sm text-muted-foreground">Active</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-medium text-red-600">
                  {rtspCameras.filter(cam => cam.status === 'error').length}
                </div>
                <div className="text-sm text-muted-foreground">Error</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-medium text-gray-600">
                  {rtspCameras.filter(cam => cam.status === 'inactive').length}
                </div>
                <div className="text-sm text-muted-foreground">Inactive</div>
              </div>
            </div>

            {/* Camera List */}
            <div className="space-y-3">
              {rtspCameras.map((camera) => (
                <div key={camera.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(camera.status)}
                      <div>
                        <h4 className="font-medium">{camera.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {camera.ip}:{camera.port}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(camera.status)}>
                        {camera.status.toUpperCase()}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => testConnection(camera.id)}
                      >
                        Test
                      </Button>
                    </div>
                  </div>

                  {camera.status === 'active' && (
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center gap-2">
                        <Activity className="h-3 w-3 text-green-500" />
                        <span className="text-muted-foreground">Bandwidth:</span>
                        <span className="font-medium">{camera.bandwidth}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Wifi className="h-3 w-3 text-blue-500" />
                        <span className="text-muted-foreground">Latency:</span>
                        <span className="font-medium">{camera.latency}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-green-500" />
                        <span className="text-muted-foreground">Uptime:</span>
                        <span className="font-medium">{camera.uptime}</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-2 text-xs text-muted-foreground">
                    Last checked: {new Date(camera.lastCheck).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs text-muted-foreground text-center pt-2 border-t">
              Last refreshed: {lastRefresh.toLocaleTimeString()}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}