import express from 'express';
import { corsMiddleware } from './middleware/cors.js';
import { securityMiddleware, noStoreMiddleware } from './middleware/security.js';
import { globalRateLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import healthRoutes from './routes/healthRoutes.js';

const app = express();

app.set('trust proxy', 1);
app.use(securityMiddleware);
app.use(corsMiddleware);
app.use(noStoreMiddleware);
app.use(express.json({ limit: '15mb' }));
app.use('/api', globalRateLimiter);

app.use('/api/auth', authRoutes);
app.use('/api', healthRoutes);
app.use('/api', portfolioRoutes);

app.use(errorHandler);

export default app;
