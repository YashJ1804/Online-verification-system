# Online Verification System (OVS) — Project Handover & Verification Guide

A complete reference for running, testing, and verifying the **Online Verification System (OVS)** full-stack application (React 19 + Vite + Tailwind CSS v4 frontend & Python Django 5 + DRF + JWT backend).

---

## 1. Live URLs & Services

| Service | URL | Notes |
| :--- | :--- | :--- |
| **Frontend Web App** | `http://localhost:5173` | Applicant, Inspector, Admin & Public portals |
| **Public QR Verification** | `http://localhost:5173/verify` | Verify certificate authenticity without login |
| **Backend API Base** | `http://127.0.0.1:8000/api/` | Proxied automatically via `/api` on port `5173` |
| **Swagger / OpenAPI Docs** | `http://127.0.0.1:8000/api/docs/` | Interactive API explorer |
| **OpenAPI Schema (YAML/JSON)** | `http://127.0.0.1:8000/api/schema/` | Raw OpenAPI 3.0 schema |
| **Django Admin Panel** | `http://127.0.0.1:8000/admin/` | Direct database administration |

---

## 2. Login Credentials (Populated Server Accounts)

| Role | Name / Organization | Email | Password | Portal Route |
| :--- | :--- | :--- | :--- | :--- |
| **Administrator** | OVS Administrator | `admin@ovs.local` | `Admin@12345` | `/admin/dashboard` |
| **Field Inspector** | Rajesh Verma (Central Metrology Unit) | `rajesh.verma@ovs.local` | `Inspector@123` | `/inspector/dashboard` |
| **Applicant 1** | Ananya Kapoor (Apex Agro & Weighing Solutions) | `contact@apexweighing.in` | `Apex@12345` | `/applicant/dashboard` |
| **Applicant 2** | Harpreet Singh (Northern Freight & Logistics) | `ops@northernlogistics.in` | `North@12345` | `/applicant/dashboard` |

### Populated Records for Testing
- **Applications (`/#track`):**
  - `OVS-2026-1001` — Precision Counter Scale (**Approved**, includes inspection report & audit trail)
  - `OVS-2026-1002` — 60T Electronic Weighbridge (**Inspection Scheduled**, assigned to Rajesh Verma)
  - `OVS-2026-1003` — Industrial Platform Scale (**Under Review**)
  - `OVS-2026-1004` — Fleet Fuel Dispenser Meter (**Pending**)
- **Active Certificate (`/verify/OVS-CERT-2026-1001`):**
  - `OVS-CERT-2026-1001` (Precision Counter Scale, valid for 1 year, downloadable as QR-embedded PDF)

---

## 3. Step-by-Step Manual Verification Checklist

### Step 1: Public Portal (Logged Out)
1. **Home Page (`http://localhost:5173`):** Verify all sections render cleanly.
2. **Application Tracking (`/#track`):**
   - Enter `OVS-2026-1001` → Confirm **Approved** status and **Verification Timeline** audit history appear.
   - Enter `OVS-2026-1002` → Confirm **Inspection Scheduled**.
   - Enter `OVS-9999` → Confirm not-found error message.
3. **QR Certificate Verification (`http://localhost:5173/verify`):**
   - Open `http://localhost:5173/verify/OVS-CERT-2026-1001` → Confirm **Active** badge and instrument details.
   - Test `OVS-CERT-INVALID` → Confirm **Invalid Certificate** state.

### Step 2: Applicant Portal (`contact@apexweighing.in` / `Apex@12345`)
1. **Dashboard & Notifications:** Verify stats (`2` applications, `1` pending/in-progress, `1` approved, `2` instruments) and test the **Notification Bell** in the top-right.
2. **My Instruments:** View `Precision Counter Scale` (**Verified**) and `Industrial Platform Scale` (**Pending**). Click **Register Instrument** to add a new device.
3. **My Applications & Audit Trail:** Click **Details** on `OVS-2026-1001` to inspect the **Field Inspection Report** and **Audit Trail & Status History**. Submit a **New Application** with a file attachment.
4. **Certificates & 1-Click Renewal:**
   - Click **PDF** on `OVS-CERT-2026-1001` and confirm the downloaded PDF contains a scannable QR code.
   - Click **Renew** to confirm **New Application** opens pre-filled with that instrument and `Renewal Verification`.
5. **My Profile:** Update phone/address, save, and refresh to confirm persistence. Sign out.

