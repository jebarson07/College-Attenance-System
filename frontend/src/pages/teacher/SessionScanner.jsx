import { useState, useEffect, useRef } from 'react'
import { Scanner } from '@yudiel/react-qr-scanner'
import jsQR from 'jsqr'
import { Layout, PageHeader } from '../../components/Layout'
import axios from 'axios'
import {
  QrCode, Play, Square, Check, X, Clock, AlertCircle,
  CheckCircle, XCircle, UserCheck, Loader2, ScanLine, Camera, CameraOff, Upload
} from 'lucide-react'
import toast from 'react-hot-toast'

function CountdownTimer({ expiresAt }) {
  const [left, setLeft] = useState(0)
  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000))
      setLeft(diff)
    }
    update()
    const id = setInterval(update, 1000)
    return () => clearInterval(id)
  }, [expiresAt])
  const mins = Math.floor(left / 60)
  const secs = left % 60
  const urgent = left < 300
  return (
    <span style={{
      fontFamily: 'DM Sans', fontWeight: 700, fontSize: 14,
      color: urgent ? '#dc2626' : '#d97706',
      animation: urgent ? 'countdown-pulse 2s ease infinite' : 'none'
    }}>
      {mins}:{String(secs).padStart(2, '0')}
    </span>
  )
}

