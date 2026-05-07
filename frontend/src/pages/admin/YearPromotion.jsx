import { useState } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { MOCK_STUDENTS } from '../../utils/mockData'
import { GraduationCap, AlertTriangle, ChevronRight, Check, X, Loader2, Archive } from 'lucide-react'
import toast from 'react-hot-toast'

const YEAR_LABELS = { 1: '1st Year → 2nd Year', 2: '2nd Year → 3rd Year', 3: '3rd Year → 4th Year', 4: '4th Year → Graduate (Removed)' }

export default function YearPromotion() {
  const [step, setStep] = useState(1) // 1: review, 2: confirm, 3: done
  const [loading, setLoading] = useState(false)
  const [excluded, setExcluded] = useState([])
  const [progress, setProgress] = useState([])

  const students = MOCK_STUDENTS
  const year4 = students.filter(s => s.year === 4)
  const others = students.filter(s => s.year < 4)

  const toggleExclude = id => setExcluded(e => e.includes(id) ? e.filter(x => x !== id) : [...e, id])

  const runPromotion = async () => {
    setStep(3)
    setLoading(true)
    const logs = []
    for (const s of students.filter(s => !excluded.includes(s.id))) {
      await new Promise(r => setTimeout(r, 200))
      if (s.year === 4) {
        logs.push({ name: s.name, from: 4, action: 'archived & removed', color: '#dc2626' })
      } else {
        logs.push({ name: s.name, from: s.year, to: s.year + 1, action: 'promoted', color: '#15803d' })
      }
      setProgress([...logs])
    }
    setLoading(false)
    toast.success('Year-end promotion completed!')
  }

  return (
    <Layout>
      <PageHeader
        title="Year-End Promotion"
        subtitle="Promote all students to next year · Graduate 4th year students"
      />
      <div style={{ padding: 32 }} className="page-enter">

        {/* Steps indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 0, marginBottom: 32 }}>
          {['Review Students', 'Confirm & Execute', 'Results'].map((s, i) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: step > i + 1 ? '#10b981' : step === i + 1 ? '#2E75B6' : '#e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: step >= i + 1 ? 'white' : '#94a3b8',
                  fontWeight: 700, fontSize: 13, fontFamily: 'DM Sans', transition: 'all 0.3s'
                }}>
                  {step > i + 1 ? <Check size={16} /> : i + 1}
                </div>
                <span style={{ fontWeight: step === i + 1 ? 700 : 400, color: step >= i + 1 ? '#0f172a' : '#94a3b8', fontSize: 14 }}>{s}</span>
              </div>
              {i < 2 && <div style={{ width: 48, height: 2, background: step > i + 1 ? '#10b981' : '#e2e8f0', margin: '0 12px', transition: 'all 0.3s' }} />}
            </div>
          ))}
        </div>

        {/* Step 1: Review */}
        {step === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Warning for 4th year */}
            <div style={{
              background: '#fff7ed', border: '1px solid #fed7aa',
              borderRadius: 14, padding: '16px 20px',
              display: 'flex', gap: 12, alignItems: 'flex-start'
            }}>
              <AlertTriangle size={20} color="#f97316" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 700, color: '#c2410c', fontFamily: 'DM Sans', marginBottom: 4 }}>
                  {year4.length} 4th Year Students Will Be Permanently Removed
                </div>
                <div style={{ fontSize: 13, color: '#9a3412' }}>
                  Their full attendance history will be archived to the Graduate Archive before deletion. This action is irreversible once confirmed.
                </div>
              </div>
            </div>

            {/* Summary cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
              {[1,2,3,4].map(y => {
                const count = students.filter(s => s.year === y && !excluded.includes(s.id)).length
                const excCount = students.filter(s => s.year === y && excluded.includes(s.id)).length
                return (
                  <div key={y} className="card" style={{ textAlign: 'center', border: y === 4 ? '2px solid #fca5a5' : '1px solid rgba(0,0,0,0.05)' }}>
                    <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'DM Sans', color: y === 4 ? '#dc2626' : '#2E75B6' }}>{count}</div>
                    <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{YEAR_LABELS[y]}</div>
                    {excCount > 0 && <div style={{ fontSize: 11, color: '#f59e0b', marginTop: 4 }}>{excCount} excluded</div>}
                  </div>
                )
              })}
            </div>

            {/* Student list with exclusion */}
            <div className="card">
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 16 }}>
                Student List — Toggle to Exclude (e.g. detained / repeat year)
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {students.map(s => {
                  const isExcluded = excluded.includes(s.id)
                  return (
                    <div key={s.id} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '10px 14px', borderRadius: 10,
                      background: isExcluded ? '#fef9c3' : s.year === 4 ? '#fff1f2' : '#f8fafc',
                      border: `1px solid ${isExcluded ? '#fde68a' : s.year === 4 ? '#fecdd3' : '#e2e8f0'}`,
                      opacity: isExcluded ? 0.7 : 1
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: 7,
                          background: s.year === 4 ? '#fca5a5' : '#dbeafe',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, color: s.year === 4 ? '#dc2626' : '#2E75B6', fontSize: 13
                        }}>{s.name[0]}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</div>
                          <div style={{ fontSize: 12, color: '#64748b' }}>{s.rollNumber} · Year {s.year}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        {s.year === 4
                          ? <span style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Archive size={13} /> Will be removed
                            </span>
                          : <span style={{ fontSize: 12, color: '#15803d' }}>→ Year {s.year + 1}</span>
                        }
                        <button onClick={() => toggleExclude(s.id)} style={{
                          background: isExcluded ? '#fde68a' : '#f1f5f9',
                          border: 'none', borderRadius: 7, padding: '4px 10px',
                          cursor: 'pointer', fontSize: 12, fontWeight: 600,
                          color: isExcluded ? '#92400e' : '#64748b'
                        }}>
                          {isExcluded ? 'Excluded' : 'Exclude'}
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn-primary" onClick={() => setStep(2)}>
                Continue to Confirm <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Confirm */}
        {step === 2 && (
          <div className="card" style={{ maxWidth: 560 }}>
            <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 22, marginBottom: 8 }}>Confirm Year-End Promotion</h2>
            <p style={{ color: '#64748b', marginBottom: 24 }}>This will permanently promote and/or remove students. Review the summary below before proceeding.</p>
            <div style={{ background: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 24 }}>
              {[
                { label: 'Students to promote (1→2, 2→3, 3→4)', value: students.filter(s => s.year < 4 && !excluded.includes(s.id)).length, color: '#15803d' },
                { label: '4th year graduates to archive & remove', value: year4.filter(s => !excluded.includes(s.id)).length, color: '#dc2626' },
                { label: 'Students excluded (no change)', value: excluded.length, color: '#f59e0b' },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #e2e8f0' }}>
                  <span style={{ fontSize: 14, color: '#374151' }}>{r.label}</span>
                  <span style={{ fontWeight: 700, color: r.color, fontFamily: 'DM Sans' }}>{r.value}</span>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn-secondary" onClick={() => setStep(1)} style={{ flex: 1, justifyContent: 'center' }}>
                <X size={16} /> Back
              </button>
              <button className="btn-danger" onClick={runPromotion} style={{ flex: 1, justifyContent: 'center' }}>
                <Check size={16} /> Yes, Execute Promotion
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === 3 && (
          <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
              <h2 style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 22 }}>Promotion Progress</h2>
              {loading && <Loader2 size={20} color="#2E75B6" style={{ animation: 'spin 1s linear infinite' }} />}
              {!loading && <span className="badge badge-green"><Check size={12} /> Complete</span>}
            </div>
            <div style={{ maxHeight: 400, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {progress.map((p, i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 12px', background: '#f8fafc', borderRadius: 8
                }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{p.name}</span>
                  <span style={{ fontSize: 12, color: '#64748b' }}>
                    {p.action === 'archived & removed' ? '→ Graduated & Removed from Database' : `Year ${p.from} → Year ${p.to}`}
                  </span>
                  <span style={{ marginLeft: 'auto', fontSize: 12, color: p.color, fontWeight: 600 }}>{p.action}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </Layout>
  )
}
