import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { rateLimit } from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

// Import routes
import authRoutes from './routes/auth.routes';
import prisonerRoutes from './routes/prisoner.routes';
import incidentRoutes from './routes/incident.routes';
import predictionRoutes from './routes/prediction.routes';
import blockchainRoutes from './routes/blockchain.routes';
import staffRoutes from './routes/staff.routes';
import visitorRoutes from './routes/visitor.routes';
import analyticsRoutes from './routes/analytics.routes';
import auditRoutes from './routes/audit.routes';
import notificationRoutes from './routes/notification.routes';

// Import middleware
import { errorHandler } from './middleware/error.middleware';
import { authMiddleware } from './middleware/auth.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { validationMiddleware } from './middleware/validation.middleware';

// Import database
import { connectDatabase } from './config/database';
import { initializeRedis } from './config/redis';

// Load environment variables
dotenv.config();

// Create Express application
const app: Application = express();
const httpServer = createServer(app);

// Port configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Prison Management System API',
      version: '2.0.0',
      description: 'AI-Enhanced Security Management System for Maharashtra Prisons',
      contact: {
        name: 'API Support',
        email: 'api@maharashtra-prisons.gov.in',
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}/api`,
        description: 'Development server',
      },
      {
        url: 'https://api.maharashtra-prisons.gov.in',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./routes/*.ts', './models/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));

// Body parsing middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Compression middleware
app.use(compression());

// Logging middleware
app.use(morgan('combined'));
app.use(loggingMiddleware);

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// API documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    version: '2.0.0',
    services: {
      database: 'connected',
      redis: 'connected',
      blockchain: 'connected',
      ai: 'operational',
    },
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/prisoners', authMiddleware, prisonerRoutes);
app.use('/api/incidents', authMiddleware, incidentRoutes);
app.use('/api/predictions', authMiddleware, predictionRoutes);
app.use('/api/blockchain', authMiddleware, blockchainRoutes);
app.use('/api/staff', authMiddleware, staffRoutes);
app.use('/api/visitors', authMiddleware, visitorRoutes);
app.use('/api/analytics', authMiddleware, analyticsRoutes);
app.use('/api/audit', authMiddleware, auditRoutes);
app.use('/api/notifications', authMiddleware, notificationRoutes);

// Error handling middleware (should be last)
app.use(errorHandler);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`,
  });
});

// Initialize services
async function startServer() {
  try {
    // Connect to database
    await connectDatabase();
    console.log('✅ Database connected successfully');

    // Initialize Redis
    await initializeRedis();
    console.log('✅ Redis connected successfully');

    // Start server
    httpServer.listen(PORT, () => {
      console.log(`
        🚀 Server is running!
        🔧 Environment: ${NODE_ENV}
        📡 Port: ${PORT}
        📚 API Docs: http://localhost:${PORT}/api-docs
        🏥 Health: http://localhost:${PORT}/health
      `);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT signal received: closing HTTP server');
  httpServer.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Start the server
startServer();

export default app;
