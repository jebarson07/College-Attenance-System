import { Layout, PageHeader } from '../../components/Layout'
import { MOCK_SUBJECTS } from '../../utils/mockData'
import { QrCode, Users, AlertTriangle, Clock, ChevronRight, CheckCircle, XCircle, Edit2, FileDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth, api } from '../../context/AuthContext'
import toast from 'react-hot-toast'

import { useState, useEffect } from 'react'

function AttendancePct({ pct }) {
  const color = pct >= 75 ? '#15803d' : pct >= 60 ? '#d97706' : '#dc2626'
  const bg = pct >= 75 ? '#dcfce7' : pct >= 60 ? '#fef9c3' : '#fee2e2'
  return <span style={{ background: bg, color, padding: '2px 10px', borderRadius: 6, fontWeight: 700, fontSize: 13 }}>{Math.round(pct)}%</span>
}

export default function TeacherDashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [students, setStudents] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [res, sessionRes] = await Promise.all([
        api.get('/students'),
        api.get(`/sessions/teacher/${user.id}`)
      ])
      setStudents(res.data)
      setSessions(sessionRes.data)
    } catch (err) {
      toast.error('Failed to fetch dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const alerts = students.filter(s => s.attendanceOverall < 75)

  const downloadReport = async () => {
    const loadId = toast.loading('Generating Excel report...')
    try {
      const response = await api.get(`/reports/teacher/${user.id}`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `attendance_report_${new Date().toLocaleDateString()}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Report downloaded successfully', { id: loadId })
    } catch (err) {
      toast.error('Failed to generate report', { id: loadId })
    }
  }

  if (loading) return <Layout><div style={{ padding: 32, textAlign: 'center', fontFamily: 'DM Sans' }}>Loading dashboard data...</div></Layout>

  return (
    <Layout>
      <PageHeader
        title={`Good morning, ${user?.name?.split(' ')[0] || 'Teacher'}`}
        subtitle="CSE 2nd Year · Today, 22 March 2026"
        actions={
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn-secondary" onClick={downloadReport}>
              <FileDown size={16} /> Export Excel
            </button>
            <button className="btn-primary" onClick={() => navigate('/teacher/session')}>
              <QrCode size={16} /> Start Session
            </button>
          </div>
        }
      />
      <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }} className="page-enter">

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { icon: Users, label: 'Students', value: students.length, color: '#2E75B6' },
            { icon: CheckCircle, label: 'Sessions Today', value: 0, color: '#10b981' },
            { icon: AlertTriangle, label: 'Below 75%', value: alerts.length, color: '#ef4444' },
            { icon: Clock, label: 'Next Class', value: 'N/A', color: '#8b5cf6' },
          ].map(({ icon: Icon, label, value, color }) => (
            <div key={label} className="stat-card">
              <div style={{ width: 44, height: 44, borderRadius: 10, background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontFamily: 'DM Sans', fontWeight: 800, lineHeight: 1 }}>{value}</div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Student list */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700 }}>My Students</h3>
              <button className="btn-secondary" onClick={() => navigate('/teacher/students')} style={{ padding: '5px 12px', fontSize: 12 }}>
                View All <ChevronRight size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {students.sort((a, b) => a.name.localeCompare(b.name)).slice(0, 10).map(s => (
                <div key={s.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '8px 10px', borderRadius: 8,
                  background: s.attendanceOverall < 75 ? '#fff1f2' : '#f8fafc'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 6,
                      background: 'linear-gradient(135deg, #2E75B6, #1F4E79)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white', fontWeight: 700, fontSize: 11
                    }}>{s.name[0]}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{s.rollNumber}</div>
                    </div>
                  </div>
                  <AttendancePct pct={s.attendanceOverall} />
                </div>
              ))}
            </div>
          </div>

          {/* Past sessions */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700 }}>Recent Sessions</h3>
              <button className="btn-secondary" onClick={() => navigate('/teacher/sessions')} style={{ padding: '5px 12px', fontSize: 12 }}>
                View All <ChevronRight size={13} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {sessions.map(s => (
                <div key={s.id} style={{ padding: '12px 14px', background: '#f8fafc', borderRadius: 10, border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{s.subject}</div>
                      <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{s.date} · {s.startedAt.substring(11, 16)}</div>
                    </div>
                    <button style={{
                      background: '#f1f5f9', border: 'none', borderRadius: 6,
                      padding: '4px 8px', cursor: 'pointer', color: '#2E75B6'
                    }} title="Edit attendance" onClick={() => navigate('/teacher/sessions')}>
                      <Edit2 size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#15803d' }}>
                      <CheckCircle size={13} /> {s.present} Present
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#dc2626' }}>
                      <XCircle size={13} /> {s.absent} Absent
                    </span>
                  </div>
                </div>
              ))}
              {sessions.length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8', fontSize: 14 }}>
                  No recent sessions found.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Alerts */}
        {alerts.length > 0 && (
          <div className="card" style={{ border: '1px solid #fecdd3' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <AlertTriangle size={20} color="#dc2626" />
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, color: '#dc2626' }}>
                {alerts.length} Students Below 75% Attendance
              </h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 10 }}>
              {alerts.map(s => (
                <div key={s.id} style={{ padding: '10px 14px', background: '#fff1f2', borderRadius: 10, border: '1px solid #fecdd3' }}>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{s.rollNumber}</div>
                  <div style={{ marginTop: 6, fontWeight: 700, color: '#dc2626', fontSize: 15 }}>{Math.round(s.attendanceOverall)}%</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  )
}
