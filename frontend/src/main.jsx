// src/main.jsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'
import './styles/global.css'

// Pages
import LoginPage from './pages/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import { ManageStudents, ManageTeachers } from './pages/admin/ManageUsers'
import ManageSubjects from './pages/admin/ManageSubjects'
import YearPromotion from './pages/admin/YearPromotion'
import AlertsPage from './pages/admin/AlertsPage'
import TeacherDashboard from './pages/teacher/TeacherDashboard'
import SessionScanner from './pages/teacher/SessionScanner'
import PastSessions from './pages/teacher/PastSessions'
import TeacherStudentList from './pages/teacher/TeacherStudentList'
import { StudentDashboard, AttendanceCalendar, SubjectDetail, StudentNotifications, StudentProfile } from './pages/student/StudentPages'
import StudentQrCode from './pages/student/StudentQrCode'

function RequireAuth({ children, role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/login" replace />
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* Admin */}
      <Route path="/admin/dashboard" element={<RequireAuth role="ADMIN"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/students" element={<RequireAuth role="ADMIN"><ManageStudents /></RequireAuth>} />
      <Route path="/admin/teachers" element={<RequireAuth role="ADMIN"><ManageTeachers /></RequireAuth>} />
      <Route path="/admin/promote" element={<RequireAuth role="ADMIN"><YearPromotion /></RequireAuth>} />
      <Route path="/admin/classes" element={<RequireAuth role="ADMIN"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/alerts" element={<RequireAuth role="ADMIN"><AlertsPage /></RequireAuth>} />
      <Route path="/admin/reports" element={<RequireAuth role="ADMIN"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/qr-export" element={<RequireAuth role="ADMIN"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/audit-log" element={<RequireAuth role="ADMIN"><AdminDashboard /></RequireAuth>} />
      <Route path="/admin/subjects" element={<RequireAuth role="ADMIN"><ManageSubjects /></RequireAuth>} />

      {/* Teacher */}
      <Route path="/teacher/dashboard" element={<RequireAuth role="TEACHER"><TeacherDashboard /></RequireAuth>} />
      <Route path="/teacher/session" element={<RequireAuth role="TEACHER"><SessionScanner /></RequireAuth>} />
      <Route path="/teacher/sessions" element={<RequireAuth role="TEACHER"><PastSessions /></RequireAuth>} />
      <Route path="/teacher/students" element={<RequireAuth role="TEACHER"><TeacherStudentList /></RequireAuth>} />
      <Route path="/teacher/alerts" element={<RequireAuth role="TEACHER"><AlertsPage /></RequireAuth>} />
      <Route path="/teacher/reports" element={<RequireAuth role="TEACHER"><TeacherDashboard /></RequireAuth>} />

      {/* Student */}
      <Route path="/student/dashboard" element={<RequireAuth role="STUDENT"><StudentDashboard /></RequireAuth>} />
      <Route path="/student/calendar" element={<RequireAuth role="STUDENT"><AttendanceCalendar /></RequireAuth>} />
      <Route path="/student/subjects" element={<RequireAuth role="STUDENT"><SubjectDetail /></RequireAuth>} />
      <Route path="/student/qr-code" element={<RequireAuth role="STUDENT"><StudentQrCode /></RequireAuth>} />
      <Route path="/student/notifications" element={<RequireAuth role="STUDENT"><StudentNotifications /></RequireAuth>} />
      <Route path="/student/profile" element={<RequireAuth role="STUDENT"><StudentProfile /></RequireAuth>} />

      {/* Root redirect */}
      <Route path="/" element={
        user ? (
          user.role === 'ADMIN' ? <Navigate to="/admin/dashboard" replace /> :
          user.role === 'TEACHER' ? <Navigate to="/teacher/dashboard" replace /> :
          <Navigate to="/student/dashboard" replace />
        ) : <Navigate to="/login" replace />
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
        <Toaster
          position="top-right"
          toastOptions={{
            style: { fontFamily: 'DM Sans', fontWeight: 600, borderRadius: 10, fontSize: 14 },
            success: { style: { border: '1px solid #dcfce7', background: '#f0fdf4' } },
            error: { style: { border: '1px solid #fee2e2', background: '#fff1f2' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
)