### Step 3: Field Inspector Portal (`rajesh.verma@ovs.local` / `Inspector@123`)
1. **Dashboard:** Confirm `OVS-2026-1002` (`60T Electronic Weighbridge`) appears under upcoming inspections.
2. **Submit Calibration Report:** Open **Assigned Inspections** → **Log Readings** on `OVS-2026-1002` → Enter `Observed Error` (e.g. `+0.02 tonne`), `Tolerance Limit` (e.g. `±0.05 tonne`), `Passed`, `Seal Number`, and submit. Sign out.

### Step 4: Administrator Portal (`admin@ovs.local` / `Admin@12345`)
1. **Analytics Dashboard:** Verify the **Status Breakdown** donut chart, **Monthly Application Volume** bar chart, **Instruments by Category** bar chart, and **Avg Turnaround** KPI render.
2. **Review & Approve:** Open **Application Management** → **Review** `OVS-2026-1002` → Confirm Rajesh Verma's inspection report appears → Set status to **Approved** → **Save Decision**.
3. **CSV Exports & Side Effects:**
   - Click **Export CSV** on **Application Management** and **Instrument Records**.
   - Confirm `60T Electronic Weighbridge` is now **Verified** in **Instrument Records**.
   - Confirm a new certificate was auto-issued in **Certificates** and downloads as a QR PDF.

---

## 4. API Endpoints & Health Documentation

### Endpoint Reference

| Method & Path | Auth / Role | Purpose |
| :--- | :--- | :--- |
| `POST /api/auth/register/` | Public | Register a new applicant account (returns JWT pair) |
| `POST /api/auth/login/` | Public | Authenticate email & password (returns JWT `access` + `refresh`) |
| `POST /api/auth/refresh/` | Public | Refresh an expired JWT `access` token |
| `GET / PATCH /api/auth/me/` | Authenticated | Read or update current user profile |
| `GET /api/track/<reference>/` | Public | Lookup application status and audit history by reference |
| `GET /api/verify/<certificate_number>/` | Public | Verify certificate authenticity (`Active` / `Expired` / `Invalid`) |
| `GET / POST /api/instruments/` | Applicant / Admin | List instruments (supports `?search=`, `?status=`, `?page=`) or register new |
| `GET / PATCH /api/instruments/<code>/` | Applicant / Admin | Retrieve instrument or update status (Admin only) |
| `GET / POST /api/applications/` | Applicant / Admin | List applications (supports `?search=`, `?status=`, `?page=`) or submit (`multipart/form-data`) |
| `GET / PATCH /api/applications/<reference>/` | Applicant / Inspector / Admin | View application details or review/assign inspector/approve (Admin only) |
| `GET /api/certificates/` | Applicant / Admin | List issued certificates |
| `GET /api/inspector/assignments/` | Inspector / Admin | List inspections assigned to the logged-in inspector |
| `POST /api/inspector/assignments/<reference>/report/` | Inspector / Admin | Submit field calibration report & optional photo |
| `GET /api/notifications/` | Authenticated | List user notifications and `unreadCount` |
| `PATCH /api/notifications/<id>/read/` | Authenticated | Mark a notification as read |
| `POST /api/notifications/read-all/` | Authenticated | Mark all notifications as read |
| `GET /api/admin/applicants/` | Admin | List applicants with nested instruments & applications |
| `GET /api/admin/inspectors/` | Admin | List field inspectors for assignment |
| `GET /api/admin/analytics/` | Admin | Monthly volume, status breakdown, category counts & avg turnaround |
| `GET /api/admin/export/applications/` | Admin | Download applications CSV report |
| `GET /api/admin/export/instruments/` | Admin | Download instruments CSV report |
| `GET /api/schema/` | Public | OpenAPI 3.0 schema |
| `GET /api/docs/` | Public | Interactive Swagger UI |

---

## 5. Verified Health & Test Summary

| Check | Command | Result |
| :--- | :--- | :--- |
| **Frontend Lint** | `npm run lint` | **0 errors** (`3` minor React Compiler / Fast Refresh warnings) |
| **Frontend Build** | `npm run build` | **Passed** (`1.66s`) |
| **Django System Check** | `python manage.py check` | **0 issues** |
| **OpenAPI Schema Validation** | `python manage.py spectacular --validate` | **0 errors** (`schema: 200`, `docs: 200`) |
| **Django Automated Tests** | `python manage.py test verification --verbosity=2` | **5 / 5 passed** (`8.574s`, `OK`) |
| **Live DB & Auth Smoke Checks** | `/api/track/`, `/api/verify/`, `/api/docs/`, `/api/auth/login/` | **All returned `200 OK`** |

### Quick Local Commands
```powershell
# Backend
cd backend
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000

# Frontend
npm run dev

# Docker (Full Stack)
docker compose up --build
```

