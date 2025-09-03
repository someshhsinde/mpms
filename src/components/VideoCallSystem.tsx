import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Video, VideoOff, Mic, MicOff, Phone, PhoneOff, 
  Monitor, Users, Clock, Calendar, AlertTriangle,
  Settings, Maximize2, Minimize2, Volume2, VolumeX,
  Camera, User, Shield, Video as Recording
} from 'lucide-react';
import { format, addMinutes } from 'date-fns';
import { toast } from 'sonner';
import Webcam from 'react-webcam';

// Types
interface VirtualVisit {
  id: string;
  inmateId: string;
  inmateName: string;
  visitorId: string;
  visitorName: string;
  scheduledTime: Date;
  duration: number; // in minutes
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  callId?: string;
  recordingEnabled: boolean;
  supervisorRequired: boolean;
  notes?: string;
}

interface CallState {
  isConnected: boolean;
  isCalling: boolean;
  isReceiving: boolean;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  isMuted: boolean;
  isVideoEnabled: boolean;
  callDuration: number;
  callQuality: 'excellent' | 'good' | 'poor';
}

// Video Call Component
export const VideoCallInterface: React.FC<{
  visit: VirtualVisit;
  onEnd: () => void;
}> = ({ visit, onEnd }) => {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [callState, setCallState] = useState<CallState>({
    isConnected: false,
    isCalling: false,
    isReceiving: false,
    localStream: null,
    remoteStream: null,
    isMuted: false,
    isVideoEnabled: true,
    callDuration: 0,
    callQuality: 'good'
  });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const callTimerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Initialize local media stream
    initializeMedia();
    
    return () => {
      // Cleanup
      if (callState.localStream) {
        callState.localStream.getTracks().forEach(track => track.stop());
      }
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current);
      }
    };
  }, []);

  const initializeMedia = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      
      setCallState(prev => ({ ...prev, localStream: stream }));
    } catch (error) {
      console.error('Failed to access media devices:', error);
      toast.error('Failed to access camera/microphone');
    }
  };

  const startCall = () => {
    setCallState(prev => ({ ...prev, isCalling: true }));
    
    // Simulate connection after 2 seconds
    setTimeout(() => {
      setCallState(prev => ({ 
        ...prev, 
        isConnected: true, 
        isCalling: false 
      }));
      
      // Start call timer
      callTimerRef.current = setInterval(() => {
        setCallState(prev => ({ 
          ...prev, 
          callDuration: prev.callDuration + 1 
        }));
      }, 1000);
      
      toast.success('Call connected');
    }, 2000);
  };

  const endCall = () => {
    if (callTimerRef.current) {
      clearInterval(callTimerRef.current);
    }
    
    if (callState.localStream) {
      callState.localStream.getTracks().forEach(track => track.stop());
    }
    
    setCallState(prev => ({ 
      ...prev, 
      isConnected: false,
      callDuration: 0 
    }));
    
    toast.info('Call ended');
    onEnd();
  };

  const toggleMute = () => {
    if (callState.localStream) {
      const audioTrack = callState.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setCallState(prev => ({ ...prev, isMuted: !prev.isMuted }));
      }
    }
  };

  const toggleVideo = () => {
    if (callState.localStream) {
      const videoTrack = callState.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setCallState(prev => ({ ...prev, isVideoEnabled: !prev.isVideoEnabled }));
      }
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`relative ${isFullscreen ? 'fixed inset-0 z-50 bg-black' : ''}`}>
      <div className="relative h-[600px] bg-gray-900 rounded-lg overflow-hidden">
        {/* Remote Video (Main) */}
        <div className="absolute inset-0">
          {callState.isConnected ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-white">
                <User className="h-24 w-24 mx-auto mb-4 text-gray-600" />
                <p className="text-xl">{visit.visitorName}</p>
                <p className="text-sm text-gray-400 mt-2">
                  {callState.isCalling ? 'Calling...' : 'Waiting to connect...'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Local Video (Picture-in-Picture) */}
        <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden shadow-lg">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {!callState.isVideoEnabled && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <VideoOff className="h-8 w-8 text-gray-500" />
            </div>
          )}
        </div>

        {/* Call Info Overlay */}
        <div className="absolute top-4 left-4 space-y-2">
          <Badge variant={callState.isConnected ? 'default' : 'secondary'}>
            {callState.isConnected ? 'Connected' : 'Not Connected'}
          </Badge>
          {callState.isConnected && (
            <>
              <Badge variant="outline" className="bg-black/50 text-white">
                {formatDuration(callState.callDuration)}
              </Badge>
              <Badge 
                variant="outline" 
                className={`bg-black/50 text-white ${
                  callState.callQuality === 'excellent' ? 'text-green-400' :
                  callState.callQuality === 'good' ? 'text-yellow-400' :
                  'text-red-400'
                }`}
              >
                {callState.callQuality} quality
              </Badge>
            </>
          )}
          {visit.recordingEnabled && (
            <Badge variant="destructive" className="animate-pulse">
              <Recording className="h-3 w-3 mr-1" />
              Recording
            </Badge>
          )}
        </div>

        {/* Controls */}
        {showControls && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
            <div className="flex items-center justify-center gap-4">
              <Button
                size="lg"
                variant={callState.isMuted ? 'destructive' : 'secondary'}
                className="rounded-full"
                onClick={toggleMute}
              >
                {callState.isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
              </Button>

              <Button
                size="lg"
                variant={callState.isVideoEnabled ? 'secondary' : 'destructive'}
                className="rounded-full"
                onClick={toggleVideo}
              >
                {callState.isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </Button>

              {!callState.isConnected ? (
                <Button
                  size="lg"
                  variant="default"
                  className="rounded-full px-8"
                  onClick={startCall}
                  disabled={callState.isCalling}
                >
                  <Phone className="h-5 w-5 mr-2" />
                  {callState.isCalling ? 'Calling...' : 'Start Call'}
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant="destructive"
                  className="rounded-full px-8"
                  onClick={endCall}
                >
                  <PhoneOff className="h-5 w-5 mr-2" />
                  End Call
                </Button>
              )}

              <Button
                size="lg"
                variant="secondary"
                className="rounded-full"
                onClick={() => setIsFullscreen(!isFullscreen)}
              >
                {isFullscreen ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
              </Button>
            </div>

            {/* Visit Info */}
            <div className="mt-4 text-center text-white">
              <p className="text-sm opacity-75">Virtual Visit</p>
              <p className="font-medium">{visit.inmateName} - {visit.visitorName}</p>
              <p className="text-xs opacity-75">Max duration: {visit.duration} minutes</p>
            </div>
          </div>
        )}
      </div>

      {/* Show/Hide Controls Toggle */}
      <button
        className="absolute top-1/2 left-2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full"
        onClick={() => setShowControls(!showControls)}
      >
        {showControls ? <VideoOff className="h-4 w-4" /> : <Video className="h-4 w-4" />}
      </button>
    </div>
  );
};

