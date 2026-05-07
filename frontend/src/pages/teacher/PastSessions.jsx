import { useState } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { MOCK_SESSIONS, MOCK_STUDENTS } from '../../utils/mockData'
import { Edit2, Check, X, ChevronDown, ChevronUp, CheckCircle, XCircle, Clock, Save } from 'lucide-react'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = [
  { value: 'PRESENT', label: 'Present', color: '#15803d', bg: '#dcfce7' },
  { value: 'PRESENT_LATE', label: 'Present (Late)', color: '#d97706', bg: '#fef9c3' },
  { value: 'ABSENT', label: 'Absent', color: '#dc2626', bg: '#fee2e2' },
  { value: 'EXCUSED', label: 'Excused', color: '#2563eb', bg: '#dbeafe' },
]

function StatusBadge({ status }) {
  const opt = STATUS_OPTIONS.find(o => o.value === status) || STATUS_OPTIONS[2]
  return (
    <span style={{ background: opt.bg, color: opt.color, padding: '3px 10px', borderRadius: 6, fontWeight: 700, fontSize: 12 }}>
      {opt.label}
    </span>
  )
}

function EditAttendanceModal({ record, onSave, onClose }) {
  const [newStatus, setNewStatus] = useState(record.status)
  const [reason, setReason] = useState('')

  const handleSave = () => {
    if (!reason.trim()) { toast.error('Reason is required'); return }
    onSave({ ...record, status: newStatus, editReason: reason })
    toast.success(`Attendance updated for ${record.name}`)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 18 }}>Edit Attendance</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}><X size={20} /></button>
        </div>
        <div style={{ background: '#f8fafc', borderRadius: 10, padding: 14, marginBottom: 20 }}>
          <div style={{ fontWeight: 600 }}>{record.name}</div>
          <div style={{ fontSize: 13, color: '#64748b' }}>{record.rollNumber} · Current: <StatusBadge status={record.status} /></div>
        </div>
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 8 }}>New Status</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {STATUS_OPTIONS.map(opt => (
              <button key={opt.value} onClick={() => setNewStatus(opt.value)} style={{
                padding: '10px 12px', borderRadius: 10, border: `2px solid ${newStatus === opt.value ? opt.color : '#e2e8f0'}`,
                background: newStatus === opt.value ? opt.bg : 'white',
                cursor: 'pointer', fontWeight: 600, fontSize: 13, color: opt.color,
                transition: 'all 0.15s'
              }}>
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 6 }}>
            Reason <span style={{ color: '#dc2626' }}>*</span>
          </label>
          <textarea className="input" rows={3} placeholder="Enter a reason for this change (required)…"
            value={reason} onChange={e => setReason(e.target.value)}
            style={{ resize: 'none' }} />
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-secondary" onClick={onClose} style={{ flex: 1, justifyContent: 'center' }}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} style={{ flex: 1, justifyContent: 'center' }}>
            <Save size={15} /> Save Change
          </button>
        </div>
      </div>
    </div>
  )
}

function SessionRow({ session }) {
  const [expanded, setExpanded] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [records, setRecords] = useState(
    MOCK_STUDENTS.map((s, i) => ({
      ...s, status: i < session.present ? (i < 2 ? 'PRESENT_LATE' : 'PRESENT') : 'ABSENT',
      editReason: null, originalStatus: null
    }))
  )

  const handleSave = updated => {
    setRecords(r => r.map(x => x.id === updated.id
      ? { ...updated, originalStatus: x.status }
      : x))
  }

  return (
    <>
      {editTarget && <EditAttendanceModal record={editTarget} onSave={handleSave} onClose={() => setEditTarget(null)} />}
      <div style={{ background: '#f8fafc', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden', marginBottom: 10 }}>
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
          onClick={() => setExpanded(e => !e)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15, fontFamily: 'DM Sans' }}>{session.subject}</div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>{session.date} · {session.startedAt}</div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#15803d' }}>
                <CheckCircle size={13} /> {session.present}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: '#dc2626' }}>
                <XCircle size={13} /> {session.absent}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="badge badge-gray">Closed</span>
            {expanded ? <ChevronUp size={18} color="#64748b" /> : <ChevronDown size={18} color="#64748b" />}
          </div>
        </div>

        {expanded && (
          <div style={{ borderTop: '1px solid #e2e8f0', background: 'white' }}>
            <div style={{ padding: '8px 16px', background: '#f0f9ff', borderBottom: '1px solid #bae6fd' }}>
              <p style={{ fontSize: 12, color: '#0369a1' }}>
                💡 You can edit any student's attendance below. All changes require a reason and are logged in the audit trail.
              </p>
            </div>
            <div style={{ maxHeight: 320, overflowY: 'auto' }}>
              {records.map(r => (
                <div key={r.id} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '10px 20px', borderBottom: '1px solid #f1f5f9'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: 6, fontWeight: 700, fontSize: 11,
                      background: '#dbeafe', color: '#1d4ed8',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>{r.name[0]}</div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{r.rollNumber}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {r.originalStatus && (
                      <span style={{ fontSize: 11, color: '#94a3b8', textDecoration: 'line-through' }}>
                        <StatusBadge status={r.originalStatus} />
                      </span>
                    )}
                    <StatusBadge status={r.status} />
                    {r.editReason && <span style={{ fontSize: 11, color: '#94a3b8', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{r.editReason}"</span>}
                    <button onClick={() => setEditTarget(r)} style={{
                      background: '#f1f5f9', border: 'none', padding: '5px 8px', borderRadius: 7,
                      cursor: 'pointer', color: '#2E75B6', display: 'flex', alignItems: 'center', gap: 4
                    }}>
                      <Edit2 size={13} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default function PastSessions() {
  return (
    <Layout>
      <PageHeader title="Past Sessions" subtitle="View and edit attendance for completed sessions" />
      <div style={{ padding: 32 }} className="page-enter">
        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 12, padding: '12px 20px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Edit2 size={16} color="#d97706" />
          <span style={{ fontSize: 13, color: '#92400e' }}>
            Click on any session to expand it. Use the <strong>Edit</strong> button on any student row to change their attendance status. A reason is required.
          </span>
        </div>
        {MOCK_SESSIONS.map(s => <SessionRow key={s.id} session={s} />)}
      </div>
    </Layout>
  )
}
