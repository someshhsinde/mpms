/**
 * MSW Mock Handlers
 * API mock handlers for testing
 */

import { rest } from 'msw';
import { faker } from '@faker-js/faker';

const API_URL = process.env.VITE_API_URL || 'http://localhost:3000';

// Helper to create mock data
const createMockUser = () => ({
  id: faker.string.uuid(),
  username: faker.internet.userName(),
  email: faker.internet.email(),
  firstName: faker.person.firstName(),
  lastName: faker.person.lastName(),
  role: faker.helpers.arrayElement(['admin', 'officer', 'supervisor', 'operator']),
  avatar: faker.image.avatar(),
  createdAt: faker.date.past().toISOString(),
  updatedAt: faker.date.recent().toISOString()
});

const createMockIncident = () => ({
  id: faker.string.uuid(),
  title: faker.lorem.sentence(),
  description: faker.lorem.paragraph(),
  type: faker.helpers.arrayElement(['security', 'medical', 'fire', 'environmental', 'other']),
  priority: faker.helpers.arrayElement(['low', 'medium', 'high', 'critical']),
  status: faker.helpers.arrayElement(['open', 'investigating', 'resolved', 'closed']),
  location: faker.location.streetAddress(),
  reportedBy: faker.person.fullName(),
  assignedTo: faker.person.fullName(),
  createdAt: faker.date.recent().toISOString(),
  updatedAt: faker.date.recent().toISOString()
});

const createMockAlert = () => ({
  id: faker.string.uuid(),
  title: faker.lorem.sentence(),
  message: faker.lorem.paragraph(),
  type: faker.helpers.arrayElement(['info', 'warning', 'error', 'critical']),
  priority: faker.helpers.arrayElement(['low', 'medium', 'high', 'critical']),
  source: faker.helpers.arrayElement(['system', 'camera', 'sensor', 'manual']),
  acknowledged: faker.datatype.boolean(),
  acknowledgedBy: faker.person.fullName(),
  timestamp: faker.date.recent().toISOString()
});

const createMockCamera = () => ({
  id: faker.string.uuid(),
  name: `Camera ${faker.number.int({ min: 1, max: 100 })}`,
  location: faker.location.streetAddress(),
  status: faker.helpers.arrayElement(['online', 'offline', 'maintenance']),
  type: faker.helpers.arrayElement(['fixed', 'ptz', 'dome', '360']),
  resolution: faker.helpers.arrayElement(['720p', '1080p', '4K']),
  isRecording: faker.datatype.boolean(),
  lastMaintenance: faker.date.past().toISOString()
});

