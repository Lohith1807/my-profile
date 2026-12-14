import multer from 'multer';
import { BadRequestError } from '../exceptions/AppError.js';

const memoryStorage = multer.memoryStorage();

export const uploadPdf = multer({
  storage: memoryStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.mimetype === 'application/pdf' || file.originalname?.toLowerCase().endsWith('.pdf')) {
      return cb(null, true);
    }
    return cb(new BadRequestError('Only PDF files are allowed.'));
  }
});

export const uploadImage = multer({
  storage: memoryStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter(req, file, cb) {
    if (file.mimetype?.startsWith('image/')) {
      return cb(null, true);
    }
    return cb(new BadRequestError('Only image files are allowed.'));
  }
});
