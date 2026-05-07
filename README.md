# Student Attendance Management System v2.0

A full-stack QR-based attendance platform built with **Java 17 + Spring Boot 3** (backend) and **React + Vite** (frontend), backed by **PostgreSQL 15**.

---

## Project Structure

```
attendance-system/
├── backend/                          # Spring Boot REST API
│   ├── pom.xml
│   └── src/main/java/com/attendance/
│       ├── AttendanceApplication.java
│       ├── model/
│       │   ├── User.java             # ADMIN / TEACHER / STUDENT
│       │   ├── Subject.java
│       │   ├── Session.java          # +lateWindowExpiresAt
│       │   ├── Attendance.java       # +PRESENT_LATE, editedBy, originalStatus
│       │   └── SupportingModels.java # WaitingList, Notification, GraduateArchive
│       ├── repository/
│       │   └── Repositories.java     # All Spring Data JPA repos
│       ├── service/
│       │   ├── AttendanceService.java # Core scan/waitlist/end-session logic
│       │   └── Services.java          # YearPromotion, Notification, QR
│       ├── controller/
│       │   ├── AuthController.java    # POST /auth/login
│       │   └── Controllers.java       # Session, Admin, Student controllers
│       ├── security/
│       │   ├── JwtUtil.java
│       │   └── JwtAuthFilter.java
│       └── config/
│           └── SecurityConfig.java    # Spring Security + CORS
└── frontend/                          # React + Vite SPA
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx                   # Router + app entry
        ├── context/AuthContext.jsx    # Auth state + axios instance
        ├── utils/mockData.js          # Dev mock data
        ├── styles/global.css
        ├── components/Layout.jsx      # Sidebar + PageHeader
        └── pages/
            ├── Login.jsx
            ├── admin/
            │   ├── AdminDashboard.jsx
            │   ├── ManageUsers.jsx    # Students + Teachers
            │   └── YearPromotion.jsx  # 3-step promotion wizard
            ├── teacher/
            │   ├── TeacherDashboard.jsx
            │   ├── SessionScanner.jsx  # QR scan + waiting list
            │   └── PastSessions.jsx    # Edit attendance post-session
            └── student/
                └── StudentPages.jsx   # Dashboard, Calendar, SubjectDetail
```

---

## Key Features Implemented

### 1. 30-Minute Late Arrival Waiting List
- `Session.lateWindowExpiresAt = startedAt + 30 min`
- Students scanned late → added to `WaitingList` table with `PENDING` outcome
- Teacher confirms → `PRESENT_LATE`; window expires → `ABSENT`
- Spring `@Scheduled` task auto-expires pending entries every 60 seconds
- Push notifications via FCM at each state change

### 2. Teacher Attendance Edit (Post-Session)
- `PUT /sessions/attendance/{id}/edit` — requires reason
- Saves `editedBy`, `editedAt`, `originalStatus` for audit trail
- Triggers 75% alert recalculation after every edit

### 3. Automatic Year-End Promotion
- `POST /admin/promote-year` — batch: 1→2, 2→3, 3→4
- 4th year students: attendance snapshot → `graduate_archive` (JSONB) → hard delete
- Admin reviews and can exclude detained students before confirming

### 4. Java + Spring Boot Stack
- Spring Boot 3 / Java 17
- Spring Security + JWT (stateless)
- Spring Data JPA + Hibernate (PostgreSQL)
- ZXing for QR generation
- iText 7 for PDF reports
- Spring `@Scheduled` for background jobs
- Firebase Admin SDK for FCM push

---

## Setup

### Backend

1. Install Java 17 and Maven
2. Create PostgreSQL database:
   ```sql
   CREATE DATABASE attendance_db;
   ```
3. Update `src/main/resources/application.properties`:
   ```
   spring.datasource.password=YOUR_PASSWORD
   jwt.secret=YOUR_256_BIT_SECRET
   ```
4. Run:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
   Server starts on `http://localhost:8080/api/v1`

### Frontend

1. Install Node 18+
2. Install dependencies:
   ```bash
   cd frontend
   npm install
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```
   App available at `http://localhost:3000`

---

## API Endpoints

| Method | Endpoint | Role | Description |
|--------|----------|------|-------------|
| POST | `/auth/login` | Public | Login, receive JWT |
| POST | `/sessions/start` | Teacher | Start session |
| POST | `/sessions/{id}/scan` | Teacher | Scan QR |
| GET | `/sessions/{id}/waiting-list` | Teacher | View waiting list |
| POST | `/sessions/{id}/confirm-late/{studentId}` | Teacher | Confirm Present-Late |
| POST | `/sessions/{id}/end` | Teacher | End session |
| PUT | `/sessions/attendance/{id}/edit` | Teacher | Edit attendance |
| GET | `/students/{id}/attendance` | All | Get attendance |
| POST | `/admin/promote-year` | Admin | Year promotion batch |
| DELETE | `/admin/graduate/{year}` | Admin | Archive + remove graduates |
| GET | `/admin/audit-log` | Admin | System audit log |

---

## Demo Login (Frontend)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@college.edu | admin123 |
| Teacher | teacher@college.edu | teacher123 |
| Student | student@college.edu | student123 |

---

## Database Schema (PostgreSQL)

Core tables:
- `users` — all roles, UUID PK
- `subjects` — linked to teacher, department, year
- `sessions` — +`late_window_expires_at`
- `attendance` — +`status (PRESENT_LATE)`, `edited_by`, `original_status`, `arrival_type`
- `waiting_list` — NEW: pending/resolved late arrivals
- `notifications` — FCM alert log per student
- `graduate_archive` — write-once JSONB snapshot of deleted 4th year students

All tables use UUID primary keys, created via Spring JPA `ddl-auto=update`.
# College-Attenance-System
