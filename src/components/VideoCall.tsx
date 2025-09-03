import { useState, useEffect, useRef } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { 
  Phone, 
  PhoneCall, 
  PhoneOff, 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX,
  Monitor,
  MessageSquare,
  Settings,
  Users,
  Clock,
  Signal
} from 'lucide-react';
import { WebRTCService } from '../utils/webrtc';
import { cn } from './ui/utils';

interface CallParticipant {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  isOnline: boolean;
  lastSeen?: string;
}

interface VideoCallProps {
  isOpen: boolean;
  onClose: () => void;
  participants: CallParticipant[];
  currentUser: CallParticipant;
  callType: 'video' | 'audio' | 'emergency';
}

export function VideoCall({ isOpen, onClose, participants, currentUser, callType }: VideoCallProps) {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(callType === 'video');
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [connectionQuality, setConnectionQuality] = useState<'excellent' | 'good' | 'poor'>('good');

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const webrtcServiceRef = useRef<WebRTCService | null>(null);

  useEffect(() => {
    if (isOpen && !webrtcServiceRef.current) {
      webrtcServiceRef.current = new WebRTCService();
      initializeCall();
    }

    return () => {
      if (webrtcServiceRef.current) {
        webrtcServiceRef.current.close();
        webrtcServiceRef.current = null;
      }
    };
  }, [isOpen]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isCallActive) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isCallActive]);

  const initializeCall = async () => {
    if (!webrtcServiceRef.current) return;

    try {
      const stream = await webrtcServiceRef.current.getUserMedia({
        video: isVideoEnabled,
        audio: isAudioEnabled
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }

      webrtcServiceRef.current.onRemoteStream = (remoteStream) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStream;
        }
      };

      webrtcServiceRef.current.onConnectionStateChange = (state) => {
        if (state === 'connected') {
          setIsCallActive(true);
        } else if (state === 'disconnected' || state === 'failed') {
          setIsCallActive(false);
        }
      };

    } catch (error) {
      console.error('Error initializing call:', error);
    }
  };

  const startCall = async () => {
    if (!webrtcServiceRef.current) return;

    try {
      await webrtcServiceRef.current.initializePeerConnection();
      
      const localStream = webrtcServiceRef.current.localStreamObject;
      if (localStream) {
        webrtcServiceRef.current.addLocalStream(localStream);
      }

      const offer = await webrtcServiceRef.current.createOffer();
      // In a real implementation, you would send this offer to the remote peer
      console.log('Call offer created:', offer);
      
      // Simulate call connection for demo
      setTimeout(() => {
        setIsCallActive(true);
      }, 2000);

    } catch (error) {
      console.error('Error starting call:', error);
    }
  };

  const endCall = () => {
    if (webrtcServiceRef.current) {
      webrtcServiceRef.current.close();
      webrtcServiceRef.current = null;
    }
    setIsCallActive(false);
    setCallDuration(0);
    onClose();
  };

  const toggleVideo = async () => {
    if (!webrtcServiceRef.current) return;

    if (isVideoEnabled) {
      // Turn off video
      const stream = webrtcServiceRef.current.localStreamObject;
      if (stream) {
        stream.getVideoTracks().forEach(track => track.stop());
      }
    } else {
      // Turn on video
      try {
        const stream = await webrtcServiceRef.current.getUserMedia({
          video: true,
          audio: isAudioEnabled
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error enabling video:', error);
      }
    }

    setIsVideoEnabled(!isVideoEnabled);
  };

  const toggleAudio = () => {
    const stream = webrtcServiceRef.current?.localStreamObject;
    if (stream) {
      stream.getAudioTracks().forEach(track => {
        track.enabled = !isAudioEnabled;
      });
    }
    setIsAudioEnabled(!isAudioEnabled);
  };

  const toggleScreenShare = async () => {
    if (!webrtcServiceRef.current) return;

    try {
      if (isScreenSharing) {
        // Stop screen sharing, return to camera
        const stream = await webrtcServiceRef.current.getUserMedia({
          video: isVideoEnabled,
          audio: isAudioEnabled
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } else {
        // Start screen sharing
        const displayStream = await webrtcServiceRef.current.getDisplayMedia();
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = displayStream;
        }
      }
      setIsScreenSharing(!isScreenSharing);
    } catch (error) {
      console.error('Error toggling screen share:', error);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getConnectionQualityIcon = () => {
    switch (connectionQuality) {
      case 'excellent':
        return <Signal className="w-4 h-4 text-green-500" />;
      case 'good':
        return <Signal className="w-4 h-4 text-yellow-500" />;
      case 'poor':
        return <Signal className="w-4 h-4 text-red-500" />;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh] p-0">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Badge variant={callType === 'emergency' ? 'destructive' : 'default'}>
                {callType.toUpperCase()}
              </Badge>
              <h3 className="font-medium">
                {callType === 'emergency' ? 'Emergency Call' : 'Security Conference'}
              </h3>
              {isCallActive && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {formatDuration(callDuration)}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              {getConnectionQualityIcon()}
              <Badge variant="outline" className="text-xs">
                {participants.length + 1} participants
              </Badge>
            </div>
          </div>

          {/* Video Area */}
          <div className="flex-1 relative bg-black">
            {isCallActive ? (
              <div className="grid grid-cols-2 gap-2 h-full p-2">
                {/* Remote Video */}
                <div className="relative rounded-lg overflow-hidden">
                  <video
                    ref={remoteVideoRef}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                  />
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="outline" className="text-xs bg-black/60 text-white border-white/20">
                      {participants[0]?.name || 'Remote User'}
                    </Badge>
                  </div>
                </div>

                {/* Local Video */}
                <div className="relative rounded-lg overflow-hidden">
                  <video
                    ref={localVideoRef}
                    className="w-full h-full object-cover"
                    autoPlay
                    playsInline
                    muted
                  />
                  <div className="absolute bottom-2 left-2">
                    <Badge variant="outline" className="text-xs bg-black/60 text-white border-white/20">
                      You {isScreenSharing ? '(Screen)' : ''}
                    </Badge>
                  </div>

                  {!isVideoEnabled && (
                    <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
                      <Avatar className="w-16 h-16">
                        <AvatarImage src={currentUser.avatar} />
                        <AvatarFallback>
                          {currentUser.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center text-white">
                  <div className="mb-4">
                    <Avatar className="w-24 h-24 mx-auto mb-4">
                      <AvatarImage src={participants[0]?.avatar} />
                      <AvatarFallback>
                        {participants[0]?.name?.slice(0, 2).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <h3 className="text-xl font-medium mb-2">
                      {participants[0]?.name || 'Unknown User'}
                    </h3>
                    <p className="text-gray-400">{participants[0]?.role}</p>
                  </div>
                  
                  {!isCallActive && (
                    <Button onClick={startCall} size="lg" className="rounded-full">
                      <PhoneCall className="w-5 h-5 mr-2" />
                      Start Call
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 border-t bg-background">
            <div className="flex items-center justify-center gap-2">
              <Button
                variant={isAudioEnabled ? "default" : "destructive"}
                size="lg"
                onClick={toggleAudio}
                className="rounded-full w-12 h-12 p-0"
              >
                {isAudioEnabled ? (
                  <Mic className="w-5 h-5" />
                ) : (
                  <MicOff className="w-5 h-5" />
                )}
              </Button>

              <Button
                variant={isVideoEnabled ? "default" : "destructive"}
                size="lg"
                onClick={toggleVideo}
                className="rounded-full w-12 h-12 p-0"
              >
                {isVideoEnabled ? (
                  <Video className="w-5 h-5" />
                ) : (
                  <VideoOff className="w-5 h-5" />
                )}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={toggleScreenShare}
                className={cn(
                  "rounded-full w-12 h-12 p-0",
                  isScreenSharing && "bg-blue-500 text-white"
                )}
              >
                <Monitor className="w-5 h-5" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="rounded-full w-12 h-12 p-0"
              >
                <MessageSquare className="w-5 h-5" />
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="rounded-full w-12 h-12 p-0"
              >
                <Settings className="w-5 h-5" />
              </Button>

              <Button
                variant="destructive"
                size="lg"
                onClick={endCall}
                className="rounded-full w-12 h-12 p-0"
              >
                <PhoneOff className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Quick call component for initiating calls
interface QuickCallProps {
  contacts: CallParticipant[];
  onStartCall: (participant: CallParticipant, type: 'video' | 'audio') => void;
  onEmergencyCall: () => void;
}

export function QuickCall({ contacts, onStartCall, onEmergencyCall }: QuickCallProps) {
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium">Quick Call</h3>
        <Button variant="destructive" size="sm" onClick={onEmergencyCall}>
          Emergency
        </Button>
      </div>

      <div className="space-y-2">
        {contacts.map((contact) => (
          <div key={contact.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={contact.avatar} />
                  <AvatarFallback className="text-xs">
                    {contact.name.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className={cn(
                  "absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background",
                  contact.isOnline ? "bg-green-500" : "bg-gray-400"
                )} />
              </div>
              <div>
                <p className="text-sm font-medium">{contact.name}</p>
                <p className="text-xs text-muted-foreground">{contact.role}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onStartCall(contact, 'audio')}
                disabled={!contact.isOnline}
              >
                <Phone className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onStartCall(contact, 'video')}
                disabled={!contact.isOnline}
              >
                <Video className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}