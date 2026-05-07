import React, { useState, useEffect } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { api, useAuth } from '../../context/AuthContext'
import { Search, Mail, Phone, Hash, ChevronLeft, AlertTriangle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

function AttendancePct({ pct }) {
  const color = pct >= 75 ? '#15803d' : pct >= 60 ? '#d97706' : '#dc2626'
  const bg = pct >= 75 ? '#dcfce7' : pct >= 60 ? '#fef9c3' : '#fee2e2'
  return <span style={{ background: bg, color, padding: '4px 12px', borderRadius: 8, fontWeight: 700, fontSize: 14 }}>{Math.round(pct)}%</span>
}

export default function AlertsPage() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterDept, setFilterDept] = useState('ALL')
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    fetchAlerts()
  }, [])

  const fetchAlerts = async () => {
    try {
      // In a real app, there might be a specific endpoint. 
      // Here, we fetch all students and filter locally for attendance < 75%
      const res = await api.get('/students')
      const lowAttendanceStudents = res.data.filter(s => s.attendanceOverall < 75)
      setStudents(lowAttendanceStudents)
    } catch (err) {
      toast.error('Failed to load alerts')
    } finally {
      setLoading(false)
    }
  }

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.rollNumber.toLowerCase().includes(search.toLowerCase())
    const matchesDept = filterDept === 'ALL' || s.department === filterDept
    return matchesSearch && matchesDept
  })

  return (
    <Layout>
      <PageHeader 
        title="Low Attendance Alerts" 
        subtitle={`${students.length} students requiring immediate attention`}
        actions={
          <button className="btn-secondary" onClick={() => navigate(user?.role === 'ADMIN' ? '/admin/dashboard' : '/teacher/dashboard')}>
            <ChevronLeft size={16} /> Back to Dashboard
          </button>
        }
      />

      <div style={{ padding: 32 }} className="page-enter">
        <div className="card" style={{ marginBottom: 24, background: '#fff1f2', border: '1px solid #fecdd3' }}>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 48, height: 48, borderRadius: 12, background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ef4444' }}>
              <AlertTriangle size={24} />
            </div>
            <div>
              <h3 style={{ margin: 0, color: '#9f1239', fontWeight: 700, fontSize: 18 }}>Action Required</h3>
              <p style={{ margin: 0, color: '#be123c', fontSize: 14 }}>These students have dropped below the 75% attendance threshold and are at risk.</p>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Search by name or roll number..." 
                className="input"
                style={{ paddingLeft: 40 }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select 
              className="input" 
              style={{ width: 200 }}
              value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
            >
              <option value="ALL">All Departments</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="EEE">EEE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>Loading alerts...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
            {filteredStudents.map(student => (
              <div key={student.id} className="card student-card" style={{ border: '1px solid #fecdd3' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ 
                      width: 48, height: 48, borderRadius: 12, 
                      background: '#fee2e2',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: '#ef4444', fontWeight: 800, fontSize: 18
                    }}>{student.name[0]}</div>
                    <div>
                      <h4 style={{ margin: 0, fontWeight: 700 }}>{student.name}</h4>
                      <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>{student.department} · Year {student.year}</p>
                    </div>
                  </div>
                  <AttendancePct pct={student.attendanceOverall} />
                </div>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#475569' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Hash size={14} color="#94a3b8" /> {student.rollNumber}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Mail size={14} color="#94a3b8" /> {student.email}
                  </div>
                </div>
                
                <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px dashed #e2e8f0', display: 'flex', gap: 8 }}>
                   <button 
                     className="btn-primary" 
                     style={{ flex: 1, padding: '8px', fontSize: 13, background: '#ef4444' }}
                     onClick={() => toast.success(`Warning sent to ${student.name}`)}
                   >
                     <Mail size={14} /> Send Warning
                   </button>
                </div>
              </div>
            ))}
            {filteredStudents.length === 0 && (
              <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 48, color: '#94a3b8', background: '#f8fafc', borderRadius: 16 }}>
                No active alerts matching your criteria. Everyone is above 75%!
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  )
}
