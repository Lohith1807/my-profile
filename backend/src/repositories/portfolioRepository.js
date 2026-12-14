import { getDb } from '../config/database.js';
import { ServiceUnavailableError } from '../exceptions/AppError.js';

export async function requireDatabase() {
  const { db, error } = await getDb();
  if (!db) {
    throw new ServiceUnavailableError(error || 'Database not connected. Check MONGODB_URI.');
  }
  return db;
}

export async function tryDatabase() {
  const { db, error } = await getDb();
  return { db, error };
}

export const portfolioRepository = {
  async getPersonalDetails(db) {
    return db.collection('personal_details').findOne({ _id: 'main' });
  },

  async updatePersonalDetails(db, payload) {
    await db.collection('personal_details').updateOne(
      { _id: 'main' },
      { $set: { ...payload, updatedAt: new Date() } },
      { upsert: true }
    );
    return db.collection('personal_details').findOne({ _id: 'main' });
  },

  async listCollection(db, collectionName) {
    return db.collection(collectionName).find({}).sort({ order: 1, _id: 1 }).toArray();
  },

  async insertCollectionItem(db, collectionName, payload) {
    const col = db.collection(collectionName);
    const count = await col.countDocuments();
    const doc = { ...payload, order: count, createdAt: new Date() };
    const result = await col.insertOne(doc);
    return { ...doc, _id: result.insertedId };
  },

  async updateCollectionItem(db, collectionName, objectId, updates) {
    const col = db.collection(collectionName);
    await col.updateOne({ _id: objectId }, { $set: { ...updates, updatedAt: new Date() } });
    return col.findOne({ _id: objectId });
  },

  async deleteCollectionItem(db, collectionName, objectId) {
    return db.collection(collectionName).deleteOne({ _id: objectId });
  },

  async saveResumeFile(db, base64Data) {
    return db.collection('files').updateOne(
      { _id: 'resume_pdf' },
      { $set: { data: base64Data, updatedAt: new Date() } },
      { upsert: true }
    );
  },

  async getResumeFile(db) {
    return db.collection('files').findOne({ _id: 'resume_pdf' });
  },

  async saveContactMessage(db, entry) {
    return db.collection('contact_messages').insertOne({
      ...entry,
      createdAt: new Date()
    });
  },

  async saveOtpSession(db, otpHash, expiresAt) {
    return db.collection('otp_sessions').updateOne(
      { _id: 'admin_otp' },
      {
        $set: {
          otpHash,
          expiresAt,
          expireAtDate: new Date(expiresAt + 60 * 1000),
          attempts: 0,
          createdAt: new Date()
        }
      },
      { upsert: true }
    );
  },

  async getOtpSession(db) {
    return db.collection('otp_sessions').findOne({ _id: 'admin_otp' });
  },

  async incrementOtpAttempts(db, nextAttempts) {
    return db.collection('otp_sessions').updateOne(
      { _id: 'admin_otp' },
      { $set: { attempts: nextAttempts } }
    );
  },

  async deleteOtpSession(db) {
    return db.collection('otp_sessions').deleteOne({ _id: 'admin_otp' });
  },

  async ping(db) {
    return db.command({ ping: 1 });
  }
};
