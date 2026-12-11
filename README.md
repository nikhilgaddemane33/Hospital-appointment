# Hospital Appointment Management System (CarePulse)

A full-stack **MERN** web application built for **Backend Development – I (BTIN331)** CIA Practical Examination.

---

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, CSS
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication & Security:** JWT (`jsonwebtoken`), `bcryptjs`

---

## Project Structure

```text
Hospital Appointment/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── doctorController.js
│   │   └── appointmentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorHandler.js
│   │   ├── logger.js
│   │   └── validation.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── DoctorCard.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── BookAppointment.jsx
│   │   │   ├── DoctorDetails.jsx
│   │   │   ├── Doctors.jsx
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ManageAppointments.jsx
│   │   │   ├── ManageDoctors.jsx
│   │   │   ├── MyAppointments.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Setup & Installation

### 1. Prerequisites

- Node.js (v18+ recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` (or a MongoDB Atlas connection string)

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (you can copy `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/hospital_appointment
JWT_SECRET=your_super_secret_jwt_key_change_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Seed the database with the default admin account, sample patient account, and 6 sample doctors:

```bash
npm run seed
```

**Default Seeded Credentials:**
- **Admin:** `admin@hospital.com` / `Admin@123`
- **Patient:** `patient@hospital.com` / `Patient@123`

Start the backend server:

```bash
npm run dev
```

The API server will run on `http://localhost:5000`.

### 3. Frontend Setup

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The React app will run on `http://localhost:5173`.

---

## REST API Endpoints

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new patient
- `POST /api/auth/login` — Authenticate user and return JWT token
- `GET /api/auth/profile` — Get logged-in user profile (Protected)

### Doctors (`/api/doctors`)
- `GET /api/doctors` — List all doctors (supports `?search=` and `?specialization=`)
- `GET /api/doctors/:id` — Get single doctor details
- `POST /api/doctors` — Add a doctor (Admin only)
- `PUT /api/doctors/:id` — Update doctor details (Admin only)
- `DELETE /api/doctors/:id` — Delete a doctor (Admin only)

### Appointments (`/api/appointments`)
- `POST /api/appointments` — Book an appointment (Authenticated Patient/Admin)
- `GET /api/appointments` — View own appointments (Patient) or all appointments (Admin)
- `GET /api/appointments/stats` — View dashboard counts (Admin only)
- `GET /api/appointments/:id` — View single appointment (Owner or Admin)
- `PUT /api/appointments/:id` — Update appointment date/time (Owner or Admin)
- `PATCH /api/appointments/:id/status` — Update status (`Pending`, `Approved`, `Rejected`, `Completed`, `Cancelled`) (Admin only)
- `DELETE /api/appointments/:id` — Cancel appointment (Owner or Admin)
