import { db } from './db';
import { v4 as uuidv4 } from 'uuid';
import crypto from 'crypto';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
  return `${salt}:${hash}`;
}

async function seed() {
  console.log('Seeding database...');

  const clinicId = 'beverly-hills-clinic';
  const adminId = uuidv4();
  const patientId = uuidv4();

  // Seed Clinic
  await db.execute({
    sql: 'INSERT OR IGNORE INTO clinics (id, name, email, phone, address, slug, logo_url, brand_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    args: [clinicId, 'Beverly Hills Aesthetics', 'info@beverlyhillsaesthetics.com', '+1 310-555-0123', '90210 Wilshire Blvd, Beverly Hills, CA', 'beverly-hills-aesthetics', null, '#c9a96e']
  });

  // Seed Admin
  await db.execute({
    sql: 'INSERT OR IGNORE INTO clinic_admins (id, clinic_id, email, password_hash, first_name, last_name, role) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [adminId, clinicId, 'admin@beverlyhillsaesthetics.com', hashPassword('admin123'), 'Julianne', 'Cross', 'admin']
  });

  // Seed Patient
  await db.execute({
    sql: 'INSERT OR IGNORE INTO patients (id, clinic_id, email, password_hash, first_name, last_name, phone) VALUES (?, ?, ?, ?, ?, ?, ?)',
    args: [patientId, clinicId, 'sarah@example.com', hashPassword('patient123'), 'Sarah', 'Johnson', '+1 310-555-4567']
  });

  // Seed Services
  const services = [
    { name: 'Signature Lip Filler', description: 'Premium hyaluronic acid lip enhancement', price: 800, category: 'injectables', duration: 45 },
    { name: 'Anti-Wrinkle Treatment', description: 'Advanced neuromodulator for dynamic wrinkles', price: 450, category: 'injectables', duration: 30 },
    { name: 'Liquid Facelift', description: 'Strategic volumizing filler placement', price: 2500, category: 'injectables', duration: 60 },
    { name: 'Skin Smoothing Laser', description: 'Fractional CO2 resurfacing', price: 1200, category: 'laser', duration: 90 },
    { name: 'Rhinoplasty Consultation', description: 'Surgical nose reshaping assessment', price: 200, category: 'surgical', duration: 60 },
    { name: 'PRP Hair Restoration', description: 'Platelet-rich plasma therapy', price: 950, category: 'regenerative', duration: 75 },
  ];

  for (const service of services) {
    await db.execute({
      sql: 'INSERT OR IGNORE INTO services (id, clinic_id, name, description, price, category, duration_minutes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      args: [uuidv4(), clinicId, service.name, service.description, service.price, service.category, service.duration]
    });
  }

  // Seed Leads
  const leads = [
    { firstName: 'Sarah', lastName: 'Johnson', status: 'booked', source: 'voice_concierge', treatment: 'Lip Filler', patientId: patientId },
    { firstName: 'Michael', lastName: 'Chen', status: 'simulation_sent', source: 'web_simulation', treatment: 'Botox', patientId: null },
    { firstName: 'Emma', lastName: 'Davis', status: 'contacted', source: 'whatsapp', treatment: 'Rhinoplasty', patientId: null },
    { firstName: 'Olivia', lastName: 'Wilson', status: 'new', source: 'voice_concierge', treatment: 'Skin Smoothing', patientId: null },
    { firstName: 'James', lastName: 'Miller', status: 'booked', source: 'whatsapp', treatment: 'Botox', patientId: null },
  ];

  for (const lead of leads) {
    await db.execute({
      sql: 'INSERT OR IGNORE INTO leads (id, clinic_id, patient_id, first_name, last_name, status, source, treatment_interest, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      args: [uuidv4(), clinicId, lead.patientId, lead.firstName, lead.lastName, lead.status, lead.source, lead.treatment, new Date().toISOString()]
    });
  }

  // Seed Simulations
  await db.execute({
    sql: 'INSERT OR IGNORE INTO simulations (id, clinic_id, patient_id, treatment_plan, status) VALUES (?, ?, ?, ?, ?)',
    args: [uuidv4(), clinicId, patientId, 'Signature Lip Filler - 1ml', 'completed']
  });

  // Seed Appointments
  await db.execute({
    sql: 'INSERT OR IGNORE INTO appointments (id, clinic_id, patient_id, treatment_type, appointment_date, status) VALUES (?, ?, ?, ?, ?, ?)',
    args: [uuidv4(), clinicId, patientId, 'Signature Lip Filler', new Date(Date.now() + 86400000 * 3).toISOString(), 'scheduled']
  });

  console.log('Database seeded successfully.');
  console.log('---');
  console.log('Admin login: admin@beverlyhillsaesthetics.com / admin123');
  console.log('Patient login: sarah@example.com / patient123');
}

seed().catch(console.error);