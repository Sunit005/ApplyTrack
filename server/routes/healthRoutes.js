import { Router } from 'express';
import { getDbConnectionState } from '../config/db.js';

const router = Router();

router.get('/', (_req, res) => {
  const dbState = getDbConnectionState();
  const isHealthy = dbState === 'connected';

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? 'ok' : 'degraded',
    service: 'ApplyTrack API',
    database: dbState,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export default router;
