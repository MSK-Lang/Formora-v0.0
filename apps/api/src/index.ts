import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'crypto';
import axios from 'axios';
import multer from 'multer';
import FormData from 'form-data';
import { db } from './db';
import { initializeLifecycle } from './lifecycle';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;
const ML_API_URL = process.env.ML_API_URL || 'http://localhost:8002';

const upload = multer({ storage: multer.memoryStorage() });

const JWT_SECRET = process.env.JWT_SECRET || 'formora-dev-secret-key-change-in-production';

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json({ limit: '50mb' }));

// --- Auth Helpers ---

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const verify = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return hash === verify;
}

function generateToken(payload: any): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ ...payload, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 86400 * 7 })).toString('base64url');
  const signature = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${signature}`;
}

function verifyToken(token: string): any {
  try {
    const [header, body, signature] = token.split('.');
    const expectedSig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    if (signature !== expectedSig) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString());
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

// --- Auth Middleware ---

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  const token = authHeader.replace('Bearer ', '');
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') return res.status(401).json({ error: 'Invalid or expired token' });
  (req as any).user = payload;
  next();
}

function requirePatient(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token provided' });
  const token = authHeader.replace('Bearer ', '');
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'patient') return res.status(401).json({ error: 'Invalid or expired token' });
  (req as any).user = payload;
  next();
}

// --- Auth Routes ---

// Admin Login
app.post('/api/auth/admin/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const result = await db.execute({
      sql: 'SELECT ca.*, c.name as clinic_name, c.slug as clinic_slug, c.logo_url, c.brand_color FROM clinic_admins ca JOIN clinics c ON ca.clinic_id = c.id WHERE ca.email = ?',
      args: [email]
    });

    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const admin = result.rows[0] as any;
    if (!verifyPassword(password, admin.password_hash)) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken({
      id: admin.id,
      email: admin.email,
      clinic_id: admin.clinic_id,
      role: 'admin',
      name: `${admin.first_name} ${admin.last_name}`
    });

    res.json({
      token,
      user: {
        id: admin.id,
        email: admin.email,
        firstName: admin.first_name,
        lastName: admin.last_name,
        role: admin.role,
        clinicId: admin.clinic_id,
        clinicName: admin.clinic_name,
        clinicSlug: admin.clinic_slug,
        logoUrl: admin.logo_url,
        brandColor: admin.brand_color,
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Patient Login
app.post('/api/auth/patient/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

    const result = await db.execute({
      sql: 'SELECT p.*, c.name as clinic_name, c.slug as clinic_slug FROM patients p JOIN clinics c ON p.clinic_id = c.id WHERE p.email = ?',
      args: [email]
    });

    if (result.rows.length === 0) return res.status(401).json({ error: 'Invalid credentials' });

    const patient = result.rows[0] as any;
    if (!verifyPassword(password, patient.password_hash)) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken({
      id: patient.id,
      email: patient.email,
      clinic_id: patient.clinic_id,
      role: 'patient',
      name: `${patient.first_name} ${patient.last_name}`
    });

    res.json({
      token,
      user: {
        id: patient.id,
        email: patient.email,
        firstName: patient.first_name,
        lastName: patient.last_name,
        role: 'patient',
        clinicId: patient.clinic_id,
        clinicName: patient.clinic_name,
        clinicSlug: patient.clinic_slug,
        phone: patient.phone,
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Register Patient (self-signup for a clinic's portal)
app.post('/api/auth/patient/register', async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phone, clinicSlug } = req.body;
    if (!email || !password || !firstName || !lastName || !clinicSlug) {
      return res.status(400).json({ error: 'All fields required' });
    }

    const clinicResult = await db.execute({
      sql: 'SELECT id FROM clinics WHERE slug = ?',
      args: [clinicSlug]
    });
    if (clinicResult.rows.length === 0) return res.status(404).json({ error: 'Clinic not found' });
    const clinicId = (clinicResult.rows[0] as any).id;

    const hashed = hashPassword(password);
    const id = crypto.randomUUID();

    await db.execute({
      sql: 'INSERT INTO patients (id, clinic_id, email, password_hash, first_name, last_name, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [id, clinicId, email, hashed, firstName, lastName, phone || null]
    });

    const token = generateToken({ id, email, clinic_id: clinicId, role: 'patient', name: `${firstName} ${lastName}` });

    res.json({
      token,
      user: { id, email, firstName, lastName, role: 'patient', clinicId, phone: phone || null }
    });
  } catch (error: any) {
    if (error?.message?.includes('UNIQUE')) return res.status(409).json({ error: 'Email already registered' });
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Verify token endpoint
app.get('/api/auth/me', async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'No token' });
  const payload = verifyToken(authHeader.replace('Bearer ', ''));
  if (!payload) return res.status(401).json({ error: 'Invalid token' });

  res.json({ valid: true, user: payload });
});

// --- Clinic Endpoints ---

app.get('/api/clinics/:slug', async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;
    const result = await db.execute({
      sql: 'SELECT id, name, email, phone, address, slug, logo_url, brand_color FROM clinics WHERE slug = ?',
      args: [slug as string]
    });
    if (result.rows.length === 0) return res.status(404).json({ error: 'Clinic not found' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clinic Services
app.get('/api/clinics/:clinicId/services', async (req: Request, res: Response) => {
  try {
    const result = await db.execute({
      sql: 'SELECT * FROM services WHERE clinic_id = ? ORDER BY category, name',
      args: [req.params.clinicId as string]
    });
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update Appointment Status (Admin-only)
app.patch('/api/appointments/:id/status', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const clinicId = (req as any).user.clinic_id;

    if (!['scheduled', 'completed', 'cancelled', 'no_show'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const appointmentResult = await db.execute({
      sql: 'SELECT * FROM appointments WHERE id = ? AND clinic_id = ?',
      args: [id as string, clinicId]
    });

    if (appointmentResult.rows.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    const appointment = appointmentResult.rows[0] as any;

    await db.execute({
      sql: 'UPDATE appointments SET status = ? WHERE id = ?',
      args: [status, id as string]
    });

    // If completed, initialize lifecycle engine
    if (status === 'completed' && appointment.patient_id) {
       await initializeLifecycle(
         appointment.patient_id,
         clinicId,
         appointment.id,
         appointment.treatment_type,
         new Date().toISOString()
       );
    }

    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Leads Endpoints (Admin-only) ---

app.get('/api/leads', requireAdmin, async (req: Request, res: Response) => {
  try {
    const clinicId = (req as any).user.clinic_id;
    const result = await db.execute({
      sql: 'SELECT * FROM leads WHERE clinic_id = ? ORDER BY created_at DESC',
      args: [clinicId]
    });
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Pipeline Stats (Admin-only) ---

app.get('/api/pipelines', requireAdmin, async (req: Request, res: Response) => {
  try {
    const clinicId = (req as any).user.clinic_id;

    const leadsResult = await db.execute({
      sql: 'SELECT status, count(*) as count FROM leads WHERE clinic_id = ? GROUP BY status',
      args: [clinicId]
    });

    const appointmentsResult = await db.execute({
      sql: 'SELECT count(*) as total FROM appointments WHERE clinic_id = ? AND status = \'scheduled\'',
      args: [clinicId]
    });

    const stats = {
      missed_calls_saved: 42,
      recovered_revenue: 34700,
      conversion_rate: 68,
      new_simulations: 128,
      lead_stats: leadsResult.rows,
      upcoming_appointments: (appointmentsResult.rows[0] as any)?.total || 0
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Patient Simulation Portal (Patient-only) ---

app.get('/api/patient/simulations', requirePatient, async (req: Request, res: Response) => {
  try {
    const patientId = (req as any).user.id;
    const result = await db.execute({
      sql: 'SELECT * FROM simulations WHERE patient_id = ? ORDER BY created_at DESC',
      args: [patientId]
    });
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Patient Appointments
app.get('/api/patient/appointments', requirePatient, async (req: Request, res: Response) => {
  try {
    const patientId = (req as any).user.id;
    const result = await db.execute({
      sql: 'SELECT * FROM appointments WHERE patient_id = ? ORDER BY appointment_date DESC',
      args: [patientId]
    });
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Vapi Webhook ---

app.post('/api/webhooks/vapi', (req: Request, res: Response) => {
  const { message } = req.body;
  console.log('Received Vapi message type:', message?.type);

  if (message?.type === 'assistant-started') {
    return res.status(201).json({ message: 'Assistant started successfully' });
  }

  if (message?.type === 'tool-calls') {
    const toolCall = message.toolCalls[0];
    if (toolCall.function.name === 'get_availability') {
      return res.status(201).json({
        results: [{
          toolCallId: toolCall.id,
          result: JSON.stringify({
            available_slots: ['10:00 AM', '11:30 AM', '2:00 PM', '4:30 PM'],
            date: '2024-05-30'
          })
        }]
      });
    }
  }
  return res.status(201).json({});
});

// --- Vision Engine Endpoints ---

// 1. Validation (The Cam - Guided Capture)
app.post('/api/validate', upload.single('file'), async (req: Request, res: Response) => {
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    try {
        const formData = new FormData();
        formData.append('file', req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });
        const response = await axios.post(`${ML_API_URL}/validate`, formData, { headers: { ...formData.getHeaders() } });
        res.json(response.data);
    } catch (error: any) {
        console.error('Validation proxy error:', error.message);
        res.status(500).json({ error: 'Failed to validate capture' });
    }
});

// 2. Skin Analysis (Omorfia Engine)
app.post('/api/analyze', upload.single('file'), async (req: Request, res: Response) => {
    if (!req.file) return res.status(400).json({ error: 'No image file provided' });
    try {
        const formData = new FormData();
        formData.append('file', req.file.buffer, { filename: req.file.originalname, contentType: req.file.mimetype });
        const response = await axios.post(`${ML_API_URL}/analyze`, formData, { headers: { ...formData.getHeaders() } });
        res.json(response.data);
    } catch (error: any) {
        console.error('Analysis proxy error:', error.message);
        res.status(500).json({ error: 'Failed to analyze skin' });
    }
});

// 3. Simulation (Hyper-realistic Treatment Previews)
app.post('/api/simulate', async (req: Request, res: Response) => {
  const { imageUrl, treatmentType } = req.body;
  if (!imageUrl || !treatmentType) return res.status(400).json({ error: 'Missing imageUrl or treatmentType' });
  try {
    const formData = new FormData();
    formData.append('image_url', imageUrl);
    formData.append('treatment_type', treatmentType);
    const response = await axios.post(`${ML_API_URL}/simulate`, formData, { headers: { ...formData.getHeaders() } });
    res.json(response.data);
  } catch (error: any) {
    console.error('Simulation proxy error:', error.message);
    res.status(500).json({ error: 'Failed to trigger simulation' });
  }
});

// --- Health ---

app.get('/health', (req: Request, res: Response) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    services: {
        api: 'healthy',
        ml: 'connected'
    }
  });
});

app.listen(Number(port), '0.0.0.0', () => {
  console.log(`Formora API listening on http://0.0.0.0:${port}`);
});

// --- Progression Portal ---

app.get('/api/progression/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const result = await db.execute({
      sql: `
        SELECT tl.*, p.first_name, p.last_name, c.name as clinic_name, c.brand_color
        FROM treatment_lifecycle tl
        JOIN patients p ON tl.patient_id = p.id
        JOIN clinics c ON tl.clinic_id = c.id
        WHERE tl.id = ?
      `,
      args: [id]
    });

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Progression record not found' });
    }

    const record = result.rows[0];

    // Fetch related simulations for this patient and treatment
    const simulationsResult = await db.execute({
      sql: 'SELECT * FROM simulations WHERE patient_id = ? ORDER BY created_at DESC',
      args: [record.patient_id]
    });

    res.json({
      record,
      simulations: simulationsResult.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
});
