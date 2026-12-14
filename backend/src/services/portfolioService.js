import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import {
  defaultPersonalDetails,
  defaultCertificates,
  defaultProjects,
  defaultExperience
} from '../config/defaultPortfolio.js';
import {
  portfolioRepository,
  requireDatabase,
  tryDatabase
} from '../repositories/portfolioRepository.js';
import { NotFoundError } from '../exceptions/AppError.js';
import { validatePdfBuffer } from '../validators/portfolioValidator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const portfolioService = {
  async getLanding() {
    const { db } = await tryDatabase();
    if (!db) {
      return {
        dbConnected: false,
        personalDetails: defaultPersonalDetails
      };
    }

    const personalDetails = await portfolioRepository.getPersonalDetails(db);
    return {
      dbConnected: true,
      personalDetails: personalDetails || defaultPersonalDetails
    };
  },

  async getPortfolio() {
    const { db, error } = await tryDatabase();
    if (!db) {
      return {
        dbConnected: false,
        personalDetails: defaultPersonalDetails,
        certificates: defaultCertificates.map((c, idx) => ({ ...c, _id: `default-cert-${idx}` })),
        projects: defaultProjects.map((p, idx) => ({ ...p, _id: `default-proj-${idx}` })),
        experience: defaultExperience.map((e, idx) => ({ ...e, _id: `default-exp-${idx}` }))
      };
    }

    const [personalDetails, certificates, projects, experience] = await Promise.all([
      portfolioRepository.getPersonalDetails(db),
      portfolioRepository.listCollection(db, 'certificates'),
      portfolioRepository.listCollection(db, 'projects'),
      portfolioRepository.listCollection(db, 'experience')
    ]);

    return {
      dbConnected: true,
      personalDetails: personalDetails || defaultPersonalDetails,
      certificates,
      projects,
      experience
    };
  },

  async updatePersonalDetails(payload) {
    const db = await requireDatabase();
    const personalDetails = await portfolioRepository.updatePersonalDetails(db, payload);
    return { success: true, personalDetails };
  },

  async createItem(collectionName, payload) {
    const db = await requireDatabase();
    const item = await portfolioRepository.insertCollectionItem(db, collectionName, payload);
    return { success: true, item };
  },

  async updateItem(collectionName, objectId, payload) {
    const db = await requireDatabase();
    const item = await portfolioRepository.updateCollectionItem(db, collectionName, objectId, payload);
    return { success: true, item };
  },

  async deleteItem(collectionName, objectId) {
    const db = await requireDatabase();
    await portfolioRepository.deleteCollectionItem(db, collectionName, objectId);
    return { success: true };
  },

  async uploadResume({ fileBuffer, base64Data }) {
    const db = await requireDatabase();
    let buffer = fileBuffer;
    let base64 = base64Data;

    if (!buffer && base64) {
      const stripped = base64.includes(',') ? base64.split(',')[1] : base64;
      buffer = Buffer.from(stripped, 'base64');
      base64 = stripped;
    } else if (buffer && !base64) {
      base64 = buffer.toString('base64');
    }

    validatePdfBuffer(buffer);
    await portfolioRepository.saveResumeFile(db, base64);

    const resumeUrl = `/api/resume?v=${Date.now()}`;
    await portfolioRepository.updatePersonalDetails(db, { resumeUrl });
    return { success: true, resumeUrl };
  },

  async getResumeBuffer() {
    const { db } = await tryDatabase();
    if (db) {
      const fileDoc = await portfolioRepository.getResumeFile(db);
      if (fileDoc?.data) {
        return Buffer.from(fileDoc.data, 'base64');
      }
    }

    const fallbackPath = path.resolve(__dirname, '../../../frontend/public/data/Resume.pdf');
    if (fs.existsSync(fallbackPath)) {
      return fs.readFileSync(fallbackPath);
    }

    throw new NotFoundError('Resume not found.');
  },

  async saveContact(entry) {
    const { db } = await tryDatabase();
    if (db) {
      await portfolioRepository.saveContactMessage(db, entry);
    }
    return { success: true, message: 'Message received successfully' };
  }
};
