import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { ServiceUnavailableError } from '../exceptions/AppError.js';

function buildOtpHtml(otp) {
  return `
    <div style="font-family: sans-serif; background: #0b0b0c; color: #fff; padding: 24px; border-radius: 12px; border: 1px solid #2e2e32;">
      <h2 style="margin: 0 0 8px; color: #fff;">&lt;K.<span style="color: #da070a;">LOHITH</span>/&gt; Admin OTP</h2>
      <p style="color: #a1a1aa; font-size: 14px;">Use this 6-digit code to log in. It expires in <strong>1 minute</strong>.</p>
      <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #da070a; background: #18181b; padding: 14px 20px; border-radius: 10px; display: inline-block; margin: 12px 0;">
        ${otp}
      </div>
      <p style="color: #71717a; font-size: 12px; margin-top: 12px;">If you did not request this, you can ignore this email.</p>
    </div>
  `;
}

async function sendViaSmtp(toEmail, otp, port) {
  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port,
    secure: port === 465,
    family: 4,
    connectionTimeout: 7000,
    greetingTimeout: 7000,
    socketTimeout: 10000,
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
    html: buildOtpHtml(otp)
  });
}

export async function sendOtpEmail(toEmail, otp) {
  if (!toEmail) {
    throw new ServiceUnavailableError('ADMIN_EMAIL is not configured.');
  }

  // Prefer HTTPS-based Resend API if configured (works on Render free tier where SMTP ports may be blocked)
  if (env.resendApiKey) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'K Lohith Portfolio <onboarding@resend.dev>',
        to: [toEmail],
        subject: 'Your 6-Digit Admin OTP (Valid for 1 Minute)',
        html: buildOtpHtml(otp)
      })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new ServiceUnavailableError(errData.message || 'Failed to send OTP via Resend.');
    }
    return;
  }

  if (!env.smtpUser || !env.smtpPass || env.smtpPass === '<gmail_app_password>') {
    throw new ServiceUnavailableError('Email OTP not configured. Set SMTP_USER and SMTP_PASS (or RESEND_API_KEY) in environment.');
  }

  try {
    await sendViaSmtp(toEmail, otp, env.smtpPort);
  } catch (err) {
    const fallbackPort = env.smtpPort === 465 ? 587 : 465;
    try {
      await sendViaSmtp(toEmail, otp, fallbackPort);
    } catch {
      throw new ServiceUnavailableError(
        `SMTP connection failed (${err.message}). Note: Render free tier blocks outbound SMTP ports 465/587 — set RESEND_API_KEY in Render env vars to send OTP over HTTPS.`
      );
    }
  }
}
