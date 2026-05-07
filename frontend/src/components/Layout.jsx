import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, BookOpen, Bell, FileText,
  LogOut, QrCode, ChevronRight, GraduationCap,
  ClipboardList, BarChart3, Settings, Shield, Clock
} from 'lucide-react'

function Logo() {
  return (
    <div style={{ padding: '24px 20px 16px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10,
          background: 'linear-gradient(135deg, #10b981, #059669)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <GraduationCap size={20} color="white" />
        </div>
        <div>
          <div style={{ fontFamily: 'DM Sans', fontWeight: 800, fontSize: 18, color: 'white', lineHeight: 1 }}>PSN</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>Attendance System</div>
        </div>
      </div>
    </div>
  )
}

function NavSection({ title, children }) {
  return (
    <div style={{ marginBottom: 8 }}>
      {title && (
        <div style={{
          fontSize: 10, fontWeight: 700, letterSpacing: '0.1em',
          color: 'rgba(255,255,255,0.35)', padding: '12px 28px 6px',
          textTransform: 'uppercase'
        }}>{title}</div>
      )}
      {children}
    </div>
  )
}

function SidebarItem({ to, icon: Icon, label, badge }) {
  return (
    <NavLink to={to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
      style={{ position: 'relative' }}>
      <Icon size={18} />
      <span style={{ flex: 1 }}>{label}</span>
      {badge && (
        <span style={{
          background: '#ef4444', color: 'white', borderRadius: 99,
          padding: '1px 7px', fontSize: 11, fontWeight: 700
        }}>{badge}</span>
      )}
    </NavLink>
  )
}

function AdminSidebar() {
  return (
    <>
      <NavSection title="Overview">
        <SidebarItem to="/admin/dashboard" icon={LayoutDashboard} label="Dashboard" />
        <SidebarItem to="/admin/classes" icon={BookOpen} label="All Classes" />
        <SidebarItem to="/admin/alerts" icon={Bell} label="Low Attendance" />
      </NavSection>
      <NavSection title="Management">
        <SidebarItem to="/admin/teachers" icon={Users} label="Manage Teachers" />
        <SidebarItem to="/admin/students" icon={GraduationCap} label="Manage Students" />
        <SidebarItem to="/admin/subjects" icon={ClipboardList} label="Subjects" />
      </NavSection>
      <NavSection title="Reports">
        <SidebarItem to="/admin/reports" icon={FileText} label="Download Reports" />
        <SidebarItem to="/admin/qr-export" icon={QrCode} label="QR Export" />
        <SidebarItem to="/admin/audit-log" icon={Shield} label="Audit Log" />
      </NavSection>
      <NavSection title="Year End">
        <SidebarItem to="/admin/promote" icon={BarChart3} label="Year Promotion" />
      </NavSection>
    </>
  )
}

function TeacherSidebar() {
  return (
    <>
      <NavSection title="Overview">
        <SidebarItem to="/teacher/dashboard" icon={LayoutDashboard} label="Dashboard" />
        <SidebarItem to="/teacher/students" icon={Users} label="My Students" />
        <SidebarItem to="/teacher/alerts" icon={Bell} label="Alerts" />
      </NavSection>
      <NavSection title="Attendance">
        <SidebarItem to="/teacher/session" icon={QrCode} label="Start Session" />
        <SidebarItem to="/teacher/sessions" icon={Clock} label="Past Sessions" />
        <SidebarItem to="/teacher/reports" icon={FileText} label="Reports" />
      </NavSection>
    </>
  )
}

function StudentSidebar() {
  return (
    <>
      <NavSection title="My Attendance">
        <SidebarItem to="/student/dashboard" icon={LayoutDashboard} label="Dashboard" />
        <SidebarItem to="/student/qr-code" icon={QrCode} label="My QR Code" />
        <SidebarItem to="/student/calendar" icon={BookOpen} label="Calendar" />
        <SidebarItem to="/student/subjects" icon={ClipboardList} label="By Subject" />
      </NavSection>
      <NavSection title="Account">
        <SidebarItem to="/student/notifications" icon={Bell} label="Notifications" />
        <SidebarItem to="/student/profile" icon={Settings} label="Profile" />
      </NavSection>
    </>
  )
}

export function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="sidebar">
      <Logo />
      <div style={{
        margin: '8px 16px 20px',
        background: 'rgba(255,255,255,0.08)',
        borderRadius: 10, padding: '10px 14px',
        display: 'flex', alignItems: 'center', gap: 10
      }}>
        <div style={{
          width: 34, height: 34, borderRadius: 8,
          background: 'linear-gradient(135deg, #2E75B6, #10b981)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: 'DM Sans', fontWeight: 700, color: 'white', fontSize: 14
        }}>
          {user?.name?.[0] || 'U'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: 'white', fontWeight: 600, fontSize: 13,
            fontFamily: 'DM Sans', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user?.name || 'User'}
          </div>
          <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11 }}>
            {user?.role || 'STUDENT'} · {user?.department || ''}
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
        {user?.role === 'ADMIN' && <AdminSidebar />}
        {user?.role === 'TEACHER' && <TeacherSidebar />}
        {user?.role === 'STUDENT' && <StudentSidebar />}
      </div>

      <div style={{ padding: '12px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button onClick={handleLogout} className="nav-item" style={{ width: '100%', border: 'none', background: 'none' }}>
          <LogOut size={18} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{
      background: 'white',
      borderBottom: '1px solid #e2e8f0',
      padding: '20px 32px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 16
    }}>
      <div>
        <h1 style={{ fontFamily: 'DM Sans', fontSize: 22, fontWeight: 700, color: '#0f172a' }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 8 }}>{actions}</div>}
    </div>
  )
}

export function Layout({ children }) {
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar />
      <div className="main-content" style={{ flex: 1 }}>
        {children}
      </div>
    </div>
  )
}
