import { db } from './db';
import { v4 as uuidv4 } from 'uuid';
import { initializeLifecycle } from './lifecycle';

async function test() {
  console.log('Setting up test data for Lifecycle Engine...');

  const clinicId = 'beverly-hills-clinic';
  const patientIdResult = await db.execute({
    sql: 'SELECT id FROM patients WHERE email = ?',
    args: ['sarah@example.com']
  });
  
  if (patientIdResult.rows.length === 0) {
    console.error('Sarah not found. Please run npm run seed first.');
    return;
  }
  
  const patientId = (patientIdResult.rows[0] as any).id;

  // 1. Create a completed appointment from 80 days ago
  const appointmentId = uuidv4();
  const treatmentDate = new Date();
  treatmentDate.setDate(treatmentDate.getDate() - 80);
  const treatmentDateIso = treatmentDate.toISOString();

  await db.execute({
    sql: 'INSERT INTO appointments (id, clinic_id, patient_id, treatment_type, appointment_date, status) VALUES (?, ?, ?, ?, ?, ?)',
    args: [appointmentId, clinicId, patientId, 'Botox', treatmentDateIso, 'completed']
  });

  // 2. Initialize lifecycle
  await initializeLifecycle(patientId, clinicId, appointmentId, 'Botox', treatmentDateIso);

  console.log('Test data set up. Now run the worker.');
}

test().catch(console.error);
