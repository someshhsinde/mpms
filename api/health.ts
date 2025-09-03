import type { VercelRequest, VercelResponse } from '@vercel/node';

/**
 * Health Check API Endpoint
 * Vercel Serverless Function
 */
export default function handler(req: VercelRequest, res: VercelResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.VERCEL_ENV || 'development',
    region: process.env.VERCEL_REGION || 'unknown',
    version: process.env.VERCEL_GIT_COMMIT_SHA?.substring(0, 7) || 'latest',
    uptime: process.uptime(),
    memory: {
      used: process.memoryUsage().heapUsed / 1024 / 1024,
      total: process.memoryUsage().heapTotal / 1024 / 1024,
      unit: 'MB'
    },
    services: {
      api: 'operational',
      database: checkDatabaseConnection(),
      cache: 'operational',
      storage: 'operational'
    }
  };

  res.status(200).json(health);
}

function checkDatabaseConnection(): string {
  // In a real scenario, you would check the actual database connection
  // For now, we'll return a mock status
  return process.env.DATABASE_URL ? 'operational' : 'not-configured';
}
