import { db } from './db';
import { v4 as uuidv4 } from 'uuid';

export const TREATMENT_DURATIONS: Record<string, number> = {
  'Botox': 120, // 4 months
  'Anti-Wrinkle Treatment': 120,
  'Signature Lip Filler': 180, // 6 months
  'Liquid Facelift': 365, // 1 year
  'PRP Hair Restoration': 30, // Usually done in series
};

export async function initializeLifecycle(
  patientId: string,
  clinicId: string,
  appointmentId: string,
  treatmentType: string,
  treatmentDate: string
) {
  const duration = TREATMENT_DURATIONS[treatmentType] || 90; // Default 90 days

  const id = uuidv4();
  await db.execute({
    sql: `INSERT INTO treatment_lifecycle (
      id, patient_id, clinic_id, appointment_id, treatment_type, treatment_date, expected_duration_days
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [id, patientId, clinicId, appointmentId, treatmentType, treatmentDate, duration]
  });

  return id;
}

export async function getPendingReengagements() {
  // Re-engage at Day 75
  const result = await db.execute({
    sql: `
      SELECT tl.*, p.first_name, p.last_name, p.email, p.phone, c.name as clinic_name
      FROM treatment_lifecycle tl
      JOIN patients p ON tl.patient_id = p.id
      JOIN clinics c ON tl.clinic_id = c.id
      WHERE tl.status = 'active'
      AND tl.last_notified_at IS NULL
      AND date(tl.treatment_date, '+75 days') <= date('now')
    `,
    args: []
  });

  return result.rows;
}

export async function markAsNotified(id: string) {
  await db.execute({
    sql: 'UPDATE treatment_lifecycle SET last_notified_at = CURRENT_TIMESTAMP WHERE id = ?',
    args: [id]
  });
}
