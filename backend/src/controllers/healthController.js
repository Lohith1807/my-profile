import { portfolioRepository, tryDatabase } from '../repositories/portfolioRepository.js';
import { logger } from '../utils/logger.js';

export const healthController = {
  async check(req, res) {
    try {
      const { db, error } = await tryDatabase();
      if (!db) {
        logger.error('Health check failed: database unavailable', { error });
        return res.status(503).json({ ok: false });
      }
      await portfolioRepository.ping(db);
      return res.json({ ok: true, timestamp: new Date().toISOString() });
    } catch (err) {
      logger.error('Health check failed', { error: err?.message });
      return res.status(500).json({ ok: false });
    }
  }
};
