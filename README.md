# LessTaxi Mini HR & Attendance Management System

A full-stack Mini HR & Attendance Management System built with **Node.js, Express, MongoDB (Mongoose)** on the backend and **Next.js (App Router) + Tailwind CSS** on the frontend.

---

## Features

### Authentication & Role-Based Security
- Secure password hashing with `bcrypt` and JWT authentication (`{ userId, role, mustChangePassword }`).
- Role-based access control (`admin` and `employee`) enforced on both backend middleware and frontend route guards.
- Mandatory password change flow on first login for newly created employees (`mustChangePassword: true` forces redirect to `/change-password`).
- Immediate access revocation when an account is deactivated (`isActive: false`).

### Admin Portal (`/admin/...`)
- **Dashboard (`/admin/dashboard`)**: Employee account statistics (total, active, inactive) and quick navigation to HR modules.
- **Employee Management (`/admin/employees`, `/admin/employees/[id]`)**:
  - Create employees with manual or auto-generated cryptographically secure temporary passwords (displayed once with a copy button).
  - Real-time search by employee full name.
  - View detailed employee profiles and edit personal/department details.
  - Deactivate and reactivate employee accounts with confirmation dialogs.
- **Attendance Reports (`/admin/reports`)**:
  - Generate monthly attendance reports for any employee and month (`YYYY-MM`).
  - Monthly summary metrics (Total Monthly Hours, Total Days Worked, Employee Info).
  - Chronological daily breakdown displaying all check-in / check-out sessions per day (including multi-session days and active sessions) plus printable view.

### Employee Portal (`/employee/...`)
- **Daily Attendance (`/employee/dashboard`)**:
  - Live current date & clock display with real-time `Checked In` / `Not Checked In` status badge.
  - One-click **Check In** and **Check Out** recorded strictly with server timestamps (`new Date()`).
  - Supports multiple work sessions per day while preventing overlapping check-ins or invalid check-outs.
  - Live summary of today's total hours worked and chronological list of today's sessions.
- **Attendance History (`/employee/history`)**:
  - View personal attendance history (strictly isolated to the logged-in employee) with `YYYY-MM` month filtering and total worked hours summary.

---

## Tech Stack

- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JSON Web Token (`jsonwebtoken`), `bcrypt`, `zod`, `cors`, `cookie-parser`, `dotenv`, `nodemon`
- **Frontend**: Next.js 15 (App Router), React 19, Tailwind CSS, `lucide-react`

---

## Project Structure

```text
lesstaxi-hr-attendance/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                   # MongoDB connection helper
│   │   ├── controllers/
│   │   │   ├── authController.js       # Login, change password, me, logout
│   │   │   ├── employeeController.js   # Admin employee CRUD & deactivation
│   │   │   ├── attendanceController.js # Employee check-in/out, today, history
│   │   │   └── reportController.js     # Admin monthly attendance reports
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js       # protect & authorize(...roles)
│   │   │   ├── validateMiddleware.js   # Zod request body validator
│   │   │   └── errorMiddleware.js      # 404 & centralized error handler
│   │   ├── models/
│   │   │   ├── User.js                 # User schema (admin & employee)
│   │   │   └── Attendance.js           # Attendance session schema
│   │   ├── routes/
│   │   │   ├── authRoutes.js           # /api/auth
│   │   │   ├── employeeRoutes.js       # /api/employees
│   │   │   ├── attendanceRoutes.js     # /api/attendance
│   │   │   └── reportRoutes.js         # /api/reports
│   │   ├── utils/
│   │   │   ├── date.js                 # YYYY-MM-DD, duration & hour helpers
│   │   │   ├── jwt.js                  # JWT signing, verification & user sanitization
│   │   │   ├── password.js             # Secure temporary password generator
│   │   │   └── validationSchemas.js    # Zod schemas
│   │   ├── app.js                      # Express app setup
│   │   ├── server.js                   # Server entrypoint
│   │   └── seed.js                     # Initial Admin account seed script
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── admin/
│   │   │   ├── layout.js               # Admin protected layout & sidebar
│   │   │   ├── dashboard/page.js       # Admin dashboard
│   │   │   ├── employees/
│   │   │   │   ├── page.js             # Employee directory & search
│   │   │   │   └── [id]/page.js        # Employee profile view
│   │   │   └── reports/page.js         # Monthly attendance reports
│   │   ├── employee/
│   │   │   ├── layout.js               # Employee protected layout & sidebar
│   │   │   ├── dashboard/page.js       # Daily attendance check-in/out
│   │   │   └── history/page.js         # Personal attendance history
│   │   ├── change-password/page.js     # Forced & voluntary password change
│   │   ├── login/page.js               # Login page
│   │   ├── layout.js                   # Root layout with AuthProvider
│   │   ├── page.js                     # Role-based landing redirect
│   │   └── globals.css                 # Tailwind & background theme utilities
│   ├── components/
│   │   ├── AdminLayoutShell.js
│   │   ├── EmployeeLayoutShell.js
│   │   ├── ConfirmStatusModal.js
│   │   ├── EmployeeFormModal.js
│   │   └── ProtectedRoute.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── lib/
│   │   ├── api.js                      # Centralized API client
│   │   └── formatters.js               # Date, time, and duration helpers
│   ├── .env.local.example
│   ├── .gitignore
│   └── package.json
├── .gitignore
└── README.md
```

