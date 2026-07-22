# 📍 Geolocation-Based Attendance Tracking System

> A smart IoT-enabled attendance management system that automates classroom attendance using **ESP8266**, **GPS Geofencing**, and the **MERN Stack**. The system ensures that attendance is marked only when a registered student's device is physically present within the classroom geofence during an active lecture session.

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)
![ESP8266](https://img.shields.io/badge/IoT-ESP8266-orange)

---

# 📖 Overview

Traditional attendance systems are manual, time-consuming, and vulnerable to proxy attendance. This project introduces an automated attendance solution using **IoT and GPS-based geofencing**.

The administrator defines a classroom geofence and starts a lecture session. Students carrying their registered **ESP8266 + GPS device** automatically have their attendance recorded only if they are inside the authorized area during the active session.

The system combines real-time location tracking, secure authentication, session management, and automated report generation into a single platform.

---

# ✨ Features

## 👨‍💼 Admin Module

- Secure JWT Authentication
- Dashboard Overview
- Student Management
- Subject Management
- Geofence Configuration
- Lecture Session Control
- Attendance Monitoring
- PDF Report Generation
- Excel Report Generation
- Device Registration

---

## 👨‍🎓 Student Module

- Secure Login
- Attendance History
- Subject-wise Attendance
- Attendance Percentage
- Profile Management
- Registered Device Verification

---

## 📡 IoT Features

- ESP8266 Integration
- NEO-6M GPS Module
- Automatic Attendance
- Live GPS Location
- Device Authentication
- Real-time Attendance Submission

---

## 📍 Geofencing

- Interactive Map
- Adjustable Radius
- Classroom Boundary Detection
- Automatic Inside/Outside Validation
- Haversine Distance Calculation

---

## 🔐 Security

- JWT Authentication
- Password Encryption
- Device ID Verification
- Duplicate Attendance Prevention
- Session-Based Attendance
- Role-Based Authorization

---

# 📁 Project Structure

```text
Geolocation-Attendance-System/
│
├── backend/
│   ├── src/
│   │   ├── config/                      # Database and environment configuration
│   │   │   ├── db.js
│   │   │   └── env.js
│   │   │
│   │   ├── controllers/                # Handles incoming API requests
│   │   │   ├── AttendanceController.js
│   │   │   ├── AuthController.js
│   │   │   ├── DashboardController.js
│   │   │   ├── GeofenceController.js
│   │   │   ├── ReportController.js
│   │   │   ├── SessionController.js
│   │   │   ├── SubjectController.js
│   │   │   └── UserController.js
│   │   │
│   │   ├── middleware/                 # Authentication & validation middleware
│   │   │   ├── auth.js
│   │   │   ├── errorHandler.js
│   │   │   ├── notFound.js
│   │   │   └── validate.js
│   │   │
│   │   ├── models/                     # MongoDB Models
│   │   │   ├── Attendance.js
│   │   │   ├── Geofence.js
│   │   │   ├── LectureSession.js
│   │   │   ├── SessionAttendance.js
│   │   │   ├── Subject.js
│   │   │   └── User.js
│   │   │
│   │   ├── routes/                     # REST API Endpoints
│   │   │   ├── attendanceRoutes.js
│   │   │   ├── authRoutes.js
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── geofenceRoutes.js
│   │   │   ├── iotRoutes.js
│   │   │   ├── reportRoutes.js
│   │   │   ├── sessionRoutes.js
│   │   │   └── userRoutes.js
│   │   │
│   │   ├── scripts/
│   │   │   └── migrateAttendanceIndex.js
│   │   │
│   │   ├── services/                   # Core Business Logic
│   │   │   ├── AttendanceService.js
│   │   │   ├── AttendanceValidationService.js
│   │   │   ├── AuthService.js
│   │   │   ├── DashboardService.js
│   │   │   ├── GeofenceService.js
│   │   │   ├── GeolocationValidationService.js
│   │   │   ├── IoTService.js
│   │   │   ├── LocationService.js
│   │   │   ├── ReportService.js
│   │   │   ├── SeedService.js
│   │   │   ├── SessionService.js
│   │   │   ├── SubjectService.js
│   │   │   └── UserService.js
│   │   │
│   │   ├── utils/                      # Helper utilities
│   │   │   └── utils.js
│   │   │
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── .env
│   ├── package.json
│   ├── package-lock.json
│   └── .gitignore
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── assets/                     # Static assets
│   │   │
│   │   ├── components/                 # Reusable UI Components
│   │   │   ├── AppLayout.jsx
│   │   │   ├── AuthCard.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── ChartCard.jsx
│   │   │   ├── GeofenceEditorMap.jsx
│   │   │   ├── LiveLocationMap.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── ToastProvider.jsx
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.jsx
│   │   │   └── useTheme.jsx
│   │   │
│   │   ├── pages/                      # Application Pages
│   │   │   ├── AdminDashboardPage.jsx
│   │   │   ├── AttendanceHistoryPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── StudentDashboardPage.jsx
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── geolocationService.js
│   │   │
│   │   ├── utils/
│   │   │   └── distance.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── .env
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   └── index.html
│
├── README.md
```

# 🛠 Tech Stack

## Frontend

- React.js
- Tailwind CSS
- React Router
- Axios
- Leaflet Maps

## Backend

- Node.js
- Express.js
- JWT
- Mongoose

## Database

- MongoDB Atlas

## IoT

- ESP8266 NodeMCU
- NEO-6M GPS Module

## Reports

- ExcelJS
- PDFKit

---

# 🏗 System Architecture

```
                 +----------------------+
                 |      Admin Panel     |
                 +----------+-----------+
                            |
                            |
                   Configure Geofence
                   Start Lecture Session
                            |
                            v
                 +----------------------+
                 |    Node.js Server    |
                 |  Attendance Service  |
                 +----------+-----------+
                            |
                 Geofence Validation
                            |
                            v
                 +----------------------+
                 |      MongoDB         |
                 +----------+-----------+
                            ^
                            |
                  GPS Coordinates
                            |
                 +----------+-----------+
                 | ESP8266 + GPS Module |
                 +----------+-----------+
                            |
                            |
                 Registered Student
```

---

# ⚙️ Working Flow

1. Admin logs into the system.
2. Admin creates subjects.
3. Admin configures classroom geofence.
4. Admin starts a lecture session.
5. ESP8266 reads GPS coordinates.
6. GPS data is sent to the backend.
7. Server validates:
   - Active lecture session
   - Registered device
   - Geofence radius
8. Attendance is automatically recorded.
9. Reports can be exported in PDF and Excel formats.

---

# 📂 Database Collections

```
Users
Subjects
Attendance
LectureSessions
Geofence
```

---

# 📊 Reports

The system supports:

- 📄 PDF Attendance Report
- 📊 Excel Attendance Report

Reports include:

- Student Name
- Device ID
- Subject
- Date
- Attendance Status
- Attendance Summary

---

# 📸 Screenshots

> Add screenshots here.

- Login Page
- Admin Dashboard
- Student Dashboard
- Geofence Configuration
- Attendance History
- PDF Report
- Excel Report

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/geolocation-attendance.git
```

---

## Backend

```bash
cd backend

npm install

npm run dev
```

---

## Frontend

```bash
cd frontend

npm install

npm run dev
```

---

## Environment Variables

### Backend (.env)

```env
PORT=5000

MONGO_URI=your_mongodb_connection

JWT_SECRET=your_secret_key

FRONTEND_URL=http://localhost:5173
```

---

# 📡 Hardware Used

| Component | Quantity |
|-----------|----------|
| ESP8266 NodeMCU | 1 |
| NEO-6M GPS Module | 1 |
| Breadboard | 1 |
| Jumper Wires | As Required |
| USB Cable | 1 |

---

# 📈 Future Enhancements

- Mobile Application
- Face Recognition
- RFID Authentication
- BLE Beacon Verification
- Fingerprint Authentication
- QR Backup Attendance
- AI-Based Attendance Analytics
- Push Notifications
- Cloud Deployment
- Multi-Classroom Support

---

# 🎯 Project Outcomes

✔ Automated Attendance

✔ GPS-Based Verification

✔ Reduced Manual Work

✔ Eliminated Duplicate Attendance

✔ Secure Authentication

✔ Real-time Attendance Monitoring

✔ Exportable Reports

✔ IoT Integration

---

# 👨‍💻 Developed By

**Kaushal Patel**

Bachelor of Engineering

Computer Science & Engineering

---

# 📄 License

This project is developed for educational purposes as a Final Year Engineering Project.

---

# ⭐ Support

If you found this project helpful, please consider giving it a ⭐ on GitHub.

---

## Thank You ❤️
