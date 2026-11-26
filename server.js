import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { MongoClient, ObjectId } from 'mongodb';
import {
  defaultPersonalDetails,
  defaultCertificates,
  defaultProjects,
  defaultExperience
} from './src/data/defaultPortfolio.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 8080;
const DB_NAME = process.env.MONGODB_DB || 'lokiportfoilo';
const AUTH_SECRET = process.env.AUTH_SECRET || 'lokiportfoilo-dev-secret-change-in-prod';
const SUBMISSIONS_FILE = path.join(__dirname, 'submissions.txt');

app.use(express.json({ limit: '15mb' }));

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

let lastDbError = null;

function resolveMongoUri() {
  let uri = process.env.MONGODB_URI || '';
  if (!uri) return '';
  if (uri.includes('<db_password>') && process.env.DB_PASSWORD) {
    uri = uri.replace('<db_password>', encodeURIComponent(process.env.DB_PASSWORD));
  }
  return uri;
}

async function seedIfEmpty(database) {
  if (globalThis.__lokiSeeded) return;
  const personalCol = database.collection('personal_details');
  const certsCol = database.collection('certificates');
  const projectsCol = database.collection('projects');
  const expCol = database.collection('experience');

  const existingPersonal = await personalCol.findOne({ _id: 'main' });
  if (!existingPersonal) {
    await personalCol.insertOne({ ...defaultPersonalDetails, _id: 'main' });
    console.log('>>> Seeded personal_details in', DB_NAME);
  }

  if ((await certsCol.countDocuments()) === 0) {
    await certsCol.insertMany(
      defaultCertificates.map((c, idx) => ({ ...c, order: idx }))
    );
    console.log('>>> Seeded certificates in', DB_NAME);
  }

  if ((await projectsCol.countDocuments()) === 0) {
    await projectsCol.insertMany(
      defaultProjects.map((p, idx) => ({ ...p, order: idx }))
    );
    console.log('>>> Seeded projects in', DB_NAME);
  }

  if ((await expCol.countDocuments()) === 0) {
    await expCol.insertMany(
      defaultExperience.map((e, idx) => ({ ...e, order: idx }))
    );
    console.log('>>> Seeded experience in', DB_NAME);
  }

  globalThis.__lokiSeeded = true;
}

async function getDb() {
  const uri = resolveMongoUri();
  if (!uri || uri.includes('<db_password>')) {
    lastDbError = 'MongoDB password/URI not configured in environment variables.';
    return null;
  }

  try {
    if (!globalThis.__mongoClientPromise) {
      const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
      globalThis.__mongoClientPromise = client.connect().catch((err) => {
        globalThis.__mongoClientPromise = null;
        throw err;
      });
    }

    const client = await globalThis.__mongoClientPromise;
    const database = client.db(DB_NAME);
    await seedIfEmpty(database);
    lastDbError = null;
    return database;
  } catch (err) {
    lastDbError = err.message;
    console.error('>>> MongoDB connection failed:', err.message);
    return null;
  }
}

function createToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ username, exp: Date.now() + 1000 * 60 * 60 * 24 * 7 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!decoded.exp || decoded.exp < Date.now()) return null;
    return decoded;
  } catch {
    return null;
  }
}

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  const user = verifyToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
  req.user = user;
  next();
}

async function requireDb(req, res, next) {
  const database = await getDb();
  if (!database) {
    return res.status(503).json({
      error: lastDbError || 'Database not connected. Check MONGODB_URI environment variable.'
    });
  }
  req.db = database;
  next();
}

function hashOtp(otp) {
  return crypto.createHash('sha256').update(`${otp}:${AUTH_SECRET}`).digest('hex');
}

function maskEmail(email) {
  const [user, domain] = (email || '').split('@');
  if (!user || !domain) return '***';
  return `${user.slice(0, 2)}***@${domain}`;
}

