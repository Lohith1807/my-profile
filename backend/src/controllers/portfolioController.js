import { portfolioService } from '../services/portfolioService.js';
import {
  validateObjectId,
  validateContactInput,
  sanitizeItemPayload
} from '../validators/portfolioValidator.js';

export const portfolioController = {
  async getLanding(req, res, next) {
    try {
      const data = await portfolioService.getLanding();
      if (!req.query.fresh) {
        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      }
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  async getPortfolio(req, res, next) {
    try {
      const data = await portfolioService.getPortfolio();
      if (!req.query.fresh) {
        res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
      }
      res.json(data);
    } catch (err) {
      next(err);
    }
  },

  async updatePersonalDetails(req, res, next) {
    try {
      const payload = sanitizeItemPayload(req.body);
      const result = await portfolioService.updatePersonalDetails(payload);
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async uploadResume(req, res, next) {
    try {
      const result = await portfolioService.uploadResume({
        fileBuffer: req.file?.buffer,
        base64Data: req.body?.data
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  },

  async getResume(req, res, next) {
    try {
      const buffer = await portfolioService.getResumeBuffer();
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'inline; filename="K_Lohith_Resume.pdf"');
      res.send(buffer);
    } catch (err) {
      next(err);
    }
  },

  createCollectionHandlers(collectionName) {
    return {
      async create(req, res, next) {
        try {
          const payload = sanitizeItemPayload(req.body);
          const result = await portfolioService.createItem(collectionName, payload);
          res.status(201).json(result);
        } catch (err) {
          next(err);
        }
      },
      async update(req, res, next) {
        try {
          const objectId = validateObjectId(req.params.id);
          const payload = sanitizeItemPayload(req.body);
          const result = await portfolioService.updateItem(collectionName, objectId, payload);
          res.json(result);
        } catch (err) {
          next(err);
        }
      },
      async remove(req, res, next) {
        try {
          const objectId = validateObjectId(req.params.id);
          const result = await portfolioService.deleteItem(collectionName, objectId);
          res.json(result);
        } catch (err) {
          next(err);
        }
      }
    };
  },

  async submitContact(req, res, next) {
    try {
      const entry = validateContactInput(req.body);
      const result = await portfolioService.saveContact(entry);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
};
