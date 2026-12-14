import { ObjectId } from 'mongodb';
import { BadRequestError } from '../exceptions/AppError.js';

export function validateObjectId(id) {
  if (!ObjectId.isValid(id)) {
    throw new BadRequestError('Invalid item ID.');
  }
  return new ObjectId(id);
}

export function validateOtpRequest(body) {
  const email = String(body?.email || '').trim();
  const password = String(body?.password || '');
  if (!email || !password) {
    throw new BadRequestError('Email and password are required.');
  }
  return { email, password };
}

export function validateOtpCode(body) {
  const otp = String(body?.otp || '').trim();
  if (!/^\d{6}$/.test(otp)) {
    throw new BadRequestError('Please enter a valid 6-digit OTP.');
  }
  return otp;
}

export function validatePdfBuffer(buffer) {
  if (!buffer || buffer.length === 0 || buffer.subarray(0, 4).toString('ascii') !== '%PDF') {
    throw new BadRequestError('Invalid file. Please upload a valid PDF.');
  }
  return buffer;
}

export function validateContactInput(body) {
  const name = String(body?.name || '').trim();
  const email = String(body?.email || '').trim();
  const message = String(body?.message || '').trim();
  if (!name || !email || !message) {
    throw new BadRequestError('Missing required contact fields.');
  }
  return { name, email, message };
}

export function sanitizeItemPayload(body) {
  if (!body || typeof body !== 'object') {
    throw new BadRequestError('Invalid request payload.');
  }
  const clean = { ...body };
  delete clean._id;
  return clean;
}
