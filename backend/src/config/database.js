import { MongoClient } from 'mongodb';
import { env } from './env.js';
import { logger } from '../utils/logger.js';
import {
  defaultPersonalDetails,
  defaultCertificates,
  defaultProjects,
  defaultExperience
} from './defaultPortfolio.js';

async function ensureIndexesAndSeed(database) {
  if (globalThis.__lokiDbInitialized) return;

  await Promise.all([
    database.collection('rate_limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    database.collection('otp_sessions').createIndex({ expireAtDate: 1 }, { expireAfterSeconds: 0 })
  ]);

  const personalCol = database.collection('personal_details');
  const certsCol = database.collection('certificates');
  const projectsCol = database.collection('projects');
  const expCol = database.collection('experience');

  if (!(await personalCol.findOne({ _id: 'main' }))) {
    await personalCol.insertOne({ ...defaultPersonalDetails, _id: 'main' });
  }
  if ((await certsCol.countDocuments()) === 0) {
    await certsCol.insertMany(defaultCertificates.map((c, idx) => ({ ...c, order: idx })));
  }
  if ((await projectsCol.countDocuments()) === 0) {
    await projectsCol.insertMany(defaultProjects.map((p, idx) => ({ ...p, order: idx })));
  }
  if ((await expCol.countDocuments()) === 0) {
    await expCol.insertMany(defaultExperience.map((e, idx) => ({ ...e, order: idx })));
  }

  globalThis.__lokiDbInitialized = true;
}

export async function getDb() {
  if (!env.mongoUri || env.mongoUri.includes('<db_password>')) {
    return { db: null, error: 'MongoDB URI/password not configured in backend environment.' };
  }

  try {
    if (!globalThis.__mongoClientPromise) {
      const client = new MongoClient(env.mongoUri, { serverSelectionTimeoutMS: 8000 });
      globalThis.__mongoClientPromise = client.connect().catch((err) => {
        globalThis.__mongoClientPromise = null;
        throw err;
      });
    }

    const client = await globalThis.__mongoClientPromise;
    const db = client.db(env.mongoDb);
    await ensureIndexesAndSeed(db);
    return { db, error: null };
  } catch (err) {
    logger.error('MongoDB connection failed', { error: err.message });
    return { db: null, error: err.message };
  }
}