export default function SessionScanner() {
  const [phase, setPhase] = useState('setup') // setup | active | ended
  const [subject, setSubject] = useState('')
  const [sessionId, setSessionId] = useState(null)
  const [sessionStarted, setSessionStarted] = useState(null)
  const [lateExpiry, setLateExpiry] = useState(null)
  const [scanned, setScanned] = useState([])
  const [waitingList, setWaitingList] = useState([])
  const [lastScan, setLastScan] = useState(null)
  const [sessionTime, setSessionTime] = useState(0)
  const [scanning, setScanning] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [scanStatus, setScanStatus] = useState(null) // { type: 'success'|'error', message: string }
  const [subjects, setSubjects] = useState([])
  const [loadingSubjects, setLoadingSubjects] = useState(true)
  const scannerRef = useRef(null)
  const isScanningRef = useRef(false)
  const lastScannedCodeRef = useRef(null)
  const fileInputRef = useRef(null)

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const context = canvas.getContext('2d')
        canvas.width = img.width
        canvas.height = img.height
        context.drawImage(img, 0, 0, img.width, img.height)
        const imageData = context.getImageData(0, 0, img.width, img.height)
        const code = jsQR(imageData.data, imageData.width, imageData.height)
        if (code) {
          let decodedText = code.data
          let rollNumber;
          try {
            const data = JSON.parse(decodedText);
            if (data && typeof data === 'object') {
              rollNumber = data.rollNumber || data.id || decodedText.trim();
            } else {
              rollNumber = decodedText.trim();
            }
          } catch (err) {
            rollNumber = decodedText.trim();
          }
          if (rollNumber) {
            handleScan(rollNumber)
          }
        } else {
          toast.error("Could not find a valid QR code in the image")
        }
      }
      img.src = event.target.result
    }
    reader.readAsDataURL(file)
    e.target.value = '' // reset
  }
  const auth = JSON.parse(localStorage.getItem('user') || '{}')

  const api = axios.create({
    baseURL: 'http://localhost:8080/api/v1',
    headers: { Authorization: `Bearer ${auth.token}` }
  })

  // Fetch subjects
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const res = await api.get('/subjects')
        setSubjects(res.data)
      } catch (err) {
        toast.error('Failed to load subjects')
      } finally {
        setLoadingSubjects(false)
      }
    }
    fetchSubjects()
  }, [])

  // Timer
  useEffect(() => {
    if (phase !== 'active') return
    const id = setInterval(() => setSessionTime(t => t + 1), 1000)
    return () => clearInterval(id)
  }, [phase])

  // Removed old Html5Qrcode useEffect

  const handleScan = async (rollNumber) => {
    if (!sessionId || isScanningRef.current) return
    isScanningRef.current = true;

    try {
      if (!rollNumber) {
        toast.error('Invalid student QR code')
        return
      }

      // Check if already scanned (locally)
      if (scanned.find(s => s.rollNumber === rollNumber) || waitingList.find(w => w.student.rollNumber === rollNumber)) {
        toast('Attendance already marked', { icon: 'ℹ️' })
        return
      }

      // Call API to scan student
      const response = await api.post(`/sessions/${sessionId}/scan`, {
        rollNumber: rollNumber
      })

      const result = response.data

      if (result.status === 'ALREADY_SCANNED') {
        toast('Attendance already marked', { icon: 'ℹ️' })
        return
      }

      const studentName = result.studentName || 'Student'
      const displayRoll = result.rollNumber || rollNumber || '---'

      if (result.status === 'WAITING_LIST') {
        const entry = {
          id: `w${Date.now()}`,
          student: { id: displayRoll, name: studentName, rollNumber: displayRoll },
          scannedAt: new Date(),
          minutesLeft: 30
        }
        setWaitingList(w => [...w, entry])
        setLastScan({ student: entry.student, status: 'WAITING_LIST' })
        toast(`${studentName} added to Waiting List`, { icon: '⏳' })
      } else if (result.status === 'PRESENT') {
        setScanned(s => [...s, {
          id: displayRoll,
          name: studentName,
          rollNumber: displayRoll,
          status: 'PRESENT',
          time: new Date()
        }])
        setLastScan({ student: { id: displayRoll, name: studentName }, status: 'PRESENT' })
        setScanStatus({ type: 'success', message: `${studentName} marked Present` })
        toast.success(`${studentName} — Present`)
      } else {
        setScanStatus({ type: 'error', message: `Scan failed: ${result.status}` })
        toast.error(`Scan failed: ${result.status}`)
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message;
      setScanStatus({ type: 'error', message: 'Error: ' + msg })
      toast.error('Failed to process scan: ' + msg)
    } finally {
      isScanningRef.current = false;
    }
  }

  const confirmLate = async (entry) => {
    try {
      await api.post(`/sessions/${sessionId}/confirm-late/${entry.student.id}`)
      setWaitingList(w => w.filter(x => x.id !== entry.id))
      setScanned(s => [...s, { ...entry.student, status: 'PRESENT_LATE', time: new Date() }])
      toast.success(`${entry.student.name} — Confirmed Present (Late)`)
    } catch (error) {
      toast.error('Failed to confirm: ' + error.message)
    }
  }

  const expireLate = (entry) => {
    setWaitingList(w => w.filter(x => x.id !== entry.id))
    toast.error(`${entry.student.name} — Marked Absent (time expired)`)
  }

  const startSession = async () => {
    if (!subject) {
      toast.error('Please select a subject')
      return
    }

    try {
      const response = await api.post('/sessions/start', {
        teacherId: auth.id,
        subjectId: subject
      })

      setSessionId(response.data.id)
      const now = Date.now()
      setSessionStarted(now)
      setLateExpiry(now + 30 * 60 * 1000)
      setPhase('active')
      toast.success('Session started! Point camera at QR codes.')
    } catch (error) {
      toast.error('Failed to start session: ' + error.message)
    }
  }

  const endSession = async () => {
    try {
      await api.post(`/sessions/${sessionId}/end`)
      waitingList.forEach(w => toast.error(`${w.student.name} — Marked Absent (session ended)`))
      setWaitingList([])
      setPhase('ended')
      toast(`Session ended. ${scanned.length} present.`, { duration: 4000 })
    } catch (error) {
      toast.error('Failed to end session: ' + error.message)
    }
  }

  const mins = Math.floor(sessionTime / 60)
  const secs = sessionTime % 60

  return (
    <Layout>
      <PageHeader
        title="Attendance Session"
        subtitle={phase === 'active' ? `Live · ${mins}:${String(secs).padStart(2, '0')}` : 'Start a new QR scanning session'}
        actions={
          phase === 'active' ? (
            <button className="btn-danger" onClick={endSession}>
              <Square size={16} /> End Session
            </button>
          ) : null
        }
      />

      <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }} className="page-enter">

        {/* SETUP */}
        {phase === 'setup' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 20 }}>Configure Session</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', display: 'block', marginBottom: 6 }}>Select Subject</label>
                  <select className="input" value={subject} onChange={e => setSubject(e.target.value)} disabled={loadingSubjects}>
                    <option value="">{loadingSubjects ? 'Loading subjects…' : 'Choose a subject…'}</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div style={{ background: '#f0f9ff', borderRadius: 10, padding: 14, border: '1px solid #bae6fd' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#0369a1', marginBottom: 8 }}>Session Rules</div>
                  <div style={{ fontSize: 12, color: '#0c4a6e', lineHeight: 1.6 }}>
                    • Students scanned immediately: marked <strong>Present</strong><br />
                    • Students scanned after window: added to <strong>Waiting List</strong> (30-min window)<br />
                    • Students not scanned: automatically marked <strong>Absent</strong>
                  </div>
                </div>
                <button className="btn-primary" onClick={startSession} style={{ justifyContent: 'center', padding: '13px' }}>
                  <Play size={16} /> Start Session
                </button>
              </div>
            </div>
            <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', border: '2px dashed #e2e8f0' }}>
              <QrCode size={80} color="#cbd5e1" />
              <p style={{ color: '#94a3b8', marginTop: 16, textAlign: 'center', fontSize: 14 }}>Camera will open here when session starts</p>
            </div>
          </div>
        )}

        {/* ACTIVE SESSION */}
        {phase === 'active' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

            {/* Scanner */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card">
                {/* Live indicator + timer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="live-dot" />
                    <span style={{ fontFamily: 'DM Sans', fontWeight: 700, fontSize: 16 }}>Live Scanning</span>
                  </div>
                  <div style={{ fontSize: 13, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={14} /> Late window closes in{' '}
                    <CountdownTimer expiresAt={lateExpiry} />
                  </div>
                </div>

                {/* QR Scanner */}
                <div style={{
                  position: 'relative',
                  borderRadius: 14,
                  overflow: 'hidden',
                  background: '#000',
                  width: '100%',
                  aspectRatio: '1 / 1',
                  maxHeight: '380px',
                  margin: '0 auto'
                }}>
                  <Scanner
                    onScan={(detectedCodes) => {
                      if (!detectedCodes) return;

                      const extractText = (obj) => {
                        if (!obj) return null;
                        if (typeof obj === 'string') return obj;
                        if (typeof obj.rawValue === 'string') return obj.rawValue;
                        if (typeof obj.text === 'string') return obj.text;
                        if (typeof obj.data === 'string') return obj.data;
                        if (typeof obj.value === 'string') return obj.value;
                        return null;
                      };

                      let decodedText;
                      if (Array.isArray(detectedCodes)) {
                        decodedText = extractText(detectedCodes[0]);
                      } else {
                        decodedText = extractText(detectedCodes);
                      }

                      if (!decodedText || isScanningRef.current) return;

                      let rollNumber;
                      try {
                        const data = JSON.parse(decodedText);
                        if (data && typeof data === 'object') {
                          rollNumber = data.rollNumber || data.id || decodedText.trim();
                        } else {
                          rollNumber = decodedText.trim();
                        }
                      } catch (e) {
                        rollNumber = decodedText.trim();
                      }

                      if (rollNumber && rollNumber !== lastScannedCodeRef.current) {
                        lastScannedCodeRef.current = rollNumber;
                        handleScan(rollNumber);
                        setTimeout(() => { lastScannedCodeRef.current = null; }, 3000);
                      }
                    }}
                    onError={(error) => {
                      console.error("Scanner error:", error);
                    }}
                    allowMultiple={true}
                    scanDelay={500}
                    components={{
                      audio: false,
                      torch: true,
                      finder: false // Using custom finder below
                    }}
                    styles={{
                      container: { width: '100%', height: '100%' },
                      video: { objectFit: 'cover' }
                    }}
                  />

                  {/* Custom Square Finder Overlay */}
                  <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    zIndex: 10
                  }}>
                    <div style={{
                      width: '70%',
                      height: '70%',
                      border: '2px dashed #ef4444',
                      borderRadius: '12px',
                      boxShadow: '0 0 0 1000px rgba(0,0,0,0.3)' // Darken outside
                    }}>
                      {/* Corner Accents */}
                      <div style={{ position: 'absolute', top: '15%', left: '15%', width: 20, height: 20, borderTop: '4px solid #ef4444', borderLeft: '4px solid #ef4444', borderRadius: '4px 0 0 0' }} />
                      <div style={{ position: 'absolute', top: '15%', right: '15%', width: 20, height: 20, borderTop: '4px solid #ef4444', borderRight: '4px solid #ef4444', borderRadius: '0 4px 0 0' }} />
                      <div style={{ position: 'absolute', bottom: '15%', left: '15%', width: 20, height: 20, borderBottom: '4px solid #ef4444', borderLeft: '4px solid #ef4444', borderRadius: '0 0 0 4px' }} />
                      <div style={{ position: 'absolute', bottom: '15%', right: '15%', width: 20, height: 20, borderBottom: '4px solid #ef4444', borderRight: '4px solid #ef4444', borderRadius: '0 0 4px 0' }} />
                    </div>
                  </div>
                </div>

                {/* Upload Button */}
                <div style={{ marginTop: 8, display: 'flex', justifyContent: 'center' }}>
                  <input type="file" accept="image/*" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
                  <button className="btn-secondary" onClick={() => fileInputRef.current?.click()} style={{ width: '100%' }}>
                    <Upload size={16} /> Upload QR Image
                  </button>
                </div>

                {/* Scan Status Display */}
                {scanStatus && (
                  <div style={{
                    marginTop: 12, padding: '10px 14px',
                    background: scanStatus.type === 'success' ? '#f0fdf4' : '#fef2f2',
                    border: `1px solid ${scanStatus.type === 'success' ? '#bbf7d0' : '#fecaca'}`,
                    borderRadius: 10,
                    display: 'flex', alignItems: 'center', gap: 10,
                    animation: 'page-enter 0.3s ease'
                  }}>
                    {scanStatus.type === 'success' ? <CheckCircle size={18} color="#15803d" /> : <AlertCircle size={18} color="#dc2626" />}
                    <span style={{ fontSize: 13, fontWeight: 600, color: scanStatus.type === 'success' ? '#15803d' : '#991b1b' }}>
                      {scanStatus.message}
                    </span>
                  </div>
                )}

                {lastScan && (
                  <div style={{
                    marginTop: 12, padding: '8px 12px',
                    background: lastScan.status === 'PRESENT' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                    border: `1px solid ${lastScan.status === 'PRESENT' ? '#10b981' : '#f59e0b'}`,
                    borderRadius: 8,
                    display: 'flex', alignItems: 'center', gap: 8
                  }}>
                    {lastScan.status === 'PRESENT' ? <CheckCircle size={16} color="#10b981" /> : <Clock size={16} color="#f59e0b" />}
                    <span style={{ fontWeight: 600, fontSize: 13 }}>
                      {lastScan.student.name} — {lastScan.status === 'PRESENT' ? 'Present' : 'Waiting List'}
                    </span>
                  </div>
                )}

                {/* Session stats */}
                <div style={{ display: 'flex', gap: 0, marginTop: 16, background: '#f8fafc', borderRadius: 10 }}>
                  {[
                    { label: 'Present', value: scanned.filter(s => s.status === 'PRESENT').length, color: '#15803d', bg: '#dcfce7' },
                    { label: 'Late', value: scanned.filter(s => s.status === 'PRESENT_LATE').length, color: '#d97706', bg: '#fef9c3' },
                    { label: 'Waiting', value: waitingList.length, color: '#2563eb', bg: '#dbeafe' },
                  ].map((s, i) => (
                    <div key={s.label} style={{
                      flex: 1, textAlign: 'center', padding: '12px 8px',
                      borderRight: i < 2 ? '1px solid #e2e8f0' : 'none'
                    }}>
                      <div style={{ fontFamily: 'DM Sans', fontWeight: 800, fontSize: 22, color: s.color }}>{s.value}</div>
                      <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Waiting List */}
              <div className="card" style={{ border: waitingList.length > 0 ? '1px solid #fde68a' : undefined }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                  <Clock size={18} color={waitingList.length > 0 ? '#d97706' : '#94a3b8'} />
                  <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, color: waitingList.length > 0 ? '#92400e' : '#374151' }}>
                    Waiting List ({waitingList.length})
                  </h3>
                </div>
                {waitingList.length === 0
                  ? <p style={{ color: '#94a3b8', fontSize: 13 }}>No students on the waiting list</p>
                  : <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {waitingList.map(w => (
                      <div key={w.id} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '10px 12px', background: '#fffbeb', borderRadius: 10, border: '1px solid #fde68a'
                      }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{w.student.name}</div>
                          <div style={{ fontSize: 12, color: '#78716c' }}>{w.student.rollNumber} · Scanned late</div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <CountdownTimer expiresAt={w.scannedAt.getTime() + 30 * 60 * 1000} />
                          <button onClick={() => confirmLate(w)} title="Confirm Present"
                            style={{ background: '#dcfce7', border: 'none', padding: '5px 8px', borderRadius: 7, cursor: 'pointer', color: '#15803d' }}>
                            <UserCheck size={15} />
                          </button>
                          <button onClick={() => expireLate(w)} title="Mark Absent"
                            style={{ background: '#fee2e2', border: 'none', padding: '5px 8px', borderRadius: 7, cursor: 'pointer', color: '#dc2626' }}>
                            <X size={15} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                }
              </div>
            </div>

            {/* Scanned list */}
            <div className="card">
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 14 }}>Scanned Students ({scanned.length})</h3>
              <div style={{ maxHeight: 560, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                {scanned.length === 0 && (
                  <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
                    <QrCode size={40} style={{ margin: '0 auto 8px', opacity: 0.3 }} />
                    <p style={{ fontSize: 13 }}>Start scanning student QR codes</p>
                  </div>
                )}
                {scanned.map(s => (
                  <div key={s.id} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    padding: '8px 12px', borderRadius: 8,
                    background: s.status === 'PRESENT_LATE' ? '#fffbeb' : '#f0fdf4',
                    border: `1px solid ${s.status === 'PRESENT_LATE' ? '#fde68a' : '#bbf7d0'}`
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{
                        width: 28, height: 28, borderRadius: 6,
                        background: s.status === 'PRESENT_LATE' ? '#fde68a' : '#bbf7d0',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, fontSize: 11, color: s.status === 'PRESENT_LATE' ? '#92400e' : '#15803d'
                      }}>{s.name[0]}</div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 13 }}>{s.name}</div>
                        <div style={{ fontSize: 11, color: '#64748b' }}>{s.rollNumber}</div>
                      </div>
                    </div>
                    <span style={{
                      padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                      background: s.status === 'PRESENT_LATE' ? '#fef3c7' : '#dcfce7',
                      color: s.status === 'PRESENT_LATE' ? '#92400e' : '#15803d'
                    }}>
                      {s.status === 'PRESENT_LATE' ? '⏱ Late' : '✓ Present'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ENDED */}
        {phase === 'ended' && (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 16px' }} />
            <h2 style={{ fontFamily: 'DM Sans', fontWeight: 800, fontSize: 28, marginBottom: 8 }}>Session Complete!</h2>
            <p style={{ color: '#64748b', marginBottom: 32 }}>
              Attendance has been recorded.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'Present', value: scanned.filter(s => s.status === 'PRESENT').length, color: '#15803d', bg: '#dcfce7' },
                { label: 'Present (Late)', value: scanned.filter(s => s.status === 'PRESENT_LATE').length, color: '#d97706', bg: '#fef9c3' },
                { label: 'Scanned', value: scanned.length, color: '#2563eb', bg: '#dbeafe' },
              ].map(s => (
                <div key={s.label} style={{ textAlign: 'center', padding: '16px 28px', background: s.bg, borderRadius: 14 }}>
                  <div style={{ fontFamily: 'DM Sans', fontWeight: 800, fontSize: 32, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 13, color: s.color, marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12 }}>
              <button className="btn-secondary" onClick={() => {
                setPhase('setup')
                setScanned([])
                setWaitingList([])
                setLastScan(null)
                setSessionTime(0)
                setSessionId(null)
              }}>
                New Session
              </button>
              <button className="btn-primary" onClick={() => toast.success('Navigating to session summary…')}>
                Edit Attendance
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .scanner-overlay {
          display: none;
        }
      `}</style>
    </Layout>
  )
}
