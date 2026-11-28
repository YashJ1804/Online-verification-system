# Online Verification System (OVS)

A full-stack **Instrument Verification & Digital Certification Platform** built with **React 19 + Vite + Tailwind CSS v4** and **Python Django 5 + Django REST Framework + JWT**.

---

## Architecture

```
React + Vite (SPA, Port 5173)
  ├── Public Portal     (/, /login, /register, /verify/:certNumber)
  ├── Applicant Portal  (/applicant/*)  ──┐
  ├── Inspector Portal  (/inspector/*)  ──┼── Axios + JWT Auto-Refresh (/api/*)
  └── Admin Portal      (/admin/*)      ──┘
                                          │
                                          ▼
Django 5 + DRF (REST API, Port 8000)
  ├── JWT Auth & RBAC   (Applicant, Inspector, Admin)
  ├── Audit Trail       (ApplicationHistory on every transition)
  ├── Field Reports     (InspectionReport + calibration photo)
  ├── PDF & QR Engine   (Certificate issuance + public QR verification)
  ├── Notifications     (In-app NotificationBell feed)
  └── Swagger / OpenAPI (/api/docs/)
```

---

## Key Features

- **3 Role-Based Portals:**
  - **Applicant:** Register instruments, submit verification applications with document uploads, track live audit timelines, receive in-app notifications, 1-click renew expiring certificates, and download QR-embedded PDF certificates.
  - **Field Inspector:** View assigned site inspections and submit calibration readings (observed error, tolerance limit, pass/fail, seal number, site photo).
  - **Administrator:** Interactive **Recharts** analytics dashboard (monthly volume, status breakdown, category distribution, average turnaround time), application review, inspector assignment, automatic certificate issuance, and CSV exports.
- **Public Verification & Tracking:**
  - **QR Code Certificate Verification (`/verify/:certificateNumber`):** Scan the QR code on any generated PDF certificate to verify `Active` / `Expired` / `Invalid` status without logging in.
  - **Live Application Tracking (`/#track`):** View application status and full audit history by reference ID.
- **API Documentation:** Interactive Swagger UI at `http://127.0.0.1:8000/api/docs/`.

---

## Local Quickstart

### 1. Backend (Django)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py seed_demo
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

### 2. Frontend (React + Vite)
```powershell
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Docker Setup
```bash
docker compose up --build
```
- Frontend: `http://localhost:5173`
- Backend API & Swagger Docs: `http://localhost:8000/api/docs/`

---

## Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin@ovs.demo` | `Demo@123` |
| **Field Inspector** | `inspector@ovs.demo` | `Demo@123` |
| **Applicant** | `applicant@ovs.demo` | `Demo@123` |

- **Demo Tracking Reference:** `OVS-2026-0010`, `OVS-2026-0011`, `OVS-2026-0012`
- **Demo Certificate:** `OVS-CERT-2026-0010`
