import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { ServiceUnavailableError } from '../exceptions/AppError.js';

export async function sendOtpEmail(toEmail, otp) {
  if (!toEmail || !env.smtpUser || !env.smtpPass || env.smtpPass === '<gmail_app_password>') {
    throw new ServiceUnavailableError('Email OTP not configured. Set SMTP_USER and SMTP_PASS in backend/.env.');
  }

  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPass
    }
  });

  await transporter.sendMail({
    from: `"K Lohith Portfolio" <${env.smtpUser}>`,
    to: toEmail,
    subject: 'Your 6-Digit Admin OTP (Valid for 1 Minute)',
    text: `Your 6-digit OTP to access Portfolio Admin is: ${otp}\n\nThis OTP is valid for 1 minute only.`,
    html: `
      <div style="font-family: sans-serif; background: #0b0b0c; color: #fff; padding: 24px; border-radius: 12px; border: 1px solid #2e2e32;">
        <h2 style="margin: 0 0 8px; color: #fff;">&lt;K.<span style="color: #da070a;">LOHITH</span>/&gt; Admin OTP</h2>
        <p style="color: #a1a1aa; font-size: 14px;">Use this 6-digit code to log in. It expires in <strong>1 minute</strong>.</p>
        <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #da070a; background: #18181b; padding: 14px 20px; border-radius: 10px; display: inline-block; margin: 12px 0;">
          ${otp}
        </div>
        <p style="color: #71717a; font-size: 12px; margin-top: 12px;">If you did not request this, you can ignore this email.</p>
      </div>
    `
  });
}
