-- Formora Schema: Visual Revenue Architecture for Elite Aesthetic Clinics

-- Clinics Table
CREATE TABLE IF NOT EXISTS clinics (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    address TEXT,
    slug TEXT UNIQUE NOT NULL,
    logo_url TEXT,
    brand_color TEXT DEFAULT '#0a0a0a',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Clinic Admins (B2B Dashboard Users)
CREATE TABLE IF NOT EXISTS clinic_admins (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    role TEXT DEFAULT 'admin', -- admin, staff
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE
);

-- Patients (End-Users who access treatment simulations)
CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE
);

-- Leads Table
CREATE TABLE IF NOT EXISTS leads (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    patient_id TEXT,
    first_name TEXT,
    last_name TEXT,
    email TEXT,
    phone TEXT,
    status TEXT DEFAULT 'new', -- new, contacted, simulation_sent, booked, lost
    source TEXT, -- voice_concierge, web_simulation, whatsapp, portal
    treatment_interest TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id),
    FOREIGN KEY (patient_id) REFERENCES patients(id)
);

-- Appointments Table
CREATE TABLE IF NOT EXISTS appointments (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    lead_id TEXT,
    patient_id TEXT,
    treatment_type TEXT,
    appointment_date DATETIME,
    status TEXT DEFAULT 'scheduled', -- scheduled, completed, cancelled, no_show
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id),
    FOREIGN KEY (lead_id) REFERENCES leads(id),
    FOREIGN KEY (patient_id) REFERENCES patients(id)
);

-- Simulations Table
CREATE TABLE IF NOT EXISTS simulations (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    patient_id TEXT,
    lead_id TEXT,
    original_image_url TEXT,
    simulated_image_url TEXT,
    treatment_plan TEXT,
    status TEXT DEFAULT 'pending', -- pending, completed, viewed
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id),
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (lead_id) REFERENCES leads(id)
);

-- Services/Pricing Table (per-clinic)
CREATE TABLE IF NOT EXISTS services (
    id TEXT PRIMARY KEY,
    clinic_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    category TEXT, -- injectables, surgical, skincare
    duration_minutes INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE
);
-- Treatment Lifecycle Table (Degradation Tracker)
CREATE TABLE IF NOT EXISTS treatment_lifecycle (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    clinic_id TEXT NOT NULL,
    appointment_id TEXT NOT NULL,
    treatment_type TEXT NOT NULL,
    treatment_date DATETIME NOT NULL,
    expected_duration_days INTEGER NOT NULL,
    last_notified_at DATETIME,
    status TEXT DEFAULT 'active', -- active, completed, archived
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (clinic_id) REFERENCES clinics(id) ON DELETE CASCADE,
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);
