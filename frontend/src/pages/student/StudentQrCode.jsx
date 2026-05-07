import { useState, useEffect } from 'react'
import { Layout, PageHeader } from '../../components/Layout'
import { Download, RefreshCw, QrCode, Printer } from 'lucide-react'
import { api, useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function StudentQrCode() {
  const [qrCode, setQrCode] = useState(null)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    fetchQrCode()
  }, [user])

  const fetchQrCode = async () => {
    if (!user?.id) {
      toast.error('User not authenticated')
      return
    }

    setLoading(true)
    try {
      const response = await api.get(`/students/${user.id}/qrcode`)
      setQrCode(response.data.qrCodeBase64)
      toast.success('QR code loaded')
    } catch (error) {
      toast.error('Failed to generate QR code: ' + (error.response?.data?.message || error.message))
      console.error('QR fetch error:', error)
    } finally {
      setLoading(false)
    }
  }

  const downloadQrCode = () => {
    if (!qrCode) return
    const link = document.createElement('a')
    link.href = `data:image/png;base64,${qrCode}`
    link.download = `${user.name}-qr-code.png`
    link.click()
    toast.success('QR code downloaded')
  }

  const printQrCode = () => {
    if (!qrCode) return
    const printWindow = window.open('', '', 'height=500,width=500')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>My QR Code</title>
          <style>
            body { display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; font-family: Arial; }
            .container { text-align: center; }
            img { max-width: 300px; margin: 20px 0; }
            h2 { margin: 20px 0 10px 0; }
            p { color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <h2>${user.name}</h2>
            <p>${user.rollNumber || ''}</p>
            <img src="data:image/png;base64,${qrCode}" />
            <p style="margin-top: 20px; font-size: 12px; color: #999;">Attendance QR Code</p>
          </div>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.print()
  }

  return (
    <Layout>
      <PageHeader
        title="My QR Code"
        subtitle="Use this QR code for attendance scanning"
        actions={
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn-secondary"
              onClick={fetchQrCode}
              disabled={loading}
              title="Refresh QR Code"
            >
              <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
            </button>
          </div>
        }
      />

      <div style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24
          }}
        >
          {/* QR Code Card */}
          <div className="card">
            <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 20 }}>
              My QR Code
            </h3>

            {loading ? (
              <div
                style={{
                  height: 340,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#f0f9ff',
                  borderRadius: 12,
                  border: '1px solid #bae6fd'
                }}
              >
                <div style={{ textAlign: 'center', color: '#0369a1' }}>
                  <RefreshCw size={32} style={{ animation: 'spin 1s linear infinite', margin: '0 auto' }} />
                  <p style={{ marginTop: 12, fontWeight: 600 }}>Generating QR Code...</p>
                </div>
              </div>
            ) : qrCode ? (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 16,
                  padding: 20,
                  background: '#f8fafc',
                  borderRadius: 12,
                  border: '1px solid #e2e8f0'
                }}
              >
                <img
                  src={`data:image/png;base64,${qrCode}`}
                  alt="Student QR Code"
                  style={{
                    width: 280,
                    height: 280,
                    border: '2px solid #0f172a',
                    borderRadius: 8,
                    padding: 8,
                    background: 'white'
                  }}
                />
                <p style={{ fontSize: 12, color: '#64748b', textAlign: 'center' }}>
                  Teachers will scan this code to mark your attendance
                </p>
              </div>
            ) : (
              <div
                style={{
                  height: 340,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#fee2e2',
                  borderRadius: 12,
                  border: '1px solid #fecaca'
                }}
              >
                <QrCode size={48} color="#dc2626" />
                <p style={{ marginTop: 12, color: '#dc2626', fontWeight: 600 }}>Failed to load QR code</p>
                <button
                  className="btn-primary"
                  onClick={fetchQrCode}
                  style={{ marginTop: 12 }}
                >
                  Try Again
                </button>
              </div>
            )}
          </div>

          {/* Info & Actions */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Student Info */}
            <div className="card">
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 16 }}>
                Student Information
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Name</div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{user?.name}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Roll Number</div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{user?.rollNumber || '-'}</div>
                </div>
                <div>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Email</div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{user?.email}</div>
                </div>
                {user?.year && (
                  <div>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Year</div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>Year {user.year}</div>
                  </div>
                )}
                {user?.department && (
                  <div>
                    <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Department</div>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>{user.department}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            <div className="card">
              <h3 style={{ fontFamily: 'DM Sans', fontWeight: 700, marginBottom: 16 }}>
                Actions
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <button
                  className="btn-primary"
                  onClick={downloadQrCode}
                  disabled={!qrCode}
                  style={{
                    justifyContent: 'center',
                    gap: 8,
                    opacity: qrCode ? 1 : 0.5,
                    pointerEvents: qrCode ? 'auto' : 'none'
                  }}
                >
                  <Download size={16} /> Download QR Code
                </button>
                <button
                  className="btn-secondary"
                  onClick={printQrCode}
                  disabled={!qrCode}
                  style={{
                    justifyContent: 'center',
                    gap: 8,
                    opacity: qrCode ? 1 : 0.5,
                    pointerEvents: qrCode ? 'auto' : 'none'
                  }}
                >
                  <Printer size={16} /> Print QR Code
                </button>
              </div>
            </div>

            {/* Tips */}
            <div
              style={{
                background: '#f0fdf4',
                border: '1px solid #bbf7d0',
                borderRadius: 12,
                padding: 16
              }}
            >
              <h4 style={{ color: '#15803d', fontWeight: 700, marginBottom: 8 }}>Tips</h4>
              <ul style={{ color: '#15803d', fontSize: 13, margin: 0, paddingLeft: 20, lineHeight: 1.8 }}>
                <li>Ensure your QR code is clearly visible during scanning</li>
                <li>Keep your device screen brightness high</li>
                <li>You can download and print it for reference</li>
                <li>Your QR code contains your student information</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </Layout>
  )
}
