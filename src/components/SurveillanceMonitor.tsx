import { useState, useEffect, useRef } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Camera, Eye, AlertTriangle, Users, Activity, Play, Pause, Maximize, RefreshCw, Video, Grid3X3, Grid2X2, Square, Phone, PhoneCall, Zap } from 'lucide-react';
import { Alert, AlertDescription } from './ui/alert';
import { api } from '../utils/api';
import { VideoPlayer, VideoGrid } from './VideoPlayer';
import { VideoCall, QuickCall } from './VideoCall';
import { RTSPPlayer } from './RTSPPlayer';
import { RTSPTest } from './RTSPTest';
import { CameraStreamSimulator } from '../utils/webrtc';

export function SurveillanceMonitor() {
  const [selectedCamera, setSelectedCamera] = useState('CAM-001');
  const [cameras, setCameras] = useState([]);
  const [aiDetections, setAiDetections] = useState([]);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');
  const [gridSize, setGridSize] = useState<1 | 4 | 9 | 16>(4);
  const [showCallDialog, setShowCallDialog] = useState(false);
  const [callType, setCallType] = useState<'video' | 'audio' | 'emergency'>('video');
  const [streamSimulators, setStreamSimulators] = useState<Map<string, CameraStreamSimulator>>(new Map());
  const [cameraStreams, setCameraStreams] = useState<Map<string, MediaStream>>(new Map());

  const loadSurveillanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Initialize default cameras data if not exists
      await initializeCamerasData();

      // Try to load data from API with fallback to defaults
      let camerasData, alertsData;
      
      try {
        const [cameras, alerts] = await Promise.all([
          api.getCameras(),
          api.getSurveillanceAlerts()
        ]);
        camerasData = cameras;
        alertsData = alerts;
      } catch (apiError) {
        console.warn('API not available, using default data:', apiError);
        // Use default data when API is not available
        camerasData = getDefaultCameras();
        alertsData = getDefaultAlerts();
      }

      setCameras(camerasData);
      setActiveAlerts(alertsData);

      // Load detections for selected camera
      if (selectedCamera) {
        try {
          const detectionsData = await api.getCameraDetections(selectedCamera);
          setAiDetections(detectionsData);
        } catch (detectionError) {
          console.warn('Detections API not available, using defaults');
          setAiDetections(getDefaultDetections());
        }
      }
    } catch (err) {
      console.error('Error loading surveillance data:', err);
      // Use fallback data instead of showing error
      setCameras(getDefaultCameras());
      setActiveAlerts(getDefaultAlerts());
      setAiDetections(getDefaultDetections());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultCameras = () => [
    { id: 'CAM-001', name: 'Cell Block A - Corridor', status: 'active', zone: 'Cell Block A', aiEnabled: true, alerts: 2 },
    { id: 'CAM-002', name: 'Recreation Area - North', status: 'active', zone: 'Recreation', aiEnabled: true, alerts: 0 },
    { id: 'CAM-003', name: 'Dining Hall - Main', status: 'active', zone: 'Dining Hall', aiEnabled: true, alerts: 1 },
    { id: 'CAM-004', name: 'Cell Block B - Corridor', status: 'maintenance', zone: 'Cell Block B', aiEnabled: false, alerts: 0 },
    { id: 'CAM-005', name: 'Perimeter - East Gate', status: 'active', zone: 'Perimeter', aiEnabled: true, alerts: 0 },
    { id: 'CAM-006', name: 'Medical Wing - Entrance', status: 'active', zone: 'Medical', aiEnabled: true, alerts: 0 },
    { id: 'CAM-007', name: 'Visitor Area - Main', status: 'active', zone: 'Visitor Area', aiEnabled: true, alerts: 0 },
    { id: 'CAM-008', name: 'Kitchen - Storage', status: 'active', zone: 'Kitchen', aiEnabled: true, alerts: 3 },
    {
      id: 'CAM-RTSP-001',
      name: 'IP Camera - External RTSP',
      status: 'active',
      zone: 'External Monitoring',
      aiEnabled: true,
      alerts: 0,
      type: 'rtsp',
      streamUrl: 'rtsp://admin:Viresh%401@103.129.101.149:554/h264/ch1/main/av_stream',
      credentials: { username: 'admin', password: 'Viresh@1' },
      ip: '103.129.101.149',
      port: 554,
      streamPath: '/h264/ch1/main/av_stream',
      resolution: '1920x1080',
      fps: 25
    }
  ];

  const getDefaultDetections = () => [
    { type: 'Face Recognition', confidence: 98.7, person: 'Inmate #A2847', timestamp: '14:32:15' },
    { type: 'Behavior Analysis', confidence: 85.2, description: 'Elevated stress indicators', timestamp: '14:31:43' },
    { type: 'Object Detection', confidence: 92.1, object: 'Unknown metal object', timestamp: '14:30:22' },
    { type: 'Motion Tracking', confidence: 95.5, description: 'Unusual movement pattern', timestamp: '14:29:18' },
  ];

  const getDefaultAlerts = () => [
    { id: 1, camera: 'CAM-001', type: 'Aggressive Behavior', severity: 'high', time: '2 mins ago' },
    { id: 2, camera: 'CAM-003', type: 'Crowding Detected', severity: 'medium', time: '5 mins ago' },
    { id: 3, camera: 'CAM-008', type: 'Contraband Suspected', severity: 'high', time: '8 mins ago' },
  ];

  const initializeCamerasData = async () => {
    try {
      // Try to check if cameras data exists, but don't fail if API is unavailable
      try {
        const existingCameras = await api.getCameras();
        if (existingCameras && existingCameras.length > 0) {
          return; // Data already exists
        }
      } catch (apiError) {
        console.warn('Cameras API not available during initialization');
        return; // Fall back to using default data
      }
    } catch (error) {
      console.warn('Error during cameras initialization, using defaults:', error);
    }
  };

  useEffect(() => {
    loadSurveillanceData();
    
    // Refresh data every 15 seconds
    const interval = setInterval(loadSurveillanceData, 15000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    // Initialize camera streams for active cameras
    if (cameras.length > 0) {
      initializeCameraStreams();
    }

    // Cleanup streams on unmount
    return () => {
      streamSimulators.forEach(simulator => simulator.stop());
    };
  }, [cameras]);

  useEffect(() => {
    // Load detections when selected camera changes
    if (selectedCamera) {
      api.getCameraDetections(selectedCamera)
        .then(setAiDetections)
        .catch(console.error);
    }
  }, [selectedCamera]);

  const initializeCameraStreams = () => {
    const newSimulators = new Map<string, CameraStreamSimulator>();
    const newStreams = new Map<string, MediaStream>();

    cameras.forEach((camera: any) => {
      if (camera.status === 'active') {
        const simulator = new CameraStreamSimulator();
        const stream = simulator.generateMockStream(camera.id);
        
        newSimulators.set(camera.id, simulator);
        newStreams.set(camera.id, stream);
      }
    });

    // Cleanup old simulators
    streamSimulators.forEach(simulator => simulator.stop());
    
    setStreamSimulators(newSimulators);
    setCameraStreams(newStreams);
  };

  const selectedCameraData = cameras.find((cam: any) => cam.id === selectedCamera);

  // Mock contacts for video calling
  const securityContacts = [
    { id: '1', name: 'Officer Rodriguez', role: 'Security Chief', isOnline: true, avatar: undefined },
    { id: '2', name: 'Officer Johnson', role: 'Patrol Officer', isOnline: true, avatar: undefined },
    { id: '3', name: 'Dr. Smith', role: 'Medical Staff', isOnline: false, lastSeen: '5 mins ago', avatar: undefined },
    { id: '4', name: 'Warden Thompson', role: 'Facility Warden', isOnline: true, avatar: undefined },
  ];

  const currentUser = { id: 'current', name: 'Control Room Operator', role: 'Surveillance', isOnline: true };

  const handleStartCall = (participant: any, type: 'video' | 'audio') => {
    setCallType(type);
    setShowCallDialog(true);
  };

  const handleEmergencyCall = () => {
    setCallType('emergency');
    setShowCallDialog(true);
  };

  const enhancedCameras = cameras.map((camera: any) => ({
    ...camera,
    stream: cameraStreams.get(camera.id),
    detections: camera.id === selectedCamera ? [
      { type: 'Person', confidence: 0.94, bbox: { x: 120, y: 80, width: 100, height: 160 } },
      { type: 'Motion', confidence: 0.87, bbox: { x: 300, y: 120, width: 80, height: 100 } }
    ] : []
  }));

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Surveillance Monitor</h1>
          <p className="text-muted-foreground">Loading surveillance data...</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 animate-pulse">
            <div className="h-96 bg-muted rounded"></div>
          </Card>
          <Card className="p-6 lg:col-span-2 animate-pulse">
            <div className="h-96 bg-muted rounded"></div>
          </Card>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-medium mb-2">Surveillance Monitor</h1>
          <p className="text-muted-foreground">Real-time camera feeds with AI-powered analysis</p>
        </div>
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error}. <Button variant="outline" size="sm" onClick={loadSurveillanceData} className="ml-2">
              <RefreshCw className="h-3 w-3 mr-1" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium mb-2">Surveillance Monitor</h1>
          <p className="text-muted-foreground">Real-time camera feeds with AI-powered analysis</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadSurveillanceData}>
          <RefreshCw className="h-3 w-3 mr-1" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Camera List & Controls */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2>Camera Network</h2>
            <Badge variant="outline">{cameras.length} cameras</Badge>
          </div>

          {/* View Controls */}
          <div className="mb-4 space-y-2">
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'single' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('single')}
                className="flex-1"
              >
                <Square className="w-4 h-4 mr-1" />
                Single
              </Button>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="flex-1"
              >
                <Grid2X2 className="w-4 h-4 mr-1" />
                Grid
              </Button>
            </div>

            {viewMode === 'grid' && (
              <Select value={gridSize.toString()} onValueChange={(value) => setGridSize(Number(value) as 1 | 4 | 9 | 16)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Camera</SelectItem>
                  <SelectItem value="4">4 Cameras</SelectItem>
                  <SelectItem value="9">9 Cameras</SelectItem>
                  <SelectItem value="16">16 Cameras</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {cameras.map((camera: any) => (
              <div
                key={camera.id}
                onClick={() => setSelectedCamera(camera.id)}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedCamera === camera.id ? 'bg-primary text-primary-foreground' : 'hover:bg-muted'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <p className="font-medium text-sm">{camera.name}</p>
                  {camera.alerts > 0 && (
                    <Badge variant="destructive" className="text-xs">
                      {camera.alerts}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <Badge 
                    variant={camera.status === 'active' ? 'secondary' : 'outline'}
                    className="text-xs"
                  >
                    {camera.status}
                  </Badge>
                  {camera.aiEnabled && (
                    <Badge variant="outline" className="text-xs">
                      <Zap className="w-3 h-3 mr-1" />
                      AI
                    </Badge>
                  )}
                  {camera.type === 'rtsp' && (
                    <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                      RTSP
                    </Badge>
                  )}
                </div>
                <p className="text-xs opacity-75 mt-1">{camera.zone}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t">
            <QuickCall 
              contacts={securityContacts}
              onStartCall={handleStartCall}
              onEmergencyCall={handleEmergencyCall}
            />
          </div>
        </Card>

        {/* Main Video Feed */}
        <Card className="lg:col-span-3 p-6">
          <Tabs defaultValue="live" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="live">Live Feed</TabsTrigger>
              <TabsTrigger value="detections">AI Analysis</TabsTrigger>
              <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
              <TabsTrigger value="rtsp">RTSP Test</TabsTrigger>
            </TabsList>
            
            <TabsContent value="live" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium">{selectedCameraData?.name || 'Live Surveillance'}</h3>
                  <p className="text-sm text-muted-foreground">
                    {viewMode === 'grid' ? `${gridSize} Camera Grid View` : selectedCameraData?.zone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => setShowCallDialog(true)}>
                    <Video className="h-4 w-4 mr-1" />
                    Video Call
                  </Button>
                  <Button variant="outline" size="sm">
                    <Maximize className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              
              {/* Video Display */}
              {viewMode === 'single' ? (
                selectedCameraData && (
                  selectedCameraData.type === 'rtsp' ? (
                    <RTSPPlayer
                      streamUrl={selectedCameraData.streamUrl}
                      cameraName={selectedCameraData.name}
                      cameraId={selectedCameraData.id}
                      status={selectedCameraData.status}
                      aiEnabled={selectedCameraData.aiEnabled}
                      credentials={selectedCameraData.credentials}
                      ip={selectedCameraData.ip}
                      port={selectedCameraData.port}
                      streamPath={selectedCameraData.streamPath}
                      resolution={selectedCameraData.resolution}
                      fps={selectedCameraData.fps}
                      detections={[
                        { type: 'Person', confidence: 0.94, bbox: { x: 120, y: 80, width: 100, height: 160 } },
                        { type: 'Motion', confidence: 0.87, bbox: { x: 300, y: 120, width: 80, height: 100 } }
                      ]}
                      className="w-full"
                    />
                  ) : (
                    <VideoPlayer
                      stream={cameraStreams.get(selectedCamera)}
                      cameraId={selectedCameraData.id}
                      cameraName={selectedCameraData.name}
                      status={selectedCameraData.status}
                      isLive={true}
                      aiEnabled={selectedCameraData.aiEnabled}
                      detections={[
                        { type: 'Person', confidence: 0.94, bbox: { x: 120, y: 80, width: 100, height: 160 } },
                        { type: 'Motion', confidence: 0.87, bbox: { x: 300, y: 120, width: 80, height: 100 } }
                      ]}
                      className="w-full"
                    />
                  )
                )
              ) : (
                <VideoGrid
                  cameras={enhancedCameras}
                  selectedCamera={selectedCamera}
                  onCameraSelect={setSelectedCamera}
                  gridSize={gridSize}
                />
              )}
            </TabsContent>

            <TabsContent value="detections" className="space-y-3 mt-4">
              {aiDetections.map((detection, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium text-sm">{detection.type}</p>
                    <p className="text-xs text-muted-foreground">
                      {detection.person || detection.object || detection.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-medium">{detection.confidence}%</p>
                    <p className="text-xs text-muted-foreground">{detection.timestamp}</p>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="alerts" className="space-y-3 mt-4">
              {activeAlerts.map((alert: any) => (
                <div key={alert.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div>
                    <p className="font-medium">{alert.type}</p>
                    <p className="text-sm text-muted-foreground">Camera: {alert.camera}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={alert.severity === 'high' ? 'destructive' : 'secondary'}>
                      {alert.severity}
                    </Badge>
                    <span className="text-sm text-muted-foreground">{alert.time}</span>
                    <Button size="sm">Investigate</Button>
                  </div>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="rtsp" className="mt-4">
              <RTSPTest onCameraAdded={(camera) => {
                setCameras(prev => [...prev, camera]);
                setSelectedCamera(camera.id);
                loadSurveillanceData();
              }} />
            </TabsContent>
          </Tabs>
        </Card>
      </div>

      {/* Video Call Dialog */}
      <VideoCall
        isOpen={showCallDialog}
        onClose={() => setShowCallDialog(false)}
        participants={securityContacts.filter(c => c.isOnline)}
        currentUser={currentUser}
        callType={callType}
      />
    </div>
  );
}