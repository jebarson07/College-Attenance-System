import { Layout, PageHeader } from '../../components/Layout'
import { MOCK_CLASS_STATS, MOCK_TEACHERS, MOCK_STUDENTS } from '../../utils/mockData'
import { Users, GraduationCap, AlertTriangle, BookOpen, TrendingUp, TrendingDown, ChevronRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { api } from '../../context/AuthContext'
import toast from 'react-hot-toast'

function StatCard({ icon: Icon, label, value, sub, color, trend }) {
  return (
    <div className="stat-card">
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0
      }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: 26, fontFamily: 'DM Sans', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>{label}</div>
        {sub && <div style={{ fontSize: 11, color: trend === 'up' ? '#15803d' : '#dc2626', marginTop: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          {trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {sub}
        </div>}
      </div>
    </div>
  )
}

function AttendancePct({ pct }) {
  const color = pct >= 75 ? '#15803d' : pct >= 60 ? '#d97706' : '#dc2626'
  const bg = pct >= 75 ? '#dcfce7' : pct >= 60 ? '#fef9c3' : '#fee2e2'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{
        background: bg, color, borderRadius: 6,
        padding: '3px 8px', fontWeight: 700, fontSize: 13
      }}>{pct}%</div>
      <div className="progress-bar" style={{ flex: 1, maxWidth: 80 }}>
        <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [students, setStudents] = useState([])
  const [teachers, setTeachers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [sRes, tRes] = await Promise.all([
        api.get('/students'),
        api.get('/teachers')
      ])
      setStudents(sRes.data)
      setTeachers(tRes.data)
    } catch (err) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const totalStudents = students.length
  const totalTeachers = teachers.length
  const totalAlerts = students.filter(s => s.attendanceOverall < 75).length

  const chartData = MOCK_CLASS_STATS.map(c => ({
    name: c.class.replace(' Year', 'Y').replace('CSE ', 'C').replace('IT ', 'I'),
    attendance: c.avgAttendance,
    alerts: c.alerts
  }))

  if (loading) return <Layout><div style={{ padding: 32, textAlign: 'center', fontFamily: 'DM Sans' }}>Loading system overview...</div></Layout>

  return (
    <Layout>
      <PageHeader
        title="Admin Dashboard"
        subtitle="System-wide overview — All departments"
        actions={
          <button className="btn-primary" onClick={() => navigate('/admin/promote')}>
            <GraduationCap size={16} /> Year-End Promotion
          </button>
        }
      />
      <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }} className="page-enter">

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <StatCard icon={GraduationCap} label="Total Students" value={totalStudents} color="#2E75B6" sub="Across 8 classes" />
          <StatCard icon={Users} label="Teachers" value={totalTeachers} color="#10b981" sub="4 departments" />
          <StatCard icon={BookOpen} label="Active Classes" value={8} color="#8b5cf6" sub="CSE & IT" />
          <StatCard icon={AlertTriangle} label="Low Attendance" value={totalAlerts} color="#ef4444" sub="Below 75%" trend="down" />
        </div>

        {/* Chart + Class table */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Bar chart */}
          <div className="card">
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 20, color: '#0f172a' }}>
              Attendance by Class
            </h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} barSize={20}>
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: 'rgba(0,0,0,0.04)' }}
                />
                <Bar dataKey="attendance" radius={[6, 6, 0, 0]} name="Avg Attendance %">
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.attendance >= 75 ? '#2E75B6' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', gap: 16, marginTop: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: '#2E75B6' }} /> Above 75%
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#64748b' }}>
                <div style={{ width: 10, height: 10, borderRadius: 2, background: '#ef4444' }} /> Below 75%
              </div>
            </div>
          </div>

          {/* Alerts summary */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, color: '#0f172a' }}>Low Attendance Alerts</h3>
              <button className="btn-secondary" onClick={() => navigate('/admin/alerts')} style={{ padding: '6px 12px', fontSize: 12 }}>
                View All <ChevronRight size={14} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {MOCK_CLASS_STATS.filter(c => c.alerts > 0).map(c => (
                <div key={c.class} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 14px', background: '#f8fafc', borderRadius: 10,
                  border: c.alerts > 7 ? '1px solid #fee2e2' : '1px solid transparent'
                }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{c.class}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{c.students} students</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <AttendancePct pct={c.avgAttendance} />
                    <span className="badge badge-red">{c.alerts} alerts</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All classes table */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16, alignItems: 'center' }}>
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, color: '#0f172a' }}>All Classes Overview</h3>
            <button className="btn-secondary" onClick={() => navigate('/admin/classes')} style={{ padding: '6px 12px', fontSize: 12 }}>
              Full View <ChevronRight size={14} />
            </button>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Students</th>
                  <th>Avg. Attendance</th>
                  <th>Alerts (Below 75%)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_CLASS_STATS.map(c => (
                  <tr key={c.class}>
                    <td><span style={{ fontWeight: 600 }}>{c.class}</span></td>
                    <td>{c.students}</td>
                    <td><AttendancePct pct={c.avgAttendance} /></td>
                    <td>
                      {c.alerts > 0
                        ? <span className={`badge ${c.alerts > 7 ? 'badge-red' : 'badge-yellow'}`}>
                            <AlertTriangle size={11} /> {c.alerts}
                          </span>
                        : <span className="badge badge-green">✓ None</span>
                      }
                    </td>
                    <td>
                      <button className="btn-secondary" style={{ padding: '5px 12px', fontSize: 12 }}
                        onClick={() => navigate('/admin/classes')}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
}