// Virtual Visit Management Component
export const VirtualVisitManagement: React.FC = () => {
  const [visits, setVisits] = useState<VirtualVisit[]>([
    {
      id: '1',
      inmateId: 'INM001',
      inmateName: 'John Doe',
      visitorId: 'VIS001',
      visitorName: 'Jane Doe',
      scheduledTime: new Date(),
      duration: 30,
      status: 'scheduled',
      recordingEnabled: true,
      supervisorRequired: false
    },
    {
      id: '2',
      inmateId: 'INM002',
      inmateName: 'Mike Smith',
      visitorId: 'VIS002',
      visitorName: 'Sarah Smith',
      scheduledTime: addMinutes(new Date(), 60),
      duration: 20,
      status: 'scheduled',
      recordingEnabled: true,
      supervisorRequired: true
    }
  ]);
  
  const [activeCall, setActiveCall] = useState<VirtualVisit | null>(null);
  const [selectedTab, setSelectedTab] = useState('scheduled');

  const startVisit = (visit: VirtualVisit) => {
    setActiveCall(visit);
    setVisits(prev => prev.map(v => 
      v.id === visit.id ? { ...v, status: 'ongoing' } : v
    ));
    toast.success(`Virtual visit started for ${visit.inmateName}`);
  };

  const endVisit = () => {
    if (activeCall) {
      setVisits(prev => prev.map(v => 
        v.id === activeCall.id ? { ...v, status: 'completed' } : v
      ));
    }
    setActiveCall(null);
  };

  const cancelVisit = (visitId: string) => {
    setVisits(prev => prev.map(v => 
      v.id === visitId ? { ...v, status: 'cancelled' } : v
    ));
    toast.info('Visit cancelled');
  };

  const getStatusColor = (status: VirtualVisit['status']) => {
    switch (status) {
      case 'scheduled': return 'default';
      case 'ongoing': return 'destructive';
      case 'completed': return 'secondary';
      case 'cancelled': return 'outline';
    }
  };

  if (activeCall) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Virtual Visit in Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <VideoCallInterface visit={activeCall} onEnd={endVisit} />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Video className="h-5 w-5" />
              Virtual Visit Management
            </CardTitle>
            <Button>
              <Calendar className="h-4 w-4 mr-2" />
              Schedule Visit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
              <TabsTrigger value="ongoing">Ongoing</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
              <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
            </TabsList>

            <TabsContent value="scheduled">
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {visits.filter(v => v.status === 'scheduled').map(visit => (
                    <Card key={visit.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{visit.inmateName}</h4>
                              <Badge variant={getStatusColor(visit.status)}>
                                {visit.status}
                              </Badge>
                              {visit.supervisorRequired && (
                                <Badge variant="outline">
                                  <Shield className="h-3 w-3 mr-1" />
                                  Supervised
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Visitor: {visit.visitorName}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                {format(visit.scheduledTime, 'PPp')}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {visit.duration} minutes
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => startVisit(visit)}
                            >
                              <Phone className="h-4 w-4 mr-1" />
                              Start
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => cancelVisit(visit.id)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="ongoing">
              <div className="text-center py-8 text-muted-foreground">
                {visits.filter(v => v.status === 'ongoing').length === 0 
                  ? 'No ongoing visits' 
                  : `${visits.filter(v => v.status === 'ongoing').length} visit(s) in progress`}
              </div>
            </TabsContent>

            <TabsContent value="completed">
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {visits.filter(v => v.status === 'completed').map(visit => (
                    <Card key={visit.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{visit.inmateName} - {visit.visitorName}</h4>
                            <p className="text-sm text-muted-foreground">
                              {format(visit.scheduledTime, 'PPp')}
                            </p>
                          </div>
                          <Badge variant={getStatusColor(visit.status)}>
                            {visit.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="cancelled">
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {visits.filter(v => v.status === 'cancelled').map(visit => (
                    <Card key={visit.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium">{visit.inmateName} - {visit.visitorName}</h4>
                            <p className="text-sm text-muted-foreground">
                              Was scheduled for: {format(visit.scheduledTime, 'PPp')}
                            </p>
                          </div>
                          <Badge variant={getStatusColor(visit.status)}>
                            {visit.status}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">8 completed, 4 pending</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Average Duration</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24 min</div>
            <p className="text-xs text-muted-foreground">Per visit</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Supervised Visits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Technical Issues</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">0</div>
            <p className="text-xs text-muted-foreground text-green-500">All systems operational</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
