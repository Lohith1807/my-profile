import app from './app.js';
import { env } from './config/env.js';
import { getDb } from './config/database.js';
import { logger } from './utils/logger.js';

if (!env.isVercel) {
  getDb().finally(() => {
    app.listen(env.port, () => {
      logger.info(`Portfolio API Server running on http://localhost:${env.port}`);
    });
  });
}

export default app;
