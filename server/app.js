import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import healthRoutes from './routes/healthRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export const createApp = () => {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());

  app.use(
    cors({
      origin(origin, callback) {
        // Allow server-to-server, curl, and health-check requests with no Origin header
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/$/, '');
        if (env.clientOrigins.includes(normalized) || (!env.isProduction && normalized.startsWith('http://localhost:'))) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy'));
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      credentials: false,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: false, limit: '1mb' }));

  if (!env.isTest) {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'Welcome to the ApplyTrack API',
      health: '/api/health',
      endpoints: {
        applications: '/api/applications',
        dashboardStats: '/api/dashboard/stats',
      },
    });
  });

  app.use('/api/health', healthRoutes);
  app.use('/api/applications', applicationRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
