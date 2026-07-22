# Geolocation-Based Attendance Tracking System (MERN, IoT-ready)

Full-stack attendance management app using geofence validation from browser GPS, with modular architecture prepared for future IoT wearable integration.

## Stack

- **Frontend:** React (Vite), Tailwind CSS, Recharts
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Auth:** JWT, role-based access (`admin`, `student`)

## Project Structure

```text
backend/
  src/
    controllers/
    routes/
    models/
    services/
    middleware/
frontend/
  src/
    components/
    pages/
    services/
    hooks/
```

## Backend Setup

1. Go to backend:

```bash
cd backend
```

2. Create env:

```bash
copy .env.example .env
```

3. Install and run:

```bash
npm install
npm run dev
```

Backend default URL: `http://localhost:5000`

### Backend Notes

- Student self-registers via `/api/auth/register`
- Admin can be seeded at startup using:
  - `SEED_ADMIN_EMAIL`
  - `SEED_ADMIN_PASSWORD`
  - `SEED_ADMIN_NAME`
- Attendance duplicate per day is blocked by:
  - service validation
  - unique index on `{ userId, date }`

## Frontend Setup

1. Go to frontend:

```bash
cd frontend
```

2. Create env:

```bash
copy .env.example .env
```

3. Install and run:

```bash
npm install
npm run dev
```

Frontend default URL: `http://localhost:5173`

## Key Features Implemented

- **Auth + Roles**
  - Student registration
  - Login for both roles
  - JWT protection and role-based route/API guards

- **Attendance Logic**
  - Browser geolocation (`navigator.geolocation`)
  - Geofence check with Haversine distance
  - Mark attendance only inside geofence
  - Duplicate attendance prevention per day

- **IoT-ready Data/Service Design**
  - `deviceId` on user
  - `source` (`web`/`iot`) and `deviceId` on attendance
  - `IoTService` placeholder for future device verification pipelines
  - Attendance API supports `{ location }` or `{ deviceId }` path by `source`

- **Student Dashboard**
  - Mark attendance
  - Today status
  - Attendance history table
  - Monthly bar chart + attendance distribution pie chart

- **Admin Dashboard**
  - Student list
  - Attendance records
  - Daily trend line chart
  - Overall present/absent pie chart
  - Student-wise bar chart

## Example API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/attendance/mark`
- `GET /api/attendance/me`
- `GET /api/attendance/today`
- `GET /api/attendance/all` (admin)
- `GET /api/geofence`
- `POST /api/geofence` (admin)
- `GET /api/dashboard/student`
- `GET /api/dashboard/admin` (admin)
- `GET /api/users/students` (admin)