---

## Environment Variables

Create the following two environment files locally before running the app (both are excluded from Git via `.gitignore`).

### 1. Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and update the placeholder values:

```env
NODE_ENV=development
PORT=5000

# Local MongoDB or MongoDB Atlas connection string
MONGO_URI=mongodb://127.0.0.1:27017/lesstaxi_hr_attendance

# Use a strong random secret (at least 32 characters)
JWT_SECRET=replace_with_a_strong_random_secret_key_at_least_32_chars
JWT_EXPIRES_IN=7d

# Frontend origin for CORS
CLIENT_URL=http://localhost:3000

# Optional: Initial Admin seed configuration
SEED_ADMIN_EMPLOYEE_ID=ADM001
SEED_ADMIN_NAME=System Administrator
SEED_ADMIN_EMAIL=admin@lesstaxi.com
SEED_ADMIN_PASSWORD=replace_with_initial_admin_password
```

### 2. Frontend (`frontend/.env.local`)
Copy `frontend/.env.local.example` to `frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## Local Setup & Running Instructions

### Prerequisites
- **Node.js** v18+ (recommended v20+ or v24+)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** cluster

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend (from project root)
cd ../frontend
npm install
```

### 2. Configure Environment Files
- Create `backend/.env` from `backend/.env.example`.
- Create `frontend/.env.local` from `frontend/.env.local.example`.

### 3. Seed the Initial Admin Account
Run once to safely create the initial Admin user (skips automatically if already present):
```bash
cd backend
npm run seed
```

### 4. Start the Backend Server
```bash
cd backend
npm run dev
# Production: npm start
```
The API will be available at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 5. Start the Frontend App
Open a second terminal:
```bash
cd frontend
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## API Endpoints Summary

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/login` | Public | Authenticate user and return JWT |
| `POST` | `/api/auth/change-password` | Authenticated | Change password and clear `mustChangePassword` |
| `GET` | `/api/auth/me` | Authenticated | Fetch current authenticated user |
| `POST` | `/api/auth/logout` | Public / Auth | Clear auth cookie and sign out |
| `POST` | `/api/employees` | Admin | Create employee with temporary password |
| `GET` | `/api/employees?search=` | Admin | List/search employees by full name |
| `GET` | `/api/employees/:id` | Admin | View employee profile |
| `PUT` | `/api/employees/:id` | Admin | Update employee details |
| `PATCH` | `/api/employees/:id/deactivate` | Admin | Deactivate employee account |
| `PATCH` | `/api/employees/:id/reactivate` | Admin | Reactivate employee account |
| `POST` | `/api/attendance/check-in` | Employee | Start a new attendance session |
| `POST` | `/api/attendance/check-out` | Employee | Close active session & calculate duration |
| `GET` | `/api/attendance/today` | Employee | Get today's sessions & live summary |
| `GET` | `/api/attendance/history?month=` | Employee | Get personal attendance history |
| `GET` | `/api/reports/attendance?employeeId=&month=` | Admin | Generate monthly attendance report |

---

## Sample Test Login Credentials

Fill in your local/deployed test credentials below before submission:

| Role | Employee ID | Email | Password | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | `ADM001` | `<your-admin-email@lesstaxi.com>` | `<your-admin-password>` | Created via `npm run seed` |
| **Employee** | `EMP001` | `<your-employee-email@lesstaxi.com>` | `<your-employee-password>` | Created via Admin → Employees (must change temporary password on first login) |
