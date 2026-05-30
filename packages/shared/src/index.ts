export interface Clinic {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  created_at: string;
}

export interface Lead {
  id: string;
  clinic_id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  status: 'new' | 'contacted' | 'simulation_sent' | 'booked' | 'lost';
  source?: string;
  created_at: string;
}

export interface Appointment {
  id: string;
  clinic_id: string;
  lead_id: string;
  treatment_type?: string;
  appointment_date: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no_show';
  notes?: string;
  created_at: string;
}
