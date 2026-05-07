import { useState } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { MOCK_SUBJECT_ATTENDANCE, MOCK_CALENDAR, MOCK_NOTIFICATIONS } from '../../utils/mockData'
import { useAuth } from '../../context/AuthContext'
import { Bell, BookOpen, Calendar, AlertTriangle, CheckCircle, Clock, TrendingUp } from 'lucide-react'
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts'

// ─── Helpers ─────────────────────────────────────────────────────────────────
function PctRing({ pct }) {
  const color = pct >= 75 ? '#10b981' : pct >= 60 ? '#f59e0b' : '#ef4444'
  const radius = 52, stroke = 8
  const circ = 2 * Math.PI * radius
  const dash = (pct / 100) * circ
  return (
    <svg width={130} height={130} viewBox="0 0 130 130">
      <circle cx={65} cy={65} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={stroke} />
      <circle cx={65} cy={65} r={radius} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={circ / 4}
        strokeLinecap="round" style={{ transition: 'stroke-dasharray 0.8s ease' }} />
      <text x={65} y={61} textAnchor="middle" fontSize={24} fontWeight={800} fontFamily="DM Sans" fill={color}>{pct}%</text>
      <text x={65} y={79} textAnchor="middle" fontSize={11} fill="#94a3b8">Overall</text>
    </svg>
  )
}

