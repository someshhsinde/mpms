export interface MediaStreamConfig {
  video: boolean | MediaTrackConstraints;
  audio: boolean | MediaTrackConstraints;
}

export interface PeerConnectionConfig {
  iceServers: RTCIceServer[];
  iceCandidatePoolSize?: number;
}

export class WebRTCService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private dataChannel: RTCDataChannel | null = null;

  private defaultConfig: PeerConnectionConfig = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ],
    iceCandidatePoolSize: 10
  };

  constructor(config?: Partial<PeerConnectionConfig>) {
    this.defaultConfig = { ...this.defaultConfig, ...config };
  }

  async initializePeerConnection(): Promise<RTCPeerConnection> {
    if (this.peerConnection) {
      this.peerConnection.close();
    }

    this.peerConnection = new RTCPeerConnection(this.defaultConfig);

    // Handle remote stream
    this.peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      this.remoteStream = remoteStream;
      this.onRemoteStream?.(remoteStream);
    };

    // Handle ICE candidates
    this.peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        this.onIceCandidate?.(event.candidate);
      }
    };

    // Handle connection state changes
    this.peerConnection.onconnectionstatechange = () => {
      this.onConnectionStateChange?.(this.peerConnection!.connectionState);
    };

    return this.peerConnection;
  }

  async getUserMedia(constraints: MediaStreamConfig): Promise<MediaStream> {
    try {
      this.localStream = await navigator.mediaDevices.getUserMedia(constraints);
      return this.localStream;
    } catch (error) {
      console.error('Error accessing user media:', error);
      throw error;
    }
  }

  async getDisplayMedia(): Promise<MediaStream> {
    try {
      return await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true
      });
    } catch (error) {
      console.error('Error accessing display media:', error);
      throw error;
    }
  }

  async createOffer(): Promise<RTCSessionDescriptionInit> {
    if (!this.peerConnection) {
      await this.initializePeerConnection();
    }

    const offer = await this.peerConnection!.createOffer();
    await this.peerConnection!.setLocalDescription(offer);
    return offer;
  }

  async createAnswer(): Promise<RTCSessionDescriptionInit> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    const answer = await this.peerConnection.createAnswer();
    await this.peerConnection.setLocalDescription(answer);
    return answer;
  }

  async setRemoteDescription(description: RTCSessionDescriptionInit): Promise<void> {
    if (!this.peerConnection) {
      await this.initializePeerConnection();
    }

    await this.peerConnection!.setRemoteDescription(description);
  }

  async addIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    await this.peerConnection.addIceCandidate(candidate);
  }

  addLocalStream(stream: MediaStream): void {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    stream.getTracks().forEach(track => {
      this.peerConnection!.addTrack(track, stream);
    });
  }

  createDataChannel(label: string, options?: RTCDataChannelInit): RTCDataChannel {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    this.dataChannel = this.peerConnection.createDataChannel(label, options);
    return this.dataChannel;
  }

  sendData(data: string | ArrayBuffer | Blob): void {
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(data);
    }
  }

  stopLocalStream(): void {
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }
  }

  close(): void {
    this.stopLocalStream();
    
    if (this.dataChannel) {
      this.dataChannel.close();
      this.dataChannel = null;
    }

    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.remoteStream = null;
  }

  // Event handlers (to be set by the consumer)
  onRemoteStream?: (stream: MediaStream) => void;
  onIceCandidate?: (candidate: RTCIceCandidate) => void;
  onConnectionStateChange?: (state: RTCPeerConnectionState) => void;
  onDataChannelMessage?: (data: any) => void;

  // Getters
  get connectionState(): RTCPeerConnectionState | null {
    return this.peerConnection?.connectionState || null;
  }

  get localStreamObject(): MediaStream | null {
    return this.localStream;
  }

  get remoteStreamObject(): MediaStream | null {
    return this.remoteStream;
  }
}

// Camera stream simulation for demo purposes
export class CameraStreamSimulator {
  private canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;
  private stream: MediaStream | null = null;
  private animationId: number | null = null;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 640;
    this.canvas.height = 480;
    this.context = this.canvas.getContext('2d')!;
  }

  generateMockStream(cameraId: string): MediaStream {
    this.animate(cameraId);
    this.stream = this.canvas.captureStream(30); // 30 FPS
    return this.stream;
  }

  private animate(cameraId: string): void {
    const animate = () => {
      // Clear canvas
      this.context.fillStyle = '#1a1a2e';
      this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Draw camera info
      this.context.fillStyle = '#ffffff';
      this.context.font = '24px Arial';
      this.context.fillText(`Live Feed - ${cameraId}`, 20, 40);

      // Draw timestamp
      this.context.font = '16px Arial';
      this.context.fillText(new Date().toLocaleString(), 20, 70);

      // Draw moving elements to simulate activity
      const time = Date.now() / 1000;
      this.context.fillStyle = '#00ff00';
      this.context.beginPath();
      this.context.arc(
        320 + Math.sin(time) * 100,
        240 + Math.cos(time * 0.7) * 50,
        10,
        0,
        2 * Math.PI
      );
      this.context.fill();

      // Draw detection boxes
      this.context.strokeStyle = '#ff0000';
      this.context.lineWidth = 2;
      this.context.strokeRect(
        200 + Math.sin(time * 0.5) * 50,
        150 + Math.cos(time * 0.3) * 30,
        120,
        80
      );

      // Draw AI confidence indicator
      this.context.fillStyle = '#ffff00';
      this.context.font = '12px Arial';
      this.context.fillText('AI Detection: 94.7%', 20, this.canvas.height - 20);

      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  }

  stop(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }
  }
}

// Real-time notification system
export class RTCNotificationService {
  private eventSource: EventSource | null = null;
  private webSocket: WebSocket | null = null;

  constructor() {}

  // Server-Sent Events for real-time updates
  connectToNotifications(url: string): void {
    this.eventSource = new EventSource(url);

    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.onNotification?.(data);
      } catch (error) {
        console.error('Error parsing notification:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('SSE connection error:', error);
      this.onError?.(error);
    };
  }

  // WebSocket for bidirectional communication
  connectToWebSocket(url: string): void {
    this.webSocket = new WebSocket(url);

    this.webSocket.onopen = () => {
      this.onConnected?.();
    };

    this.webSocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.onMessage?.(data);
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    this.webSocket.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.onError?.(error);
    };

    this.webSocket.onclose = () => {
      this.onDisconnected?.();
    };
  }

  sendMessage(message: any): void {
    if (this.webSocket && this.webSocket.readyState === WebSocket.OPEN) {
      this.webSocket.send(JSON.stringify(message));
    }
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }

    if (this.webSocket) {
      this.webSocket.close();
      this.webSocket = null;
    }
  }

  // Event handlers
  onNotification?: (data: any) => void;
  onMessage?: (data: any) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: any) => void;
}