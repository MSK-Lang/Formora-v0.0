# Formora — Visual Revenue Architecture for Elite Aesthetic Clinics

**Formora** is an AI-native platform that eliminates revenue leakage for premium medical spas and aesthetic clinics. It combines a 24/7 AI voice concierge with hyper-realistic, identity-preserving treatment simulations to automate the entire patient journey — from missed call to long-term treatment maintenance.

---

## Architecture

```
formora/
├── apps/
│   ├── web/          # React + Vite frontend (B2B dashboard + patient portal)
│   └── api/          # Express + Turso API server (auth, leads, appointments, simulations)
├── packages/         # Shared packages
├── schema.sql        # Database schema (clinics, admins, patients, leads, services)
└── README.md
```

### Frontend (`apps/web`)
- **Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Recharts, React Router
- **Role-based routing:** Admin dashboard (`/` routes) and Patient portal (`/portal/` routes)
- **Premium aesthetic:** Dark mode, gold/white accents, Inter + Playfair Display fonts

### API Server (`apps/api`)
- **Stack:** Express, TypeScript, Turso/libSQL, JWT auth, Multer for file uploads
- **Auth:** PBKDF2 password hashing, JWT tokens with HMAC-SHA256 (7-day expiry)
- **Multi-tenancy:** All data scoped to `clinic_id` via JWT claims

---

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### 1. Install Dependencies
```bash
cd formora
npm install

# Install API-specific deps
cd apps/api && npm install && cd ../..
```

### 2. Initialize Database
```bash
cd apps/api
rm -f formora.db && npx tsx src/init-db.ts
npx tsx src/seed.ts
cd ../..
```

This creates a local SQLite database with test data:
- **Admin:** `admin@beverlyhillsaesthetics.com` / `admin123`
- **Patient:** `sarah@example.com` / `patient123`

### 3. Start the API Server
```bash
cd apps/api && npx tsx src/index.ts
```
API runs on `http://0.0.0.0:3001`

### 4. Start the Frontend
```bash
cd apps/web && npm run dev
```
Frontend runs on `http://0.0.0.0:5173`

---

## Hierarchical Auth System

### Two User Tiers

| Role | Access | Login Endpoint |
|------|--------|---------------|
| **Clinic Admin** | B2B dashboard, financial pipelines, leads, settings | `POST /api/auth/admin/login` |
| **Patient** | Treatment simulations, appointments, progression portal | `POST /api/auth/patient/login` |

### Multi-Tenancy
- Every database query is scoped by `clinic_id` extracted from the JWT token
- Patient data is isolated per clinic — patients from Clinic A can't see data from Clinic B
- Clinic admins manage only their own clinic's leads, appointments, and settings

### API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/admin/login` | Public | Admin login |
| POST | `/api/auth/patient/login` | Public | Patient login |
| POST | `/api/auth/patient/register` | Public | Patient self-signup |
| GET | `/api/auth/me` | Token | Verify token |
| GET | `/api/clinics/:slug` | Public | Get clinic profile |
| GET | `/api/clinics/:clinicId/services` | Public | Get clinic services |
| GET | `/api/leads` | Admin | Get leads (scoped to clinic) |
| GET | `/api/pipelines` | Admin | Revenue pipeline stats |
| GET | `/api/patient/simulations` | Patient | Patient's treatment simulations |
| GET | `/api/patient/appointments` | Patient | Patient's appointments |
| PATCH | `/api/appointments/:id/status` | Admin | Update appointment status |
| POST | `/api/validate` | Public | Validate patient capture photo |
| POST | `/api/analyze` | Public | Skin analysis |
| POST | `/api/simulate` | Public | Generate treatment simulation |
| POST | `/api/webhooks/vapi` | Public | Vapi AI voice webhook |
| GET | `/api/progression/:id` | Public | Treatment lifecycle progression |
| GET | `/health` | Public | Health check |

---

## Key Modules

### 1. AI Voice Concierge
- 24/7 missed call recovery via Vapi.ai integration
- Appointment booking, FAQ, and lead capture via voice
- Configurable persona (Professional, Warm, High-End)

### 2. Vision Engine (Treatment Simulations)
- Guided photo capture with quality validation
- AI-powered skin analysis via Omorfia engine
- Hyper-realistic treatment outcome simulations
- Identity-preserving generation

### 3. Predictive Visual Lifecycle Engine
- Tracks treatment degradation over time
- Automatically notifies patients for follow-up appointments
- Estimated return-to-baseline projections
- Clinic-branded progression portal (shareable links)

---

## Database Schema

The SQLite/Turso database includes these tables:

- **clinics** — Clinic profiles with slug, brand color, logo
- **clinic_admins** — Dashboard users (password hashed, role-based)
- **patients** — End-user accounts (password hashed)
- **leads** — Inbound leads from voice, web, WhatsApp
- **appointments** — Scheduled treatments with status tracking
- **simulations** — AI-generated treatment previews
- **services** — Per-clinic treatment catalog with pricing
- **treatment_lifecycle** — Degradation tracking for predictive maintenance

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons
- **Backend:** Express, TypeScript, Turso/libSQL, JWT, Multer
- **AI/ML:** Vapi.ai (voice), Stable Diffusion/ComfyUI (simulations), Omorfia (skin analysis)
- **Auth:** Custom JWT with PBKDF2-SHA512 password hashing

---

## License

Proprietary — Formora Inc.