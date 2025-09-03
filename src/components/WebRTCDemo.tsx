import { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff,
  Camera,
  Monitor,
  Radio,
  Zap,
  Play,
  Square,
  Download,
  Eye,
  Users,
  Shield,
  AlertTriangle
} from 'lucide-react';
import { VideoPlayer, VideoGrid } from './VideoPlayer';
import { VideoCall, QuickCall } from './VideoCall';
import { CameraStreamSimulator, WebRTCService } from '../utils/webrtc';
import { toast } from 'sonner';

export function WebRTCDemo() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [showVideoCall, setShowVideoCall] = useState(false);
  const [simulatedCameras, setSimulatedCameras] = useState<any[]>([]);
  const [selectedDemo, setSelectedDemo] = useState('live-streaming');

  useEffect(() => {
    initializeDemoCameras();
  }, []);

  const initializeDemoCameras = () => {
    const cameras = [
      {
        id: 'DEMO-001',
        name: 'Cell Block A - Live Demo',
        status: 'active' as const,
        zone: 'Cell Block A',
        aiEnabled: true,
        stream: null,
        detections: [
          { type: 'Person', confidence: 0.94, bbox: { x: 120, y: 80, width: 100, height: 160 } },
          { type: 'Motion', confidence: 0.87, bbox: { x: 300, y: 120, width: 80, height: 100 } }
        ]
      },
      {
        id: 'DEMO-002',
        name: 'Recreation Area - AI Detection',
        status: 'active' as const,
        zone: 'Recreation',
        aiEnabled: true,
        stream: null,
        detections: [
          { type: 'Group Activity', confidence: 0.92, bbox: { x: 200, y: 150, width: 200, height: 180 } }
        ]
      },
      {
        id: 'DEMO-003',
        name: 'Dining Hall - Crowd Analysis',
        status: 'active' as const,
        zone: 'Dining Hall',
        aiEnabled: true,
        stream: null,
        detections: [
          { type: 'Crowd Density', confidence: 0.89, bbox: { x: 50, y: 100, width: 400, height: 250 } }
        ]
      },
      {
        id: 'DEMO-004',
        name: 'Perimeter - Security Alert',
        status: 'active' as const,
        zone: 'Perimeter',
        aiEnabled: true,
        stream: null,
        detections: [
          { type: 'Unauthorized Access', confidence: 0.96, bbox: { x: 350, y: 80, width: 120, height: 200 } }
        ]
      }
    ];

    // Generate streams for demo cameras
    const camerasWithStreams = cameras.map(camera => {
      const simulator = new CameraStreamSimulator();
      const stream = simulator.generateMockStream(camera.id);
      return { ...camera, stream };
    });

    setSimulatedCameras(camerasWithStreams);
  };

  const startLiveDemo = () => {
    setIsStreaming(true);
    toast.success('Live streaming demo started');
    
    // Simulate real-time events
    setTimeout(() => {
      toast.warning('AI Detection: Suspicious behavior detected in Cell Block A');
    }, 3000);

    setTimeout(() => {
      toast.error('CRITICAL: Violence detected - Security response initiated');
    }, 6000);
  };

  const stopLiveDemo = () => {
    setIsStreaming(false);
    toast.info('Live streaming demo stopped');
  };

  const testVideoCall = () => {
    setShowVideoCall(true);
    toast.info('Video call demo initiated');
  };

  const mockContacts = [
    { id: '1', name: 'Security Chief', role: 'Senior Officer', isOnline: true },
    { id: '2', name: 'Medical Team', role: 'Healthcare', isOnline: true },
    { id: '3', name: 'Warden Office', role: 'Administration', isOnline: false },
  ];

  const currentUser = { id: 'demo', name: 'Demo User', role: 'Operator', isOnline: true };

  const demoFeatures = [
    {
      title: 'Real-time Video Streaming',
      description: 'WebRTC-powered live camera feeds with AI detection overlays',
      icon: <Video className="w-5 h-5" />,
      action: () => setSelectedDemo('live-streaming')
    },
    {
      title: 'Video Communication',
      description: 'Instant video calls between security personnel',
      icon: <Phone className="w-5 h-5" />,
      action: () => setSelectedDemo('video-calls')
    },
    {
      title: 'AI-Enhanced Surveillance',
      description: 'Real-time AI analysis with detection overlays',
      icon: <Zap className="w-5 h-5" />,
      action: () => setSelectedDemo('ai-detection')
    },
    {
      title: 'Multi-Camera Grid',
      description: 'Simultaneous monitoring of multiple camera feeds',
      icon: <Monitor className="w-5 h-5" />,
      action: () => setSelectedDemo('grid-view')
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-medium mb-2">WebRTC Live Demo</h1>
        <p className="text-muted-foreground">
          Experience real-time video streaming, AI detection, and secure communication
        </p>
      </div>

      {/* Feature Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {demoFeatures.map((feature, index) => (
          <Card key={index} className="p-4 cursor-pointer hover:shadow-lg transition-shadow" onClick={feature.action}>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/10 rounded-lg">
                {feature.icon}
              </div>
              <h3 className="font-medium">{feature.title}</h3>
            </div>
            <p className="text-sm text-muted-foreground">{feature.description}</p>
          </Card>
        ))}
      </div>

      {/* Demo Content */}
      <Tabs value={selectedDemo} onValueChange={setSelectedDemo} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="live-streaming">Live Streaming</TabsTrigger>
          <TabsTrigger value="video-calls">Video Calls</TabsTrigger>
          <TabsTrigger value="ai-detection">AI Detection</TabsTrigger>
          <TabsTrigger value="grid-view">Grid View</TabsTrigger>
        </TabsList>

        <TabsContent value="live-streaming" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Live Camera Feed Demo</h3>
              <div className="flex items-center gap-2">
                {isStreaming ? (
                  <Button onClick={stopLiveDemo} variant="destructive">
                    <Square className="w-4 h-4 mr-1" />
                    Stop Demo
                  </Button>
                ) : (
                  <Button onClick={startLiveDemo}>
                    <Play className="w-4 h-4 mr-1" />
                    Start Demo
                  </Button>
                )}
              </div>
            </div>

            {simulatedCameras.length > 0 && (
              <VideoPlayer
                stream={simulatedCameras[0].stream}
                cameraId={simulatedCameras[0].id}
                cameraName={simulatedCameras[0].name}
                status={simulatedCameras[0].status}
                isLive={isStreaming}
                aiEnabled={simulatedCameras[0].aiEnabled}
                detections={isStreaming ? simulatedCameras[0].detections : []}
                className="w-full"
              />
            )}

            <div className="mt-4 grid grid-cols-3 gap-4">
              <div className="p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                <p className="text-sm font-medium text-green-700 dark:text-green-300">Stream Quality</p>
                <p className="text-lg font-medium text-green-600">1080p @ 30fps</p>
              </div>
              <div className="p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <p className="text-sm font-medium text-blue-700 dark:text-blue-300">Latency</p>
                <p className="text-lg font-medium text-blue-600">&lt; 200ms</p>
              </div>
              <div className="p-3 bg-purple-50 dark:bg-purple-950 rounded-lg">
                <p className="text-sm font-medium text-purple-700 dark:text-purple-300">AI Processing</p>
                <p className="text-lg font-medium text-purple-600">Real-time</p>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="video-calls" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-medium mb-4">Security Communication</h3>
              <QuickCall
                contacts={mockContacts}
                onStartCall={(contact, type) => {
                  toast.success(`Starting ${type} call with ${contact.name}`);
                  setShowVideoCall(true);
                }}
                onEmergencyCall={() => {
                  toast.error('Emergency call initiated - All units respond');
                  setShowVideoCall(true);
                }}
              />
            </Card>

            <Card className="p-6">
              <h3 className="font-medium mb-4">Communication Features</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Video className="w-5 h-5 text-blue-500" />
                  <div>
                    <p className="font-medium">HD Video Calls</p>
                    <p className="text-sm text-muted-foreground">Crystal clear communication</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Monitor className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium">Screen Sharing</p>
                    <p className="text-sm text-muted-foreground">Share camera feeds and documents</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                  <Radio className="w-5 h-5 text-orange-500" />
                  <div>
                    <p className="font-medium">Emergency Broadcast</p>
                    <p className="text-sm text-muted-foreground">Instant facility-wide alerts</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ai-detection" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-medium mb-4">AI-Powered Detection Systems</h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                {simulatedCameras.length > 0 && (
                  <VideoPlayer
                    stream={simulatedCameras[1].stream}
                    cameraId={simulatedCameras[1].id}
                    cameraName={simulatedCameras[1].name}
                    status={simulatedCameras[1].status}
                    isLive={true}
                    aiEnabled={true}
                    detections={simulatedCameras[1].detections}
                    className="w-full"
                  />
                )}
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Detection Capabilities</h4>
                <div className="space-y-2">
                  {[
                    { type: 'Violence Detection', confidence: 94, status: 'active' },
                    { type: 'Crowd Analysis', confidence: 89, status: 'active' },
                    { type: 'Object Recognition', confidence: 96, status: 'active' },
                    { type: 'Behavioral Analysis', confidence: 87, status: 'active' },
                    { type: 'Face Recognition', confidence: 98, status: 'active' },
                  ].map((detection, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium">{detection.type}</span>
                      </div>
                      <Badge variant="outline">{detection.confidence}%</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="grid-view" className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-medium">Multi-Camera Grid View</h3>
              <div className="flex items-center gap-2">
                <Badge variant="outline">4 Cameras Active</Badge>
                <Button variant="outline" size="sm">
                  <Download className="w-4 h-4 mr-1" />
                  Export Grid
                </Button>
              </div>
            </div>

            <VideoGrid
              cameras={simulatedCameras}
              selectedCamera={simulatedCameras[0]?.id}
              onCameraSelect={(id) => toast.info(`Selected camera: ${id}`)}
              gridSize={4}
            />

            <div className="mt-4 grid grid-cols-4 gap-4">
              {simulatedCameras.slice(0, 4).map((camera, index) => (
                <div key={camera.id} className="p-3 bg-muted/50 rounded-lg text-center">
                  <p className="font-medium text-sm">{camera.name}</p>
                  <p className="text-xs text-muted-foreground">{camera.zone}</p>
                  <div className="flex items-center justify-center gap-2 mt-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs">Active</span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Video Call Demo */}
      <VideoCall
        isOpen={showVideoCall}
        onClose={() => setShowVideoCall(false)}
        participants={mockContacts.filter(c => c.isOnline)}
        currentUser={currentUser}
        callType="video"
      />
    </div>
  );
}