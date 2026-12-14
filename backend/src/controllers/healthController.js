import { env } from '../config/env.js';
import { portfolioRepository, tryDatabase } from '../repositories/portfolioRepository.js';

export const healthController = {
  async check(req, res) {
    try {
      const { db, error } = await tryDatabase();
      if (!db) {
        return res.status(503).json({ ok: false, error: error || 'Database not connected' });
      }
      await portfolioRepository.ping(db);
      return res.json({ ok: true, db: env.mongoDb, timestamp: new Date().toISOString() });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  }
};