// API Handlers
export const handlers = [
  // Authentication
  rest.post(`${API_URL}/auth/login`, async (req, res, ctx) => {
    const { username, password } = await req.json();
    
    if (username === 'testuser' && password === 'testpass') {
      return res(
        ctx.status(200),
        ctx.json({
          data: {
            user: createMockUser(),
            accessToken: 'mock-access-token',
            refreshToken: 'mock-refresh-token'
          },
          status: 'success'
        })
      );
    }
    
    return res(
      ctx.status(401),
      ctx.json({
        message: 'Invalid credentials',
        status: 'error'
      })
    );
  }),

  rest.post(`${API_URL}/auth/logout`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({ status: 'success' })
    );
  }),

  rest.post(`${API_URL}/auth/refresh`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          accessToken: 'new-mock-access-token',
          refreshToken: 'new-mock-refresh-token'
        },
        status: 'success'
      })
    );
  }),

  // Users
  rest.get(`${API_URL}/users`, (req, res, ctx) => {
    const page = Number(req.url.searchParams.get('page')) || 1;
    const limit = Number(req.url.searchParams.get('limit')) || 10;
    
    const users = Array.from({ length: limit }, createMockUser);
    
    return res(
      ctx.status(200),
      ctx.json({
        data: users,
        metadata: {
          page,
          limit,
          total: 100,
          hasMore: page * limit < 100
        },
        status: 'success'
      })
    );
  }),

  rest.get(`${API_URL}/users/:id`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: createMockUser(),
        status: 'success'
      })
    );
  }),

  rest.post(`${API_URL}/users`, async (req, res, ctx) => {
    const body = await req.json();
    
    return res(
      ctx.status(201),
      ctx.json({
        data: {
          ...createMockUser(),
          ...body
        },
        status: 'success'
      })
    );
  }),

  // Incidents
  rest.get(`${API_URL}/incidents`, (req, res, ctx) => {
    const incidents = Array.from({ length: 10 }, createMockIncident);
    
    return res(
      ctx.status(200),
      ctx.json({
        data: incidents,
        status: 'success'
      })
    );
  }),

  rest.get(`${API_URL}/incidents/:id`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: createMockIncident(),
        status: 'success'
      })
    );
  }),

  rest.post(`${API_URL}/incidents`, async (req, res, ctx) => {
    const body = await req.json();
    
    return res(
      ctx.status(201),
      ctx.json({
        data: {
          ...createMockIncident(),
          ...body
        },
        status: 'success'
      })
    );
  }),

  rest.patch(`${API_URL}/incidents/:id/status`, async (req, res, ctx) => {
    const { status } = await req.json();
    
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          ...createMockIncident(),
          status
        },
        status: 'success'
      })
    );
  }),

  // Alerts
  rest.get(`${API_URL}/alerts`, (req, res, ctx) => {
    const alerts = Array.from({ length: 5 }, createMockAlert);
    
    return res(
      ctx.status(200),
      ctx.json({
        data: alerts,
        status: 'success'
      })
    );
  }),

  rest.get(`${API_URL}/alerts/active`, (req, res, ctx) => {
    const alerts = Array.from({ length: 3 }, () => ({
      ...createMockAlert(),
      acknowledged: false
    }));
    
    return res(
      ctx.status(200),
      ctx.json({
        data: alerts,
        status: 'success'
      })
    );
  }),

  rest.post(`${API_URL}/alerts/:id/acknowledge`, async (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          ...createMockAlert(),
          acknowledged: true,
          acknowledgedAt: new Date().toISOString()
        },
        status: 'success'
      })
    );
  }),

  // Cameras
  rest.get(`${API_URL}/cameras`, (req, res, ctx) => {
    const cameras = Array.from({ length: 8 }, createMockCamera);
    
    return res(
      ctx.status(200),
      ctx.json({
        data: cameras,
        status: 'success'
      })
    );
  }),

  rest.get(`${API_URL}/cameras/:id`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: createMockCamera(),
        status: 'success'
      })
    );
  }),

  rest.get(`${API_URL}/cameras/:id/stream`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          streamUrl: `rtsp://mock-stream/${req.params.id}`,
          protocol: 'WebRTC'
        },
        status: 'success'
      })
    );
  }),

  rest.post(`${API_URL}/cameras/:id/recording/start`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          recordingId: faker.string.uuid(),
          startedAt: new Date().toISOString()
        },
        status: 'success'
      })
    );
  }),

  // System Health
  rest.get(`${API_URL}/system/health`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          status: 'healthy',
          uptime: faker.number.int({ min: 100000, max: 999999 }),
          cpu: faker.number.int({ min: 10, max: 80 }),
          memory: faker.number.int({ min: 20, max: 70 }),
          disk: faker.number.int({ min: 30, max: 60 }),
          services: {
            database: 'operational',
            cache: 'operational',
            queue: 'operational',
            websocket: 'operational'
          }
        },
        status: 'success'
      })
    );
  }),

  rest.get(`${API_URL}/system/metrics`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          requestsPerMinute: faker.number.int({ min: 100, max: 1000 }),
          averageResponseTime: faker.number.int({ min: 50, max: 200 }),
          errorRate: faker.number.float({ min: 0, max: 5, fractionDigits: 2 }),
          activeUsers: faker.number.int({ min: 10, max: 100 }),
          throughput: faker.number.int({ min: 1000, max: 10000 })
        },
        status: 'success'
      })
    );
  }),

  // Emergency
  rest.post(`${API_URL}/emergency/activate`, async (req, res, ctx) => {
    const { protocolId, zones } = await req.json();
    
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          protocolId,
          zones,
          activatedAt: new Date().toISOString(),
          status: 'active'
        },
        status: 'success'
      })
    );
  }),

  rest.post(`${API_URL}/emergency/lockdown`, async (req, res, ctx) => {
    const { zones, level } = await req.json();
    
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          zones,
          level,
          initiatedAt: new Date().toISOString(),
          status: 'lockdown'
        },
        status: 'success'
      })
    );
  }),

  // Analytics
  rest.get(`${API_URL}/analytics/dashboard`, (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          totalIncidents: faker.number.int({ min: 10, max: 100 }),
          resolvedIncidents: faker.number.int({ min: 5, max: 50 }),
          activeAlerts: faker.number.int({ min: 0, max: 10 }),
          systemUptime: faker.number.float({ min: 95, max: 100, fractionDigits: 2 }),
          trends: {
            incidents: faker.helpers.arrayElement(['increasing', 'decreasing', 'stable']),
            responseTime: faker.helpers.arrayElement(['improving', 'declining', 'stable'])
          }
        },
        status: 'success'
      })
    );
  }),

  // Biometric
  rest.post(`${API_URL}/biometric/verify`, async (req, res, ctx) => {
    const { type, data } = await req.json();
    
    const isVerified = Math.random() > 0.2; // 80% success rate
    
    return res(
      ctx.status(200),
      ctx.json({
        data: {
          verified: isVerified,
          userId: isVerified ? faker.string.uuid() : null,
          confidence: isVerified ? faker.number.float({ min: 0.8, max: 1, fractionDigits: 2 }) : 0,
          type
        },
        status: 'success'
      })
    );
  }),

  // Default fallback
  rest.get('*', (req, res, ctx) => {
    console.error(`Unhandled GET request: ${req.url}`);
    return res(
      ctx.status(404),
      ctx.json({
        message: 'Not found',
        status: 'error'
      })
    );
  }),

  rest.post('*', (req, res, ctx) => {
    console.error(`Unhandled POST request: ${req.url}`);
    return res(
      ctx.status(404),
      ctx.json({
        message: 'Not found',
        status: 'error'
      })
    );
  })
];

// Error scenarios for testing
export const errorHandlers = {
  serverError: rest.get('*', (req, res, ctx) => {
    return res(
      ctx.status(500),
      ctx.json({
        message: 'Internal server error',
        status: 'error'
      })
    );
  }),
  
  networkError: rest.get('*', (req, res, ctx) => {
    return res.networkError('Network error');
  }),
  
  timeout: rest.get('*', (req, res, ctx) => {
    return res(
      ctx.delay(30000),
      ctx.status(408),
      ctx.json({
        message: 'Request timeout',
        status: 'error'
      })
    );
  })
};