// Auth routes (OTP stored in MongoDB so it works across serverless instances)
app.post('/api/auth/request-otp', async (req, res) => {
  try {
    const { email = '', password = '' } = req.body || {};
    const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER || '';
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    const smtpUser = process.env.SMTP_USER || '';
    const smtpPass = process.env.SMTP_PASS || '';
    const smtpHost = process.env.SMTP_HOST || 'smtp.gmail.com';
    const smtpPort = Number(process.env.SMTP_PORT) || 465;

    if (!adminPassword) {
      return res.status(503).json({ error: 'ADMIN_PASSWORD is not configured in environment.' });
    }

    if (
      email.trim().toLowerCase() !== adminEmail.trim().toLowerCase() ||
      password !== adminPassword
    ) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (!adminEmail || !smtpUser || !smtpPass || smtpPass === '<gmail_app_password>') {
      return res.status(503).json({
        error: 'Email OTP not configured. Set SMTP_USER and SMTP_PASS in environment.'
      });
    }

    const database = await getDb();
    if (!database) {
      return res.status(503).json({
        error: lastDbError || 'Database not connected. Check MONGODB_URI environment variable.'
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = Date.now() + 60 * 1000;

    await database.collection('otp_sessions').updateOne(
      { _id: 'admin_otp' },
      {
        $set: {
          otpHash: hashOtp(otp),
          expiresAt,
          attempts: 0,
          createdAt: new Date()
        }
      },
      { upsert: true }
    );

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass
      }
    });

    await transporter.sendMail({
      from: `"K Lohith Portfolio" <${smtpUser}>`,
      to: adminEmail,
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

    return res.json({
      success: true,
      maskedEmail: maskEmail(adminEmail),
      expiresInSeconds: 60
    });
  } catch (err) {
    console.error('>>> OTP request failed:', err.message);
    return res.status(500).json({ error: 'Failed to send OTP email: ' + err.message });
  }
});

app.post('/api/auth/verify-otp', async (req, res) => {
  try {
    const otp = String(req.body?.otp || '').trim();
    if (!/^\d{6}$/.test(otp)) {
      return res.status(400).json({ error: 'Please enter a valid 6-digit OTP.' });
    }

    const database = await getDb();
    if (!database) {
      return res.status(503).json({
        error: lastDbError || 'Database not connected. Check MONGODB_URI environment variable.'
      });
    }

    const otpCol = database.collection('otp_sessions');
    const activeOtp = await otpCol.findOne({ _id: 'admin_otp' });

    if (!activeOtp) {
      return res.status(401).json({ error: 'No active OTP. Please request a new OTP.' });
    }

    if (Date.now() > activeOtp.expiresAt) {
      await otpCol.deleteOne({ _id: 'admin_otp' });
      return res.status(401).json({ error: 'OTP expired (1 minute limit). Please request a new OTP.' });
    }

    const nextAttempts = (activeOtp.attempts || 0) + 1;
    if (nextAttempts > 5) {
      await otpCol.deleteOne({ _id: 'admin_otp' });
      return res.status(429).json({ error: 'Too many wrong attempts. Please request a new OTP.' });
    }
    await otpCol.updateOne({ _id: 'admin_otp' }, { $set: { attempts: nextAttempts } });

    const inputHash = Buffer.from(hashOtp(otp));
    const storedHash = Buffer.from(activeOtp.otpHash);

    if (inputHash.length !== storedHash.length || !crypto.timingSafeEqual(inputHash, storedHash)) {
      return res.status(401).json({ error: 'Invalid 6-digit OTP.' });
    }

    await otpCol.deleteOne({ _id: 'admin_otp' });
    const adminEmail = process.env.ADMIN_EMAIL || 'admin';
    const token = createToken(adminEmail);
    return res.json({ success: true, token, username: adminEmail });
  } catch (err) {
    return res.status(500).json({ error: 'OTP verification failed: ' + err.message });
  }
});

app.get('/api/auth/verify', requireAuth, (req, res) => {
  res.json({ valid: true, username: req.user.username });
});

// Health / Keep-alive ping for MongoDB Atlas M0
app.get('/api/health', async (req, res) => {
  try {
    const database = await getDb();
    if (!database) {
      return res.status(503).json({ ok: false, error: lastDbError || 'Database not connected' });
    }
    await database.command({ ping: 1 });
    return res.json({ ok: true, db: DB_NAME, timestamp: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// Public portfolio fetch
app.get('/api/portfolio', async (req, res) => {
  const database = await getDb();
  if (!database) {
    return res.json({
      dbConnected: false,
      dbName: DB_NAME,
      dbError: lastDbError,
      personalDetails: defaultPersonalDetails,
      certificates: defaultCertificates.map((c, idx) => ({ ...c, _id: `default-cert-${idx}` })),
      projects: defaultProjects.map((p, idx) => ({ ...p, _id: `default-proj-${idx}` })),
      experience: defaultExperience.map((e, idx) => ({ ...e, _id: `default-exp-${idx}` }))
    });
  }

  try {
    const [personalDetails, certificates, projects, experience] = await Promise.all([
      database.collection('personal_details').findOne({ _id: 'main' }),
      database.collection('certificates').find({}).sort({ order: 1, _id: 1 }).toArray(),
      database.collection('projects').find({}).sort({ order: 1, _id: 1 }).toArray(),
      database.collection('experience').find({}).sort({ order: 1, _id: 1 }).toArray()
    ]);

    res.json({
      dbConnected: true,
      dbName: DB_NAME,
      personalDetails: personalDetails || defaultPersonalDetails,
      certificates,
      projects,
      experience
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load portfolio data: ' + err.message });
  }
});

// Personal details update
app.put('/api/personal-details', requireAuth, requireDb, async (req, res) => {
  try {
    const payload = { ...req.body };
    delete payload._id;
    await req.db.collection('personal_details').updateOne(
      { _id: 'main' },
      { $set: { ...payload, updatedAt: new Date() } },
      { upsert: true }
    );
    const updated = await req.db.collection('personal_details').findOne({ _id: 'main' });
    res.json({ success: true, personalDetails: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Resume PDF upload (stored in MongoDB so it works on Vercel read-only filesystem)
app.post('/api/upload/resume', requireAuth, requireDb, async (req, res) => {
  try {
    const { data } = req.body || {};
    if (!data || typeof data !== 'string') {
      return res.status(400).json({ error: 'No PDF file data provided.' });
    }
    const base64 = data.includes(',') ? data.split(',')[1] : data;
    const buffer = Buffer.from(base64, 'base64');

    if (buffer.length === 0 || buffer.subarray(0, 4).toString('ascii') !== '%PDF') {
      return res.status(400).json({ error: 'Invalid file. Please upload a valid PDF.' });
    }

    await req.db.collection('files').updateOne(
      { _id: 'resume_pdf' },
      { $set: { data: base64, updatedAt: new Date() } },
      { upsert: true }
    );

    // Also update local public/data/Resume.pdf when writable (local dev)
    try {
      const dataDir = path.join(__dirname, 'public', 'data');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(path.join(dataDir, 'Resume.pdf'), buffer);
    } catch {
      // Read-only filesystem on serverless (Vercel) — served via /api/resume
    }

    const resumeUrl = `/api/resume?v=${Date.now()}`;
    await req.db.collection('personal_details').updateOne(
      { _id: 'main' },
      { $set: { resumeUrl, updatedAt: new Date() } },
      { upsert: true }
    );

    res.json({ success: true, resumeUrl });
  } catch (err) {
    res.status(500).json({ error: 'Failed to upload resume: ' + err.message });
  }
});

app.get('/api/resume', async (req, res) => {
  try {
    const database = await getDb();
    if (database) {
      const fileDoc = await database.collection('files').findOne({ _id: 'resume_pdf' });
      if (fileDoc?.data) {
        const buffer = Buffer.from(fileDoc.data, 'base64');
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'inline; filename="K_Lohith_Resume.pdf"');
        return res.send(buffer);
      }
    }
    const fallbackPath = path.join(__dirname, 'public', 'data', 'Resume.pdf');
    if (fs.existsSync(fallbackPath)) {
      res.setHeader('Content-Type', 'application/pdf');
      return res.sendFile(fallbackPath);
    }
    return res.status(404).json({ error: 'Resume not found' });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to serve resume: ' + err.message });
  }
});

// Generic collection CRUD helper for certificates, projects, experience
function registerCrudRoutes(routeName, collectionName) {
  app.post(`/api/${routeName}`, requireAuth, requireDb, async (req, res) => {
    try {
      const col = req.db.collection(collectionName);
      const count = await col.countDocuments();
      const doc = { ...req.body, order: count, createdAt: new Date() };
      delete doc._id;
      const result = await col.insertOne(doc);
      res.status(201).json({ success: true, item: { ...doc, _id: result.insertedId } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.put(`/api/${routeName}/:id`, requireAuth, requireDb, async (req, res) => {
    try {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid item ID' });
      }
      const updates = { ...req.body, updatedAt: new Date() };
      delete updates._id;
      const col = req.db.collection(collectionName);
      await col.updateOne({ _id: new ObjectId(id) }, { $set: updates });
      const updated = await col.findOne({ _id: new ObjectId(id) });
      res.json({ success: true, item: updated });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  app.delete(`/api/${routeName}/:id`, requireAuth, requireDb, async (req, res) => {
    try {
      const { id } = req.params;
      if (!ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid item ID' });
      }
      await req.db.collection(collectionName).deleteOne({ _id: new ObjectId(id) });
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
}

registerCrudRoutes('certificates', 'certificates');
registerCrudRoutes('projects', 'projects');
registerCrudRoutes('experience', 'experience');

// Contact endpoint (saves to MongoDB + local file fallback)
app.post('/api/contact', async (req, res) => {
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const database = await getDb();
    if (database) {
      await database.collection('contact_messages').insertOne({
        name,
        email,
        message,
        createdAt: new Date()
      });
    }
    try {
      const timestamp = new Date().toISOString();
      const entry = `[${timestamp}] Name: ${name} | Email: ${email}\nMessage: ${message}\n----------------------------------------\n`;
      fs.appendFileSync(SUBMISSIONS_FILE, entry);
    } catch {
      // Read-only filesystem on serverless
    }
    res.json({ success: true, message: 'Message received successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save submission: ' + err.message });
  }
});

if (!process.env.VERCEL) {
  getDb().finally(() => {
    app.listen(PORT, () => {
      console.log(`>>> Portfolio API Server running on http://localhost:${PORT}`);
    });
  });
}

export default app;
