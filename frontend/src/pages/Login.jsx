import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { GraduationCap, Eye, EyeOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'

const DEMO_ACCOUNTS = [
  { label: 'Admin', email: 'admin@college.edu', password: 'admin123', color: '#1F4E79' },
  { label: 'Teacher', email: 'teacher@college.edu', password: 'teacher123', color: '#2E75B6' },
  { label: 'Student', email: 'student@college.edu', password: 'student123', color: '#10b981' },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async e => {
    e.preventDefault()
    setLoading(true)
    try {
      const user = await login(email, password)

      const roleMap = { ADMIN: '/admin/dashboard', TEACHER: '/teacher/dashboard', STUDENT: '/student/dashboard' }
      window.location.href = roleMap[user.role] || '/login'
    } catch (err) {
      toast.error('Invalid credentials. Try a demo account below.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = acc => { setEmail(acc.email); setPassword(acc.password) }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f2744 0%, #1F4E79 50%, #2E75B6 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24, position: 'relative', overflow: 'hidden'
    }}>
      {/* Background decoration */}
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{
          position: 'absolute',
          width: 300 + i * 100, height: 300 + i * 100,
          border: '1px solid rgba(255,255,255,0.05)',
          borderRadius: '50%',
          top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none'
        }} />
      ))}

      <div style={{ position: 'relative', width: '100%', maxWidth: 440 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 18,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px', boxShadow: '0 8px 32px rgba(16,185,129,0.4)'
          }}>
            <GraduationCap size={32} color="white" />
          </div>
          <h1 style={{ fontFamily: 'DM Sans', fontSize: 32, fontWeight: 800, color: 'white', lineHeight: 1 }}>PSN</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: 6, fontSize: 15 }}>Student Attendance Management System</p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.97)',
          borderRadius: 24,
          padding: 36,
          boxShadow: '0 32px 64px rgba(0,0,0,0.3)',
        }}>
          <h2 style={{ fontFamily: 'DM Sans', fontSize: 22, fontWeight: 700, color: '#0f172a', marginBottom: 24 }}>Sign in to your account</h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Email Address
              </label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                className="input" placeholder="you@college.edu" required autoFocus
              />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  className="input" placeholder="••••••••" required
                  style={{ paddingRight: 40 }}
                />
                <button type="button" onClick={() => setShowPw(!showPw)} style={{
                  position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8'
                }}>
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading}
              style={{ marginTop: 8, justifyContent: 'center', padding: '13px 20px', fontSize: 15 }}>
              {loading ? <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Signing in…</> : 'Sign In'}
            </button>
          </form>

          {/* Demo accounts */}
          <div style={{ marginTop: 28, paddingTop: 24, borderTop: '1px solid #e2e8f0' }}>
            <p style={{ fontSize: 12, color: '#94a3b8', textAlign: 'center', marginBottom: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Demo Accounts
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              {DEMO_ACCOUNTS.map(acc => (
                <button key={acc.label} onClick={() => fillDemo(acc)} style={{
                  flex: 1, padding: '8px 4px', border: `2px solid ${acc.color}20`,
                  borderRadius: 10, background: `${acc.color}08`, cursor: 'pointer',
                  fontFamily: 'DM Sans', fontWeight: 600, fontSize: 13,
                  color: acc.color, transition: 'all 0.15s'
                }}
                  onMouseEnter={e => { e.target.style.background = `${acc.color}18` }}
                  onMouseLeave={e => { e.target.style.background = `${acc.color}08` }}
                >
                  {acc.label}
                </button>
              ))}
            </div>
            <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 8 }}>
              Click a role to prefill — password is role + "123"
            </p>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
