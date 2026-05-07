import { useState, useEffect } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { Plus, Search, Edit2, Trash2, X, UserPlus, QrCode, FileDown, Eye, EyeOff } from 'lucide-react'
import { api, useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

function AttendanceBadge({ pct }) {
  const cls = pct >= 75 ? 'badge-green' : pct >= 60 ? 'badge-yellow' : 'badge-red'
  return <span className={`badge ${cls}`}>{Math.round(pct)}%</span>
}

function AddStudentModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', rollNumber: '', department: 'CSE', year: '2' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const [showPassword, setShowPassword] = useState(false)
  const handleSubmit = async e => {
    e.preventDefault()
    try {
      const newStudent = {
        name: form.name,
        email: form.email,
        password: form.password,
        rollNumber: form.rollNumber,
        department: form.department,
        year: parseInt(form.year)
      }
      onAdd(newStudent)
      toast.success(`Student ${form.name} added successfully`)
      onClose()
    } catch (err) {
      toast.error('Failed to add student')
    }
  }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 20 }}>Add New Student</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Full Name</label>
            <input type="text" className="input" placeholder="Arjun Mehta" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Email</label>
              <input type="email" className="input" placeholder="arjun@college.edu" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Roll Number</label>
              <input type="text" className="input" placeholder="21CSE001" value={form.rollNumber} onChange={e => set('rollNumber', e.target.value)} required />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                className="input" 
                placeholder="Default: email123" 
                value={form.password} 
                onChange={e => set('password', e.target.value)} 
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{ 
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                  display: 'flex', alignItems: 'center'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Department</label>
              <select className="input" value={form.department} onChange={e => set('department', e.target.value)}>
                <option>CSE</option><option>IT</option><option>ECE</option><option>EEE</option><option>MECH</option><option>CIVIL</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Year</label>
              <select className="input" value={form.year} onChange={e => set('year', e.target.value)}>
                {[1,2,3,4].map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
              <UserPlus size={16} /> Add Student
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function EditStudentModal({ student, onClose, onUpdate }) {
  const [form, setForm] = useState({ ...student, password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleSubmit = async e => {
    e.preventDefault()
    try {
      await api.put(`/students/${student.id}`, form)
      onUpdate()
      toast.success('Student updated successfully')
      onClose()
    } catch (err) {
      toast.error('Failed to update student')
    }
  }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 20 }}>Edit Student</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Full Name</label>
            <input type="text" className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Email</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>New Password (Optional)</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="Leave blank to keep current" 
                  className="input" 
                  value={form.password} 
                  onChange={e => set('password', e.target.value)} 
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ 
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                    display: 'flex', alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Roll Number</label>
              <input type="text" className="input" value={form.rollNumber} onChange={e => set('rollNumber', e.target.value)} required />
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Year</label>
              <select className="input" value={form.year} onChange={e => set('year', parseInt(e.target.value))}>
                {[1,2,3,4].map(y => <option key={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ManageStudents() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editingStudent, setEditingStudent] = useState(null)
  const [filterDept, setFilterDept] = useState('All')
  const [filterYear, setFilterYear] = useState('All')

  useEffect(() => {
    loadStudents()
  }, [])

  const downloadReport = async () => {
    const loadId = toast.loading('Generating Excel report...')
    try {
      const response = await api.get('/reports/admin', {
        responseType: 'blob',
        params: {
          department: filterDept === 'All' ? null : filterDept,
          year: filterYear === 'All' ? null : parseInt(filterYear)
        }
      })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `system_attendance_report_${new Date().toLocaleDateString()}.xlsx`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      toast.success('Report downloaded successfully', { id: loadId })
    } catch (err) {
      toast.error('Failed to generate report', { id: loadId })
    }
  }

  const loadStudents = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/students')
      setStudents(data)
    } catch (err) {
      toast.error('Failed to load students')
    } finally {
      setLoading(false)
    }
  }

  const filtered = students.filter(s =>
    (filterDept === 'All' || s.department === filterDept) &&
    (filterYear === 'All' || String(s.year) === filterYear) &&
    ((s.name || '').toLowerCase().includes(search.toLowerCase()) || (s.rollNumber || '').includes(search))
  )

  const handleDelete = async id => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/students/${id}`)
        setStudents(s => s.filter(x => x.id !== id))
        toast.success('Student removed')
      } catch (err) {
        toast.error('Failed to delete student')
      }
    }
  }

  const handleViewQR = async id => {
    try {
      const { data } = await api.get(`/students/${id}/qrcode`)
      const img = new Image()
      img.src = `data:image/png;base64,${data.qrCodeBase64}`
      const w = window.open('', '', 'height=500,width=500')
      w.document.write(img.outerHTML)
      w.document.close()
    } catch (err) {
      toast.error('Failed to load QR code')
    }
  }

  const handleAdd = async form => {
    try {
      await api.post('/students', form)
      loadStudents()
      setShowAdd(false)
    } catch (err) {
      toast.error('Failed to create student')
    }
  }

  return (
    <Layout>
      <PageHeader
        title="Manage Students"
        subtitle={`${students.length} students across all classes`}
        actions={
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn-secondary" onClick={downloadReport}>
              <FileDown size={16} /> Export Attendance
            </button>
            <button className="btn-primary" onClick={() => setShowAdd(true)}>
              <Plus size={16} /> Add Student
            </button>
          </div>
        }
      />
      {showAdd && <AddStudentModal onClose={() => setShowAdd(false)} onAdd={handleAdd} />}
      {editingStudent && <EditStudentModal student={editingStudent} onClose={() => setEditingStudent(null)} onUpdate={loadStudents} />}

      <div style={{ padding: 32 }} className="page-enter">
        <div className="card">
          <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input className="input" placeholder="Search by name or roll number…"
                value={search} onChange={e => setSearch(e.target.value)}
                style={{ paddingLeft: 36 }} />
            </div>
            <select className="input" style={{ width: 130 }} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
              <option>All</option><option>CSE</option><option>IT</option>
            </select>
            <select className="input" style={{ width: 120 }} value={filterYear} onChange={e => setFilterYear(e.target.value)}>
              <option>All</option>{[1,2,3,4].map(y => <option key={y}>{y}</option>)}
            </select>
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Roll No.</th>
                  <th>Dept. / Year</th>
                  <th>Email</th>
                  <th>Attendance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: 8,
                          background: 'linear-gradient(135deg, #2E75B6, #1F4E79)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 700, fontSize: 13, fontFamily: 'DM Sans', flexShrink: 0
                        }}>{(s.name || '?')[0]}</div>
                        <span style={{ fontWeight: 600 }}>{s.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td><code style={{ background: '#f1f5f9', padding: '2px 8px', borderRadius: 4, fontSize: 12 }}>{s.rollNumber}</code></td>
                    <td>
                      <span className="badge badge-blue">{s.department}</span>
                      <span style={{ marginLeft: 4, fontSize: 13, color: '#64748b' }}>Year {s.year}</span>
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>{s.email}</td>
                    <td><AttendanceBadge pct={s.attendanceOverall} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button title="View QR" onClick={() => handleViewQR(s.id)} style={{ background: '#f1f5f9', border: 'none', padding: '6px 8px', borderRadius: 7, cursor: 'pointer', color: '#2E75B6' }}><QrCode size={15} /></button>
                        <button title="Edit" onClick={() => setEditingStudent(s)} style={{ background: '#f1f5f9', border: 'none', padding: '6px 8px', borderRadius: 7, cursor: 'pointer', color: '#2E75B6' }}><Edit2 size={15} /></button>
                        <button title="Remove" onClick={() => handleDelete(s.id)} style={{ background: '#fee2e2', border: 'none', padding: '6px 8px', borderRadius: 7, cursor: 'pointer', color: '#dc2626' }}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>No students found</div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}

function AddTeacherModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', department: 'CSE', assignedClass: 'CSE-1' })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleSubmit = e => {
    e.preventDefault()
    onAdd(form)
    toast.success(`Teacher ${form.name} added successfully`)
    onClose()
  }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 20 }}>Add New Teacher</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[['Full Name', 'name', 'text', 'Dr. Rajesh Kumar'], ['Email', 'email', 'email', 'rajesh@college.edu'], ['Password', 'password', 'password', 'Default: email123']].map(([lbl, key, type, ph]) => (
            <div key={key}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>{lbl}</label>
              <input type={type} className="input" placeholder={ph} value={form[key]} onChange={e => set(key, e.target.value)} required={key !== 'password'} />
            </div>
          ))}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Department</label>
              <select className="input" value={form.department} onChange={e => set('department', e.target.value)}>
                <option>CSE</option><option>IT</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Class Assignment</label>
              <select className="input" value={form.assignedClass} onChange={e => set('assignedClass', e.target.value)}>
                <option>CSE-1</option><option>CSE-2</option><option>CSE-3</option><option>IT-1</option><option>IT-2</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
              <UserPlus size={16} /> Add Teacher
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function EditTeacherModal({ teacher, onClose, onUpdate }) {
  const [form, setForm] = useState({ ...teacher, password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleSubmit = async e => {
    e.preventDefault()
    try {
      await api.put(`/teachers/${teacher.id}`, form)
      onUpdate()
      toast.success('Teacher updated successfully')
      onClose()
    } catch (err) {
      toast.error('Failed to update teacher')
    }
  }
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 20 }}>Edit Teacher</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Full Name</label>
            <input type="text" className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>Email</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 5 }}>New Password (Optional)</label>
              <div style={{ position: 'relative' }}>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="Leave blank to keep current" 
                  className="input" 
                  value={form.password} 
                  onChange={e => set('password', e.target.value)} 
                />
                <button 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ 
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                    display: 'flex', alignItems: 'center'
                  }}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
            <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Save Changes</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export function ManageTeachers() {
  const [teachers, setTeachers] = useState([])
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)
  const [editingTeacher, setEditingTeacher] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadTeachers()
  }, [])

  const loadTeachers = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/teachers')
      setTeachers(data)
    } catch (err) {
      toast.error('Failed to load teachers')
    } finally {
      setLoading(false)
    }
  }

  const filtered = teachers.filter(t =>
    (t.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (t.email || '').toLowerCase().includes(search.toLowerCase())
  )

  const handleDelete = async id => {
    if (window.confirm('Are you sure?')) {
      try {
        await api.delete(`/teachers/${id}`)
        setTeachers(p => p.filter(x => x.id !== id))
        toast.success('Teacher removed')
      } catch (err) {
        toast.error('Failed to delete teacher')
      }
    }
  }

  const handleAddTeacher = async (form) => {
    try {
      await api.post('/teachers', form)
      loadTeachers()
      setShowAdd(false)
    } catch (err) {
      toast.error('Failed to create teacher')
    }
  }

  return (
    <Layout>
      <PageHeader
        title="Manage Teachers"
        subtitle={`${teachers.length} teachers across departments`}
        actions={
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Teacher
          </button>
        }
      />
      {showAdd && <AddTeacherModal onClose={() => setShowAdd(false)} onAdd={handleAddTeacher} />}
      {editingTeacher && <EditTeacherModal teacher={editingTeacher} onClose={() => setEditingTeacher(null)} onUpdate={loadTeachers} />}
      <div style={{ padding: 32 }} className="page-enter">
        <div className="card">
          <div style={{ position: 'relative', maxWidth: 360, marginBottom: 20 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input className="input" placeholder="Search teachers…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Teacher</th><th>Email</th><th>Department</th><th>Assigned Class</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filtered.map(t => (
                  <tr key={t.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 34, height: 34, borderRadius: 8,
                          background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          color: 'white', fontWeight: 700, fontSize: 13, fontFamily: 'DM Sans'
                        }}>{(t.name || '?')[0]}</div>
                        <span style={{ fontWeight: 600 }}>{t.name || 'Unknown'}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: '#64748b' }}>{t.email}</td>
                    <td><span className="badge badge-blue">{t.department}</span></td>
                    <td><span className="badge badge-gray">{t.assignedClass || 'N/A'}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button title="Edit" onClick={() => setEditingTeacher(t)} style={{ background: '#f1f5f9', border: 'none', padding: '6px 8px', borderRadius: 7, cursor: 'pointer', color: '#2E75B6' }}><Edit2 size={15} /></button>
                        <button title="Remove" onClick={() => handleDelete(t.id)} style={{ background: '#fee2e2', border: 'none', padding: '6px 8px', borderRadius: 7, cursor: 'pointer', color: '#dc2626' }}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length === 0 && (
              <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>No teachers found</div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
