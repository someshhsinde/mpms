import { useEffect, useRef, useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  Minimize, 
  RotateCcw,
  Camera,
  Mic,
  MicOff,
  PhoneCall,
  PhoneOff,
  Circle,
  Square,
  Download,
  Settings,
  Zap
} from 'lucide-react';
import { cn } from './ui/utils';

interface VideoPlayerProps {
  stream?: MediaStream;
  cameraId: string;
  cameraName: string;
  status: 'active' | 'offline' | 'maintenance';
  isLive?: boolean;
  aiEnabled?: boolean;
  detections?: Array<{
    type: string;
    confidence: number;
    bbox?: { x: number; y: number; width: number; height: number };
  }>;
  onFullscreen?: () => void;
  onRecord?: () => void;
  onSnapshot?: () => void;
  className?: string;
}

export function VideoPlayer({
  stream,
  cameraId,
  cameraName,
  status,
  isLive = true,
  aiEnabled = false,
  detections = [],
  onFullscreen,
  onRecord,
  onSnapshot,
  className
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState([0.5]);
  const [isRecording, setIsRecording] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [controlsTimeout, setControlsTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume[0];
    }
  }, [volume]);

  useEffect(() => {
    // Draw AI detections overlay
    if (canvasRef.current && videoRef.current && detections.length > 0) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        detections.forEach((detection) => {
          if (detection.bbox) {
            const { x, y, width, height } = detection.bbox;
            
            // Draw bounding box
            ctx.strokeStyle = detection.confidence > 0.8 ? '#00ff00' : '#ffff00';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, width, height);
            
            // Draw label
            ctx.fillStyle = detection.confidence > 0.8 ? '#00ff00' : '#ffff00';
            ctx.font = '12px Arial';
            ctx.fillText(
              `${detection.type} (${(detection.confidence * 100).toFixed(1)}%)`,
              x,
              y - 5
            );
          }
        });
      }
    }
  }, [detections]);

  const handlePlayPause = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleRecord = () => {
    setIsRecording(!isRecording);
    onRecord?.();
  };

  const handleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
    onFullscreen?.();
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeout) {
      clearTimeout(controlsTimeout);
    }
    const timeout = setTimeout(() => setShowControls(false), 3000);
    setControlsTimeout(timeout);
  };

  const takeSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx) {
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Download the snapshot
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `snapshot-${cameraId}-${new Date().getTime()}.png`;
            a.click();
            URL.revokeObjectURL(url);
          }
        });
      }
    }
    onSnapshot?.();
  };

  return (
    <Card className={cn("relative overflow-hidden bg-black", className)}>
      {/* Video Element */}
      <div 
        className="relative aspect-video w-full"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setShowControls(false)}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
          muted={isMuted}
        />
        
        {/* AI Detection Overlay */}
        {aiEnabled && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={{ opacity: 0.8 }}
          />
        )}

        {/* Status Indicators */}
        <div className="absolute top-2 left-2 flex items-center gap-2">
          <Badge 
            variant={status === 'active' ? 'default' : status === 'maintenance' ? 'secondary' : 'destructive'}
            className="text-xs"
          >
            {isLive && status === 'active' && (
              <div className="w-2 h-2 bg-red-500 rounded-full mr-1 animate-pulse" />
            )}
            {status.toUpperCase()}
          </Badge>
          
          {aiEnabled && (
            <Badge variant="outline" className="text-xs bg-blue-500/20 text-blue-300 border-blue-500">
              <Zap className="w-3 h-3 mr-1" />
              AI
            </Badge>
          )}
          
          {isRecording && (
            <Badge variant="destructive" className="text-xs animate-pulse">
              <Circle className="w-3 h-3 mr-1 fill-current" />
              REC
            </Badge>
          )}
        </div>

        {/* Camera Info */}
        <div className="absolute top-2 right-2 text-right">
          <p className="text-white text-sm font-medium drop-shadow-lg">{cameraName}</p>
          <p className="text-white/80 text-xs drop-shadow-lg">{cameraId}</p>
        </div>

        {/* Offline Overlay */}
        {status === 'offline' && (
          <div className="absolute inset-0 bg-black/80 flex items-center justify-center">
            <div className="text-center">
              <Camera className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-white font-medium">Camera Offline</p>
              <p className="text-gray-400 text-sm">No signal detected</p>
            </div>
          </div>
        )}

        {/* Controls Overlay */}
        {showControls && status === 'active' && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent">
            {/* Bottom Controls */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handlePlayPause}
                    className="text-white hover:bg-white/20"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleMute}
                    className="text-white hover:bg-white/20"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" />
                    ) : (
                      <Volume2 className="w-4 h-4" />
                    )}
                  </Button>

                  <div className="w-20">
                    <Slider
                      value={volume}
                      onValueChange={setVolume}
                      max={1}
                      step={0.1}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={takeSnapshot}
                    className="text-white hover:bg-white/20"
                  >
                    <Camera className="w-4 h-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleRecord}
                    className={cn(
                      "text-white hover:bg-white/20",
                      isRecording && "text-red-400"
                    )}
                  >
                    {isRecording ? (
                      <Square className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4 fill-current" />
                    )}
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-white hover:bg-white/20"
                  >
                    <Settings className="w-4 h-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleFullscreen}
                    className="text-white hover:bg-white/20"
                  >
                    {isFullscreen ? (
                      <Minimize className="w-4 h-4" />
                    ) : (
                      <Maximize className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Live indicator */}
              {isLive && (
                <div className="flex items-center justify-center">
                  <div className="bg-red-500 text-white px-2 py-1 rounded text-xs font-medium flex items-center gap-1">
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    LIVE
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* AI Detections Info */}
        {aiEnabled && detections.length > 0 && (
          <div className="absolute bottom-2 left-2">
            <div className="bg-black/60 rounded px-2 py-1 text-xs text-white">
              {detections.length} detection{detections.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}

// Video grid component for multiple camera feeds
interface VideoGridProps {
  cameras: Array<{
    id: string;
    name: string;
    status: 'active' | 'offline' | 'maintenance';
    stream?: MediaStream;
    aiEnabled?: boolean;
    detections?: Array<{
      type: string;
      confidence: number;
      bbox?: { x: number; y: number; width: number; height: number };
    }>;
  }>;
  selectedCamera?: string;
  onCameraSelect?: (cameraId: string) => void;
  gridSize?: 1 | 4 | 9 | 16;
}

export function VideoGrid({
  cameras,
  selectedCamera,
  onCameraSelect,
  gridSize = 4
}: VideoGridProps) {
  const getGridClass = () => {
    switch (gridSize) {
      case 1:
        return 'grid-cols-1';
      case 4:
        return 'grid-cols-2';
      case 9:
        return 'grid-cols-3';
      case 16:
        return 'grid-cols-4';
      default:
        return 'grid-cols-2';
    }
  };

  return (
    <div className={`grid ${getGridClass()} gap-4`}>
      {cameras.slice(0, gridSize).map((camera) => (
        <div
          key={camera.id}
          className={cn(
            "cursor-pointer transition-all",
            selectedCamera === camera.id && "ring-2 ring-primary"
          )}
          onClick={() => onCameraSelect?.(camera.id)}
        >
          <VideoPlayer
            stream={camera.stream}
            cameraId={camera.id}
            cameraName={camera.name}
            status={camera.status}
            aiEnabled={camera.aiEnabled}
            detections={camera.detections}
            className="h-full"
          />
        </div>
      ))}
    </div>
  );
}