// ─── Student Dashboard ────────────────────────────────────────────────────────
export function StudentDashboard() {
  const { user } = useAuth()
  const overall = Math.round(MOCK_SUBJECT_ATTENDANCE.reduce((s, x) => s + x.pct, 0) / MOCK_SUBJECT_ATTENDANCE.length)
  const lowSubjects = MOCK_SUBJECT_ATTENDANCE.filter(s => s.pct < 75)

  return (
    <Layout>
      <PageHeader title={`Hi, ${user?.name?.split(' ')[0] || 'Student'}`} subtitle="Your attendance overview" />
      <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }} className="page-enter">

        {/* Alert banner */}
        {lowSubjects.length > 0 && (
          <div style={{
            background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)',
            border: '1px solid #fecdd3', borderRadius: 14,
            padding: '16px 20px', display: 'flex', gap: 12, alignItems: 'flex-start'
          }}>
            <AlertTriangle size={22} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />
            <div>
              <div style={{ fontFamily: 'DM Sans', fontWeight: 700, color: '#9f1239', marginBottom: 4 }}>
                Attendance Warning — {lowSubjects.length} Subject{lowSubjects.length > 1 ? 's' : ''} Below 75%
              </div>
              <div style={{ fontSize: 13, color: '#be123c' }}>
                {lowSubjects.map(s => s.subject).join(', ')}
              </div>
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20 }}>
          {/* Ring card */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <PctRing pct={overall} />
            <div style={{ marginTop: 12, textAlign: 'center' }}>
              <div style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 16 }}>
                {overall >= 75 ? '✅ On Track' : '⚠️ At Risk'}
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                {user?.department} · Year {user?.year} · {user?.rollNumber}
              </div>
            </div>
          </div>

          {/* Subject breakdown */}
          <div className="card">
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 16 }}>Subject-wise Attendance</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {MOCK_SUBJECT_ATTENDANCE.map(s => {
                const color = s.pct >= 75 ? '#10b981' : s.pct >= 60 ? '#f59e0b' : '#ef4444'
                return (
                  <div key={s.subject}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                      <div>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{s.subject}</span>
                        <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>{s.code}</span>
                      </div>
                      <div style={{ display: 'flex', align: 'center', gap: 8 }}>
                        <span style={{ fontSize: 12, color: '#64748b' }}>{s.present}/{s.held}</span>
                        <span style={{ fontWeight: 700, color, fontSize: 14 }}>{s.pct}%</span>
                        {s.pct < 75 && <AlertTriangle size={14} color="#dc2626" />}
                      </div>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${s.pct}%`, background: color }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Notifications preview */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <Bell size={18} color="#2E75B6" />
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700 }}>Recent Notifications</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {MOCK_NOTIFICATIONS.map(n => (
              <div key={n.id} style={{
                padding: '10px 14px', borderRadius: 10,
                background: n.read ? '#f8fafc' : '#f0f9ff',
                border: n.read ? '1px solid #e2e8f0' : '1px solid #bae6fd',
                display: 'flex', alignItems: 'center', gap: 12
              }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%',
                  background: n.read ? '#e2e8f0' : '#2E75B6', flexShrink: 0
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>
                    {n.type === 'LOW_ATTENDANCE' ? `⚠️ Low Attendance — ${n.subject}` :
                     n.type === 'WAITING_LIST_EXPIRED' ? `⏱ Marked Absent — ${n.subject}` : n.subject}
                  </div>
                  {n.pct && <div style={{ fontSize: 12, color: '#dc2626' }}>Attendance dropped to {n.pct}%</div>}
                </div>
                <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>{n.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}

// ─── Attendance Calendar ──────────────────────────────────────────────────────
export function AttendanceCalendar() {
  const [selectedDay, setSelectedDay] = useState(null)

  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const COLOR = { present: '#10b981', late: '#f59e0b', absent: '#ef4444', null: '#e2e8f0' }
  const BG = { present: '#dcfce7', late: '#fef9c3', absent: '#fff1f2', null: '#f8fafc' }
  const LABEL = { present: 'Present', late: 'Present (Late)', absent: 'Absent', null: 'No Class' }

  const counts = { present: 0, late: 0, absent: 0 }
  MOCK_CALENDAR.forEach(d => { if (d.status) counts[d.status] = (counts[d.status] || 0) + 1 })

  return (
    <Layout>
      <PageHeader title="Attendance Calendar" subtitle="March 2026" />
      <div style={{ padding: 32 }} className="page-enter">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
          <div className="card">
            {/* Legend */}
            <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
              {[['present', '#10b981', '#dcfce7'], ['late', '#f59e0b', '#fef9c3'], ['absent', '#ef4444', '#fff1f2']].map(([k, c, bg]) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ width: 12, height: 12, borderRadius: 3, background: c }} />
                  <span style={{ fontSize: 13, color: '#64748b', textTransform: 'capitalize' }}>{LABEL[k]}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 12, height: 12, borderRadius: 3, background: '#e2e8f0' }} />
                <span style={{ fontSize: 13, color: '#64748b' }}>No Class / Future</span>
              </div>
            </div>
            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, marginBottom: 8 }}>
              {DAY_NAMES.map(d => (
                <div key={d} style={{ textAlign: 'center', fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{d}</div>
              ))}
            </div>
            {/* Days */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
              {/* offset */}
              {Array(new Date(2026, 2, 1).getDay()).fill(null).map((_, i) => <div key={`e${i}`} />)}
              {MOCK_CALENDAR.map((day, i) => {
                const s = day.status
                const isSelected = selectedDay?.date.getDate() === day.date.getDate()
                return (
                  <div key={i}
                    onClick={() => setSelectedDay(s ? day : null)}
                    style={{
                      aspectRatio: '1', borderRadius: 8, cursor: s ? 'pointer' : 'default',
                      background: isSelected ? (COLOR[s || 'null']) : (BG[s || 'null']),
                      border: `2px solid ${isSelected ? COLOR[s || 'null'] : 'transparent'}`,
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      transition: 'all 0.15s'
                    }}>
                    <span style={{ fontSize: 13, fontWeight: isSelected ? 700 : 500, color: isSelected ? 'white' : (s ? COLOR[s] : '#94a3b8') }}>
                      {day.date.getDate()}
                    </span>
                    {s && <div style={{ width: 4, height: 4, borderRadius: '50%', background: isSelected ? 'white' : COLOR[s], marginTop: 2 }} />}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Sidebar stats */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="card">
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 14 }}>March Summary</h3>
              {[
                { label: 'Present', value: counts.present, color: '#10b981', bg: '#dcfce7' },
                { label: 'Present (Late)', value: counts.late || 0, color: '#f59e0b', bg: '#fef9c3' },
                { label: 'Absent', value: counts.absent, color: '#ef4444', bg: '#fee2e2' },
              ].map(s => (
                <div key={s.label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '8px 12px', background: s.bg, borderRadius: 8, marginBottom: 8
                }}>
                  <span style={{ fontSize: 13, color: s.color, fontWeight: 600 }}>{s.label}</span>
                  <span style={{ fontFamily: 'DM Sans', fontWeight: 800, fontSize: 18, color: s.color }}>{s.value}</span>
                </div>
              ))}
            </div>

            {selectedDay && (
              <div className="card">
                <h4 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 8 }}>
                  {selectedDay.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long' })}
                </h4>
                <div style={{
                  padding: '10px 14px', borderRadius: 8,
                  background: BG[selectedDay.status],
                  border: `1px solid ${COLOR[selectedDay.status]}30`
                }}>
                  <div style={{ fontWeight: 700, color: COLOR[selectedDay.status] }}>
                    {LABEL[selectedDay.status]}
                  </div>
                  <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
                    {selectedDay.status === 'late' ? '30-min late window used' : ''}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

// ─── Subject Detail ───────────────────────────────────────────────────────────
export function SubjectDetail() {
  const [selected, setSelected] = useState(null)

  return (
    <Layout>
      <PageHeader title="By Subject" subtitle="Your attendance per subject" />
      <div style={{ padding: 32, display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20 }} className="page-enter">
        {/* Subject list */}
        <div className="card" style={{ padding: 16, height: 'fit-content' }}>
          <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 12, padding: '0 4px' }}>Subjects</h3>
          {MOCK_SUBJECT_ATTENDANCE.map(s => {
            const color = s.pct >= 75 ? '#10b981' : s.pct >= 60 ? '#f59e0b' : '#ef4444'
            const isActive = selected?.subject === s.subject
            return (
              <div key={s.subject} onClick={() => setSelected(s)} style={{
                padding: '12px 14px', borderRadius: 10, cursor: 'pointer', marginBottom: 4,
                background: isActive ? '#dbeafe' : 'transparent',
                border: `1px solid ${isActive ? '#93c5fd' : 'transparent'}`,
                transition: 'all 0.15s'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.subject}</div>
                  <span style={{ fontWeight: 700, color, fontSize: 14 }}>{s.pct}%</span>
                </div>
                <div style={{ marginTop: 6 }}>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${s.pct}%`, background: color }} />
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Detail panel */}
        {selected ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 22 }}>{selected.subject}</h2>
                  <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{selected.code}</div>
                </div>
                <div style={{
                  fontSize: 36, fontFamily: 'DM Sans', fontWeight: 800,
                  color: selected.pct >= 75 ? '#10b981' : selected.pct >= 60 ? '#f59e0b' : '#ef4444'
                }}>{selected.pct}%</div>
              </div>
              <div style={{ display: 'flex', gap: 20, marginTop: 20 }}>
                {[
                  { label: 'Classes Held', value: selected.held, icon: BookOpen },
                  { label: 'Attended', value: selected.present, icon: CheckCircle },
                  { label: 'Absent', value: selected.held - selected.present, icon: AlertTriangle },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} style={{ flex: 1, textAlign: 'center', padding: 16, background: '#f8fafc', borderRadius: 12 }}>
                    <div style={{ fontFamily: 'DM Sans', fontWeight: 800, fontSize: 28 }}>{value}</div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>{label}</div>
                  </div>
                ))}
              </div>
              {selected.pct < 75 && (
                <div style={{ marginTop: 16, background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: 10, padding: 14 }}>
                  <div style={{ fontWeight: 600, color: '#c2410c', fontSize: 14 }}>
                    ⚠️ You need {Math.ceil((0.75 * selected.held - selected.present) / 0.25)} more classes to reach 75%
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', border: '2px dashed #e2e8f0' }}>
            <div style={{ textAlign: 'center' }}>
              <BookOpen size={48} color="#cbd5e1" style={{ margin: '0 auto 12px' }} />
              <p style={{ color: '#94a3b8' }}>Select a subject to see details</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}

// ─── Student Notifications ───────────────────────────────────────────────────
export function StudentNotifications() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })))
  }

  return (
    <Layout>
      <PageHeader title="Notifications" subtitle="Stay updated with your attendance alerts" />
      <div style={{ padding: 32 }} className="page-enter">
        <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 18 }}>All Notifications</h3>
            <button onClick={markAllAsRead} style={{ fontSize: 13, color: '#2E75B6', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>
              Mark all as read
            </button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {notifications.map(n => (
              <div key={n.id} onClick={() => markAsRead(n.id)} style={{
                padding: '16px', borderRadius: 12, cursor: 'pointer',
                background: n.read ? '#f8fafc' : '#eff6ff',
                border: n.read ? '1px solid #e2e8f0' : '1px solid #bfdbfe',
                display: 'flex', alignItems: 'flex-start', gap: 14,
                transition: 'all 0.2s'
              }}>
                <div style={{
                  width: 10, height: 10, borderRadius: '50%', marginTop: 6,
                  background: n.read ? '#cbd5e1' : '#3b82f6', flexShrink: 0
                }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: 15, color: '#1e293b' }}>
                    {n.type === 'LOW_ATTENDANCE' ? `⚠️ Low Attendance — ${n.subject}` :
                     n.type === 'WAITING_LIST_EXPIRED' ? `⏱ Marked Absent — ${n.subject}` : n.subject}
                  </div>
                  {n.pct && <div style={{ fontSize: 14, color: '#ef4444', marginTop: 4 }}>
                    Your attendance has dropped to {n.pct}%. Please attend the next classes.
                  </div>}
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 8 }}>{n.time}</div>
                </div>
              </div>
            ))}
            {notifications.length === 0 && (
              <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>
                <Bell size={40} style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <p>No notifications yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

// ─── Student Profile ──────────────────────────────────────────────────────────
export function StudentProfile() {
  const { user } = useAuth()

  return (
    <Layout>
      <PageHeader title="Profile Settings" subtitle="Manage your account information" />
      <div style={{ padding: 32 }} className="page-enter">
        <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginBottom: 32 }}>
            <div style={{ 
              width: 80, height: 80, borderRadius: '50%', background: '#2E75B6', 
              color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 32, fontFamily: 'DM Sans', fontWeight: 700
            }}>
              {user?.name?.charAt(0) || 'S'}
            </div>
            <div>
              <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 24 }}>{user?.name || 'Student Name'}</h2>
              <div style={{ color: '#64748b', fontSize: 15, marginTop: 4 }}>{user?.email || 'student@college.edu'}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 8, textTransform: 'uppercase' }}>Roll Number</label>
              <div style={{ padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontWeight: 500 }}>
                {user?.rollNumber || 'N/A'}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 8, textTransform: 'uppercase' }}>Department</label>
              <div style={{ padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontWeight: 500 }}>
                {user?.department || 'N/A'}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 8, textTransform: 'uppercase' }}>Year</label>
              <div style={{ padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontWeight: 500 }}>
                {user?.year ? `Year ${user.year}` : 'N/A'}
              </div>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 8, textTransform: 'uppercase' }}>Role</label>
              <div style={{ padding: '12px 16px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, color: '#1e293b', fontWeight: 500 }}>
                {user?.role || 'STUDENT'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}
