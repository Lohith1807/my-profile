import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

function resolveMongoUri() {
  let uri = process.env.MONGODB_URI || '';
  if (uri && uri.includes('<db_password>') && process.env.DB_PASSWORD) {
    uri = uri.replace('<db_password>', encodeURIComponent(process.env.DB_PASSWORD));
  }
  return uri;
}

const rawOrigins = process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URI || '';
const allowedOrigins = rawOrigins
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isVercel: Boolean(process.env.VERCEL),
  port: Number(process.env.PORT) || 8080,
  mongoUri: resolveMongoUri(),
  mongoDb: process.env.MONGODB_DB || 'lokiportfoilo',
  jwtSecret: process.env.JWT_SECRET || process.env.AUTH_SECRET || 'lokiportfoilo-dev-secret-change-in-prod',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  adminEmail: process.env.ADMIN_EMAIL || process.env.SMTP_USER || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: Number(process.env.SMTP_PORT) || 465,
  smtpUser: process.env.SMTP_USER || '',
  smtpPass: process.env.SMTP_PASS || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
  allowedOrigins
};
