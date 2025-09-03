import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import { aiPredictionService, IncidentType, RiskLevel } from '../src/services/aiPredictionService';

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST']
  }
});

// Store connected clients
const clients = new Map();

// Incident monitoring interval
let monitoringInterval: NodeJS.Timeout | null = null;

// Generate mock real-time incident data
const generateRealTimeIncident = () => {
  const incidentTypes = Object.values(IncidentType);
  const riskLevels = Object.values(RiskLevel);
  const prisonerId = `P${Math.floor(Math.random() * 10000)}`;
  
  return {
    type: 'INCIDENT_PREDICTION',
    payload: {
      prisonerId,
      timestamp: new Date(),
      predictions: [
        {
          incidentType: incidentTypes[Math.floor(Math.random() * incidentTypes.length)],
          probability: Math.random(),
          riskLevel: riskLevels[Math.floor(Math.random() * riskLevels.length)],
          confidence: 50 + Math.random() * 50
        }
      ],
      overallRisk: riskLevels[Math.floor(Math.random() * riskLevels.length)],
      riskScore: Math.random() * 100,
      contributingFactors: [],
      recommendedActions: ['Monitor closely', 'Review security footage'],
      alertRequired: Math.random() > 0.7,
      modelVersion: '1.0.0'
    }
  };
};

// Generate mock anomaly detection
const generateAnomalyDetection = () => {
  const anomalyTypes = ['BEHAVIORAL', 'PATTERN', 'STATISTICAL', 'TEMPORAL'];
  const riskLevels = Object.values(RiskLevel);
  
  return {
    type: 'ANOMALY_DETECTED',
    payload: {
      id: `anomaly_${Date.now()}`,
      timestamp: new Date(),
      type: anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)],
      description: 'Unusual behavior pattern detected',
      anomalyScore: Math.random() * 2,
      confidence: 50 + Math.random() * 50,
      severity: riskLevels[Math.floor(Math.random() * riskLevels.length)],
      affectedEntities: [`P${Math.floor(Math.random() * 10000)}`],
      suggestedAction: 'Investigate immediately'
    }
  };
};

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  clients.set(socket.id, { 
    id: socket.id, 
    subscriptions: new Set(),
    connectedAt: new Date()
  });

  // Handle subscriptions
  socket.on('SUBSCRIBE', (data) => {
    const client = clients.get(socket.id);
    if (client && data.channel) {
      client.subscriptions.add(data.channel);
      console.log(`Client ${socket.id} subscribed to ${data.channel}`);
      
      // Send initial data
      socket.emit('message', {
        type: 'SUBSCRIPTION_CONFIRMED',
        channel: data.channel,
        timestamp: new Date()
      });
    }
  });

  // Handle unsubscribe
  socket.on('UNSUBSCRIBE', (data) => {
    const client = clients.get(socket.id);
    if (client && data.channel) {
      client.subscriptions.delete(data.channel);
      console.log(`Client ${socket.id} unsubscribed from ${data.channel}`);
    }
  });

  // Handle prediction requests
  socket.on('REQUEST_PREDICTION', async (data) => {
    try {
      // In production, this would call the actual AI service
      const prediction = generateRealTimeIncident();
      socket.emit('message', prediction);
    } catch (error) {
      socket.emit('error', {
        type: 'PREDICTION_ERROR',
        message: 'Failed to generate prediction',
        error: error.message
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    clients.delete(socket.id);
  });
});

// Start monitoring and broadcasting incidents
const startMonitoring = () => {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }

  monitoringInterval = setInterval(() => {
    // Broadcast to all clients subscribed to INCIDENTS channel
    clients.forEach((client, socketId) => {
      if (client.subscriptions.has('INCIDENTS')) {
        const socket = io.sockets.sockets.get(socketId);
        if (socket) {
          // Send random incident or anomaly
          if (Math.random() > 0.5) {
            socket.emit('message', generateRealTimeIncident());
          } else if (Math.random() > 0.7) {
            socket.emit('message', generateAnomalyDetection());
          }
        }
      }
    });
  }, 5000); // Send updates every 5 seconds
};

// REST API endpoints
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date(),
    connectedClients: clients.size
  });
});

app.get('/api/stats', (req, res) => {
  res.json({
    connectedClients: clients.size,
    activeSubscriptions: Array.from(clients.values()).reduce((acc, client) => 
      acc + client.subscriptions.size, 0
    ),
    uptime: process.uptime()
  });
});

app.post('/api/broadcast', (req, res) => {
  const { channel, message } = req.body;
  
  let broadcastCount = 0;
  clients.forEach((client, socketId) => {
    if (client.subscriptions.has(channel)) {
      const socket = io.sockets.sockets.get(socketId);
      if (socket) {
        socket.emit('message', message);
        broadcastCount++;
      }
    }
  });
  
  res.json({ 
    success: true, 
    broadcastCount,
    message: `Message broadcasted to ${broadcastCount} clients`
  });
});

// Start the server
const PORT = process.env.PORT || 8080;
httpServer.listen(PORT, () => {
  console.log(`WebSocket server running on port ${PORT}`);
  startMonitoring();
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down server...');
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }
  io.close();
  httpServer.close();
  process.exit(0);
});

export default httpServer;
