import React, { useEffect, useRef, useState } from 'react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Play, Pause, Maximize, Settings, RefreshCw, Wifi, WifiOff, Monitor, Camera, Info } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

interface RTSPPlayerProps {
  streamUrl: string;
  cameraName: string;
  cameraId: string;
  status: 'active' | 'inactive' | 'maintenance';
  aiEnabled?: boolean;
  credentials?: { username: string; password: string };
  ip?: string;
  port?: number;
  streamPath?: string;
  resolution?: string;
  fps?: number;
  detections?: Array<{
    type: string;
    confidence: number;
    bbox?: { x: number; y: number; width: number; height: number };
  }>;
  className?: string;
}

export function RTSPPlayer({
  streamUrl,
  cameraName,
  cameraId,
  status,
  aiEnabled = false,
  credentials,
  ip,
  port,
  streamPath,
  resolution,
  fps,
  detections = [],
  className = ''
}: RTSPPlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected' | 'error'>('disconnected');
  const [showSettings, setShowSettings] = useState(false);
  const [frameCount, setFrameCount] = useState(0);
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    // Simulate RTSP stream connection
    if (status === 'active' && isPlaying) {
      setConnectionStatus('connecting');
      
      // Simulate connection delay
      const connectTimeout = setTimeout(() => {
        setConnectionStatus('connected');
        startSimulatedStream();
      }, 2000);

      return () => clearTimeout(connectTimeout);
    } else {
      setConnectionStatus('disconnected');
    }
  }, [isPlaying, status]);

  const startSimulatedStream = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    canvas.width = 640;
    canvas.height = 480;

    let animationFrame: number;
    let frame = 0;

    const drawFrame = () => {
      // Clear canvas
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Simulate video content with moving elements
      const time = Date.now() / 1000;
      
      // Draw background grid (simulating prison environment)
      ctx.strokeStyle = '#333';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 50) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Simulate moving objects (people/activity)
      ctx.fillStyle = '#4f46e5';
      const x1 = 100 + Math.sin(time * 0.5) * 50;
      const y1 = 200 + Math.cos(time * 0.3) * 30;
      ctx.fillRect(x1, y1, 40, 80);

      ctx.fillStyle = '#059669';
      const x2 = 300 + Math.cos(time * 0.7) * 70;
      const y2 = 150 + Math.sin(time * 0.4) * 40;
      ctx.fillRect(x2, y2, 35, 75);

      // Draw AI detections overlay
      if (aiEnabled && detections.length > 0) {
        detections.forEach((detection, index) => {
          const bbox = detection.bbox || { 
            x: 100 + index * 150, 
            y: 100 + index * 50, 
            width: 80, 
            height: 120 
          };
          
          // Detection box
          ctx.strokeStyle = detection.type === 'Person' ? '#22c55e' : '#f59e0b';
          ctx.lineWidth = 2;
          ctx.strokeRect(bbox.x, bbox.y, bbox.width, bbox.height);
          
          // Label background
          ctx.fillStyle = detection.type === 'Person' ? '#22c55e' : '#f59e0b';
          ctx.fillRect(bbox.x, bbox.y - 25, 120, 20);
          
          // Label text
          ctx.fillStyle = '#ffffff';
          ctx.font = '12px monospace';
          ctx.fillText(
            `${detection.type} ${(detection.confidence * 100).toFixed(1)}%`,
            bbox.x + 4,
            bbox.y - 10
          );
        });
      }

      // Camera info overlay
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.fillRect(10, 10, 200, 60);
      
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px monospace';
      ctx.fillText(`${cameraName}`, 15, 25);
      ctx.fillText(`IP: ${ip}:${port}`, 15, 40);
      ctx.fillText(`Frame: ${frame++}`, 15, 55);

      // Status indicator
      const statusColor = connectionStatus === 'connected' ? '#22c55e' : 
                         connectionStatus === 'connecting' ? '#f59e0b' : '#ef4444';
      ctx.fillStyle = statusColor;
      ctx.beginPath();
      ctx.arc(canvas.width - 20, 20, 6, 0, 2 * Math.PI);
      ctx.fill();

      setFrameCount(prev => prev + 1);
      setLastUpdate(new Date());

      if (isPlaying && connectionStatus === 'connected') {
        animationFrame = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  };

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const handleRefresh = () => {
    setFrameCount(0);
    setConnectionStatus('disconnected');
    if (isPlaying) {
      setIsPlaying(false);
      setTimeout(() => setIsPlaying(true), 500);
    }
  };

  const getStatusColor = () => {
    switch (connectionStatus) {
      case 'connected': return 'text-green-500';
      case 'connecting': return 'text-yellow-500';
      case 'error': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected': return <Wifi className="h-4 w-4" />;
      case 'connecting': return <RefreshCw className="h-4 w-4 animate-spin" />;
      default: return <WifiOff className="h-4 w-4" />;
    }
  };

  return (
    <Card className={`p-4 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-medium">{cameraName}</h3>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className={getStatusColor()}>{getStatusIcon()}</span>
            <span className="capitalize">{connectionStatus}</span>
            {connectionStatus === 'connected' && (
              <>
                <span>•</span>
                <span>{resolution} @ {fps}fps</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {aiEnabled && (
            <Badge variant="secondary" className="text-xs">
              AI Enabled
            </Badge>
          )}
          <Badge variant={status === 'active' ? 'default' : 'secondary'}>
            {status}
          </Badge>
        </div>
      </div>

      {/* Video Display */}
      <div className="relative bg-black rounded-lg overflow-hidden mb-4">
        <canvas
          ref={canvasRef}
          className="w-full h-auto max-h-96"
          style={{ aspectRatio: '4/3' }}
        />
        
        {/* Overlay Controls */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={handlePlayPause}
              disabled={status !== 'active'}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button size="sm" variant="secondary" onClick={handleRefresh}>
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
          
          <div className="flex items-center gap-2">
            <Dialog open={showSettings} onOpenChange={setShowSettings}>
              <DialogTrigger asChild>
                <Button size="sm" variant="secondary">
                  <Info className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>RTSP Stream Details</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Connection Details</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Stream URL:</span>
                        <span className="font-mono text-xs break-all">{streamUrl}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>IP Address:</span>
                        <span>{ip}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Port:</span>
                        <span>{port}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Stream Path:</span>
                        <span className="font-mono text-xs">{streamPath}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Username:</span>
                        <span>{credentials?.username}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Stream Information</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Resolution:</span>
                        <span>{resolution}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Frame Rate:</span>
                        <span>{fps} fps</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Protocol:</span>
                        <span>RTSP over TCP</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Codec:</span>
                        <span>H.264</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Statistics</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Frames Received:</span>
                        <span>{frameCount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last Update:</span>
                        <span>{lastUpdate.toLocaleTimeString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Status:</span>
                        <span className={`capitalize ${getStatusColor()}`}>{connectionStatus}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button size="sm" variant="secondary">
              <Maximize className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* RTSP Connection Info */}
      <Alert>
        <Monitor className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-1">
            <p className="font-medium">RTSP Stream Configuration</p>
            <p className="text-xs">
              This camera uses RTSP protocol. In a production environment, this would require a 
              WebRTC gateway or HLS conversion server to stream to web browsers.
            </p>
            <div className="flex items-center gap-4 text-xs mt-2">
              <span>Protocol: RTSP</span>
              <span>Codec: H.264</span>
              <span>Transport: TCP</span>
            </div>
          </div>
        </AlertDescription>
      </Alert>

      {/* AI Detections */}
      {aiEnabled && detections.length > 0 && (
        <div className="mt-4">
          <h4 className="font-medium mb-2">AI Detections</h4>
          <div className="space-y-2">
            {detections.map((detection, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-muted/50 rounded">
                <span className="text-sm">{detection.type}</span>
                <Badge variant="outline">{(detection.confidence * 100).toFixed(1)}%</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}