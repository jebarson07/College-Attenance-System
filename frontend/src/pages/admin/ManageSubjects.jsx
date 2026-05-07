import { useState, useEffect } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { Plus, Search, Book, Trash2, X } from 'lucide-react'
import { api } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState('')
  const [showAdd, setShowAdd] = useState(false)

  useEffect(() => {
    loadSubjects()
  }, [])

  const loadSubjects = async () => {
    setLoading(true)
    try {
      // Assuming a GET /subjects endpoint exists or we'll create it
      const { data } = await api.get('/subjects')
      setSubjects(data)
    } catch (err) {
      toast.error('Failed to load subjects')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async id => {
    if (window.confirm('Delete this subject?')) {
      try {
        await api.delete(`/subjects/${id}`)
        setSubjects(s => s.filter(x => x.id !== id))
        toast.success('Subject removed')
      } catch (err) {
        toast.error('Failed to delete subject')
      }
    }
  }

  return (
    <Layout>
      <PageHeader 
        title="Manage Subjects" 
        subtitle="Course curriculum and subject mapping"
        actions={
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Subject
          </button>
        }
      />
      
      <div style={{ padding: 32 }} className="page-enter">
        <div className="card">
          <div style={{ position: 'relative', maxWidth: 400, marginBottom: 20 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input className="input" placeholder="Search subjects..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>

          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Subject Name</th>
                  <th>Code</th>
                  <th>Department</th>
                  <th>Year</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subjects.filter(s => s.name.toLowerCase().includes(search.toLowerCase())).map(s => (
                  <tr key={s.id}>
                    <td><div style={{ fontWeight: 600 }}>{s.name}</div></td>
                    <td><code>{s.code}</code></td>
                    <td><span className="badge badge-blue">{s.department}</span></td>
                    <td>Year {s.year}</td>
                    <td>
                      <button onClick={() => handleDelete(s.id)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer' }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {subjects.length === 0 && !loading && <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>No subjects found.</div>}
          </div>
        </div>
      </div>
    </Layout>
  )
}
