import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { portfolioRepository, requireDatabase } from '../repositories/portfolioRepository.js';
import { sendOtpEmail } from './mailService.js';
import {
  UnauthorizedError,
  TooManyRequestsError,
  ServiceUnavailableError
} from '../exceptions/AppError.js';

function hashOtp(otp) {
  return crypto.createHash('sha256').update(`${otp}:${env.jwtSecret}`).digest('hex');
}

function maskEmail(email) {
  const [user, domain] = (email || '').split('@');
  if (!user || !domain) return '***';
  return `${user.slice(0, 2)}***@${domain}`;
}

export const authService = {
  async requestOtp({ email, password }) {
    if (!env.adminPassword) {
      throw new ServiceUnavailableError('ADMIN_PASSWORD is not configured in backend/.env.');
    }

    if (
      email.toLowerCase() !== env.adminEmail.trim().toLowerCase() ||
      password !== env.adminPassword
    ) {
      throw new UnauthorizedError('Invalid email or password.');
    }

    const db = await requireDatabase();
    const otp = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = Date.now() + 60 * 1000;

    await portfolioRepository.saveOtpSession(db, hashOtp(otp), expiresAt);
    await sendOtpEmail(env.adminEmail, otp);

    return {
      success: true,
      maskedEmail: maskEmail(env.adminEmail),
      expiresInSeconds: 60
    };
  },

  async verifyOtp(otp) {
    const db = await requireDatabase();
    const activeOtp = await portfolioRepository.getOtpSession(db);

    if (!activeOtp) {
      throw new UnauthorizedError('No active OTP. Please request a new OTP.');
    }

    if (Date.now() > activeOtp.expiresAt) {
      await portfolioRepository.deleteOtpSession(db);
      throw new UnauthorizedError('OTP expired (1 minute limit). Please request a new OTP.');
    }

    const nextAttempts = (activeOtp.attempts || 0) + 1;
    if (nextAttempts > 5) {
      await portfolioRepository.deleteOtpSession(db);
      throw new TooManyRequestsError('Too many wrong attempts. Please request a new OTP.');
    }
    await portfolioRepository.incrementOtpAttempts(db, nextAttempts);

    const inputHash = Buffer.from(hashOtp(otp));
    const storedHash = Buffer.from(activeOtp.otpHash);

    if (inputHash.length !== storedHash.length || !crypto.timingSafeEqual(inputHash, storedHash)) {
      throw new UnauthorizedError('Invalid 6-digit OTP.');
    }

    await portfolioRepository.deleteOtpSession(db);

    const username = env.adminEmail || 'admin';
    const token = jwt.sign(
      { username, role: 'admin' },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    return { success: true, token, username };
  }
};
