# KAAM-SETU
### *Har Hunar Ki Pehchaan. Har Worker Ko Kaam.*

KAAM-SETU is a full-stack **Digital Professional Identity, Work Portfolio, and Employment Ecosystem** built for India's skilled and semi-skilled local workforce—connecting electricians, plumbers, carpenters, painters, masons, welders, construction workers, and furniture craftsmen directly with homeowners, contractors, and businesses.

---

## Key Differentiating Features

1. **Digital Worker Identity & QR Identity Card**: Every registered worker receives a unique Worker ID (e.g., `KS-PNQ-1001`) and a downloadable PNG ID Card containing a scannable QR code linked directly to their live public profile.
2. **Real Work Portfolio**: Workers upload photographs, titles, categories, completion dates, and locations of actual completed work so customers can evaluate craftsmanship before hiring.
3. **Smart Worker Discovery & Location Map**: Filter workers by profession, skills, city, PIN code, experience, availability, rating, and verification status, with both Grid and interactive Map discovery views.
4. **AI-Powered Smart Matching**: Customers can describe requirements in natural language or structured filters; a transparent weighted scoring engine (`backend/utils/aiMatcher.js`) ranks workers with match percentages and explanation tags.
5. **Trust & Manual Verification System**: Workers submit masked identity documents (`Verification Pending`). Only authenticated Admins can approve (`Verified`) or reject (`Not Verified`) requests—never auto-verified. Platform identity verification is clearly distinguished from government/trade certifications.
6. **Direct Job Request & Verified Review Lifecycle**: Customers send trackable job requests (`Pending` → `Accepted` / `Rejected` → `Completed`). Only customers with a `Completed` job request can submit a verified 1–5 star review.
7. **Multilingual Accessibility**: Built-in language switcher supporting **English**, **हिन्दी (Hindi)**, and **मराठी (Marathi)** across navigation, landing page, forms, and dashboards.

---

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, Lucide React, React Router, Axios, `qrcode.react`
- **Backend**: Node.js, Express.js, Express Validator, Multer (local image/document uploads with Cloudinary-ready hooks)
- **Database**: MongoDB + Mongoose (10 structured models: `User`, `WorkerProfile`, `CustomerProfile`, `Portfolio`, `Job`, `JobApplication`, `JobRequest`, `Review`, `SavedWorker`, `Verification`)
- **Authentication & Security**: `bcryptjs` password hashing, JWT authentication, role-based authorization (`worker`, `customer`, `admin`), input validation, private document isolation

---

## Project Structure

```
PromptWars/
├── backend/
│   ├── config/db.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/              # All 10 MongoDB schemas
│   ├── routes/              # Auth, Workers, Portfolio, Jobs, Customers, Reviews, Verifications, AI, Admin
│   ├── utils/
│   │   ├── aiMatcher.js
│   │   ├── locationHelper.js
│   │   ├── sampleAssets.js
│   │   ├── seedData.js
│   │   └── workerIdGenerator.js
│   ├── uploads/             # Local image & document storage + generated sample SVGs
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Footer, Logo, WorkerCard, DigitalIdCard, WorkerMap, JobRequestModal
│   │   ├── context/         # AuthContext, LanguageContext
│   │   ├── i18n/            # English, Hindi, Marathi translations
│   │   ├── pages/           # Home, FindWorkers, AiMatch, PublicProfile, Login, Register, 3 Dashboards
│   │   └── utils/api.js
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── README.md
```

---

## Environment Variables (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/kaamsetu
JWT_SECRET=kaamsetu_super_secret_jwt_key_2026_dev
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
UPLOAD_DIR=uploads
DEMO_MODE=true
```

> Local file upload (`backend/uploads`) and transparent rule-based AI matching work out of the box without requiring external API keys.

---

## Installation & Local Setup

### Prerequisites
- Node.js (v18+ or v22 LTS)
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 1. Install Backend Dependencies & Seed Database
```bash
cd backend
npm install
npm run seed
npm run dev
```
The backend starts at `http://localhost:5000` (and also auto-seeds on first boot if the database is empty).

### 2. Install Frontend Dependencies & Run Dev Server
```bash
cd frontend
npm install
npm run dev
```
The frontend runs at `http://localhost:5173` and proxies `/api` and `/uploads` requests to `http://localhost:5000`.

---

## Demo Login Credentials

You can also use the **1-Click Demo Login** buttons directly on `/login`.

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Worker** | Rajesh Kulkarni (Electrician, Pune) | `rajesh.electrician@kaamsetu.in` | `Worker@123` |
| **Worker** | Suresh Pawar (Plumber, Pune) | `suresh.plumber@kaamsetu.in` | `Worker@123` |
| **Worker** | Mahesh Deshmukh (Carpenter, Mumbai) | `mahesh.carpenter@kaamsetu.in` | `Worker@123` |
| **Customer** | Ananya Kulkarni (Homeowner, Pune) | `customer1@kaamsetu.in` | `Customer@123` |
| **Customer** | Rohit Sharma (Contractor, Mumbai) | `customer2@kaamsetu.in` | `Customer@123` |
| **Customer** | Priya Deshpande (Business, Nagpur) | `customer3@kaamsetu.in` | `Customer@123` |
| **Admin** | KAAM-SETU Admin | `admin@kaamsetu.in` | `Admin@123` |
