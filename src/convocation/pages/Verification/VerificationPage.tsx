import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  CircleCheck,
  Eye,
  QrCode,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react'
import { Badge, ConvocationDetailDrawer, RegistrationNumberButton } from '../../components/common'
import { students } from '../../data/mockData'
import type { Student } from '../../types'
import { exportToCSV } from '../../utils'
import candidateScanImg from '../../assets/candidate-scan.png'

export function VerificationPage() {
  const [candidates, setCandidates] = useState<Student[]>(students)
  const [selectedId, setSelectedId] = useState<string>('EA2211003010801')
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [cameraActive, setCameraActive] = useState<boolean>(false)
  const [isScanning, setIsScanning] = useState<boolean>(false)
  const [matchScore, setMatchScore] = useState<number>(98.6)
  const [scanResult, setScanResult] = useState<'idle' | 'matched' | 'failed' | 'review'>('matched')
  const [livenessStatus, setLivenessStatus] = useState<'PASSED' | 'CHECKING' | 'FAILED'>('PASSED')
  const [isApproved, setIsApproved] = useState<boolean>(false)
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'warning' | 'info' | 'error' } | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const activeStudent = useMemo(
    () => candidates.find(c => c.id === selectedId) || candidates[0],
    [candidates, selectedId]
  )

  useEffect(() => {
    setIsApproved(false)
    setNotice(null)
  }, [selectedId])

  useEffect(() => {
    let isMounted = true
    if (cameraActive) {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ video: { width: 1280, height: 720, facingMode: 'user' } })
          .then(stream => {
            if (!isMounted) {
              stream.getTracks().forEach(t => t.stop())
              return
            }
            streamRef.current = stream
            if (videoRef.current) {
              videoRef.current.srcObject = stream
            }
          })
          .catch(() => {
            if (isMounted) {
              setNotice({
                message: 'Webcam not accessible or permission denied. Biometric terminal simulator is active.',
                type: 'info'
              })
              setCameraActive(false)
            }
          })
      }
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
    }
    return () => {
      isMounted = false
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
    }
  }, [cameraActive])

  const handleCaptureAndVerify = () => {
    setIsScanning(true)
    setIsApproved(false)
    setLivenessStatus('CHECKING')
    setNotice(null)
    setTimeout(() => {
      setIsScanning(false)
      setIsApproved(false)
      if (activeStudent.verification === 'Failed') {
        const score = 63.4
        setMatchScore(score)
        setScanResult('failed')
        setLivenessStatus('FAILED')
        setNotice({
          message: `Biometric match score (${score}%) is below 85.0% threshold. Anti-spoofing alert triggered for ${activeStudent.name}.`,
          type: 'warning'
        })
      } else {
        const calculated = +(97.2 + Math.random() * 2.4).toFixed(1)
        setMatchScore(calculated)
        setScanResult('matched')
        setLivenessStatus('PASSED')
        setNotice({
          message: `Biometric match confirmed (${calculated}%) via NEC IDVS for ${activeStudent.name}. Please click Approve to complete verification.`,
          type: 'success'
        })
      }
    }, 1100)
  }

  const handleApprove = () => {
    setIsApproved(true)
    setCandidates(prev => prev.map(s => s.id === activeStudent.id ? { ...s, verification: 'Verified' } : s))
    setScanResult('matched')
    setNotice({
      message: `${activeStudent.name} (${activeStudent.id}) marked as Verified & Approved.`,
      type: 'success'
    })
  }

  const handleQrFallback = () => {
    setIsApproved(true)
    setCandidates(prev => prev.map(s => s.id === activeStudent.id ? { ...s, verification: 'Verified', tag: 'Issued' } : s))
    setNotice({
      message: `Signed single-use QR Fallback Pass generated and sent to ${activeStudent.email}.`,
      type: 'info'
    })
  }

  const handleFlagReview = () => {
    setIsApproved(false)
    setCandidates(prev => prev.map(s => s.id === activeStudent.id ? { ...s, verification: 'Failed' } : s))
    setScanResult('review')
    setNotice({
      message: `${activeStudent.name} routed to Supervisor Manual Review Desk #01.`,
      type: 'warning'
    })
  }

  const handleResetScan = () => {
    setScanResult('idle')
    setMatchScore(98.4)
    setLivenessStatus('PASSED')
    setIsApproved(false)
    setNotice(null)
  }

  const toggleTestSimulation = () => {
    setIsApproved(false)
    if (scanResult === 'failed') {
      setScanResult('matched')
      setMatchScore(98.6)
      setLivenessStatus('PASSED')
      setNotice({ message: 'Simulating optimal match test candidate. Ready for approval.', type: 'info' })
    } else {
      setScanResult('failed')
      setMatchScore(62.8)
      setLivenessStatus('FAILED')
      setNotice({ message: 'Simulating mismatch test candidate.', type: 'warning' })
    }
  }

  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Registration Numer',
      'Candidate Name',
      'Department',
      'Fee Payment',
      'Verification Status',
      'Seat Assignment',
      'Tag Status',
    ]
    const rows = candidates.map((s, idx) => [
      idx + 1,
      s.id,
      s.name,
      s.department,
      s.payment,
      s.verification,
      s.seat,
      s.tag,
    ])
    exportToCSV(`srm_biometric_verification_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
  }

  useEffect(() => {
    const handleToggle = () => {
      setCameraActive((prev) => !prev)
    }
    const onExport = () => handleExportCSV()

    window.addEventListener('admin-convocation-toggle-camera', handleToggle)
    window.addEventListener('admin-convocation-export', onExport)
    return () => {
      window.removeEventListener('admin-convocation-toggle-camera', handleToggle)
      window.removeEventListener('admin-convocation-export', onExport)
    }
  }, [candidates])

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent('admin-convocation-camera-status', {
        detail: { active: cameraActive },
      })
    )
  }, [cameraActive])

  return (
    <div className="page verification-page">
      <section className="verification-workspace panel">
        <div className="verification-grid">
          {/* Left Column: Biometric Camera Viewfinder */}
          <div className="viewfinder-panel">
            <div className="viewfinder-topbar">
              <div className="stream-badge">
                <span className={`stream-dot ${cameraActive ? 'live' : 'sim'}`} />
                <div>
                  <strong>{cameraActive ? 'Live Camera Feed' : 'Biometric Terminal Viewfinder'}</strong>
                  <small>{cameraActive ? 'Webcam 1080p @ 30fps · Hardware accelerated' : 'Logitech Brio 4K · Desk 03 Input'}</small>
                </div>
              </div>
              <div className="viewfinder-chips">
                <span><Sparkles /> NEC IDVS 4.2</span>
                <span>Threshold: 85%</span>
              </div>
            </div>

            <div className="viewfinder-frame">
              {cameraActive ? (
                <video ref={videoRef} autoPlay playsInline muted className="camera-video" />
              ) : (
                <div className="biometric-simulated-screen">
                  <img
                    src={activeStudent.photoUrl || candidateScanImg}
                    alt="Biometric Candidate Stream"
                    className="scanner-candidate-img"
                  />
                  <div className="scanner-lens-vignette" />
                  <div className="screen-grid" />
                  <div className="biometric-face-mesh">
                    <svg viewBox="0 0 280 340" className="mesh-svg">
                      <path d="M 140 40 C 90 40 65 85 65 145 C 65 220 95 285 140 305 C 185 285 215 220 215 145 C 215 85 190 40 140 40 Z" fill="none" stroke="rgba(23,119,229,0.3)" strokeWidth="1.5" strokeDasharray="4 4" />
                      <path d="M 140 55 C 100 55 80 95 80 145 C 80 210 105 270 140 290 C 175 270 200 210 200 145 C 200 95 180 55 140 55 Z" fill="rgba(23,119,229,0.05)" stroke="rgba(23,184,229,0.5)" strokeWidth="1.2" />
                      <g stroke="rgba(23,184,229,0.22)" strokeWidth="1">
                        <line x1="140" y1="55" x2="110" y2="105" /><line x1="140" y1="55" x2="170" y2="105" />
                        <line x1="110" y1="105" x2="170" y2="105" /><line x1="110" y1="105" x2="110" y2="155" />
                        <line x1="170" y1="105" x2="170" y2="155" /><line x1="110" y1="155" x2="140" y2="195" />
                        <line x1="170" y1="155" x2="140" y2="195" /><line x1="140" y1="195" x2="140" y2="245" />
                        <line x1="110" y1="155" x2="115" y2="245" /><line x1="170" y1="155" x2="165" y2="245" />
                        <line x1="115" y1="245" x2="140" y2="245" /><line x1="165" y1="245" x2="140" y2="245" />
                        <line x1="115" y1="245" x2="140" y2="290" /><line x1="165" y1="245" x2="140" y2="290" />
                      </g>
                      <path d="M 95 145 Q 110 135 125 145 Q 110 152 95 145 Z" fill="none" stroke="#2dd4bf" strokeWidth="1.5" />
                      <circle cx="110" cy="144" r="3" fill="#2dd4bf" />
                      <path d="M 155 145 Q 170 135 185 145 Q 170 152 155 145 Z" fill="none" stroke="#2dd4bf" strokeWidth="1.5" />
                      <circle cx="170" cy="144" r="3" fill="#2dd4bf" />
                      <path d="M 92 130 Q 110 125 128 132" fill="none" stroke="rgba(45,212,191,0.6)" strokeWidth="2" strokeLinecap="round" />
                      <path d="M 152 132 Q 170 125 188 130" fill="none" stroke="rgba(45,212,191,0.6)" strokeWidth="2" strokeLinecap="round" />
                      <path d="M 140 142 L 136 185 L 144 185 Z" fill="none" stroke="#2dd4bf" strokeWidth="1.5" />
                      <path d="M 120 225 Q 140 238 160 225 Q 140 234 120 225 Z" fill="none" stroke="#2dd4bf" strokeWidth="1.5" />
                      <g fill="#38bdf8">
                        <circle cx="110" cy="105" r="3" /><circle cx="170" cy="105" r="3" />
                        <circle cx="110" cy="155" r="3" /><circle cx="170" cy="155" r="3" />
                        <circle cx="140" cy="195" r="3.5" fill="#22c55e" />
                        <circle cx="115" cy="245" r="3" /><circle cx="165" cy="245" r="3" />
                        <circle cx="140" cy="290" r="3.5" fill="#38bdf8" />
                      </g>
                    </svg>
                  </div>
                </div>
              )}

              {/* HUD Graphics Overlay */}
              <div className="viewfinder-hud">
                <span className="hud-bracket top-l" />
                <span className="hud-bracket top-r" />
                <span className="hud-bracket bot-l" />
                <span className="hud-bracket bot-r" />

                <div className={`hud-oval-guide ${isScanning ? 'scanning' : scanResult === 'matched' ? 'matched' : scanResult === 'failed' ? 'failed' : ''}`}>
                  <span className="guide-reticle hor" />
                  <span className="guide-reticle ver" />
                </div>

                {isScanning && <div className="hud-scan-beam" />}

                <div className="hud-telemetry-pill top">
                  <span className="live-indicator" />
                  <span>{isScanning ? 'EXTRACTING BIOMETRICS...' : scanResult === 'matched' ? 'FACE LOCKED · 128 VECTORS' : 'ALIGN FACE IN GUIDES'}</span>
                </div>

                <div className="hud-telemetry-pill bottom">
                  <span>LIVENESS: <b className={livenessStatus === 'PASSED' ? 'green-text' : 'orange-text'}>{livenessStatus}</b></span>
                  <span>LIGHTING: <b>OPTIMAL</b></span>
                  <span>CONFIDENCE: <b>{matchScore}%</b></span>
                </div>
              </div>
            </div>

            {/* Controls Bar */}
            <div className="viewfinder-actions">
              <button className="primary scan-button" disabled={isScanning} onClick={handleCaptureAndVerify}>
                <Camera size={16} /> {isScanning ? 'Verifying Vectors...' : 'Capture & Verify Face'}
              </button>
              <button className="secondary" onClick={handleResetScan}>
                <RefreshCw size={14} /> Re-scan
              </button>
              <button className="secondary" onClick={toggleTestSimulation} title="Toggle between matched and failed simulation test cases">
                <SlidersHorizontal size={14} /> {scanResult === 'failed' ? 'Simulate Match' : 'Simulate Fail'}
              </button>
            </div>
          </div>

          {/* Right Column: Comparison Dossier */}
          <div className="dossier-panel">
            <div className="dossier-top">
              <div>
                <h3>Candidate Comparison Dossier</h3>
                <p>Registry record versus live camera capture</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <select
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                  style={{
                    height: '28px',
                    fontSize: '11.5px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    padding: '0 8px',
                    background: '#fff',
                    color: '#374151',
                    cursor: 'pointer',
                  }}
                  title="Select Candidate to Inspect"
                >
                  {candidates.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.id})
                    </option>
                  ))}
                </select>
                <Badge tone={activeStudent.payment === 'Paid' ? 'success' : 'warning'}>{activeStudent.payment}</Badge>
              </div>
            </div>

            {notice && (
              <div className={`notice-box ${notice.type}`}>
                {notice.type === 'success' ? <CircleCheck size={16} /> : notice.type === 'warning' ? <AlertTriangle size={16} /> : <Eye size={16} />}
                <span>{notice.message}</span>
                <button onClick={() => setNotice(null)}><X size={13} /></button>
              </div>
            )}

            {/* Photos Side by Side */}
            <div className="photo-comparison-grid">
              <div className="comparison-card">
                <span className="source-label">College Photo On File</span>
                <div className="avatar-frame official">
                  {activeStudent.photoUrl ? (
                    <img src={activeStudent.photoUrl} alt={activeStudent.name} className="candidate-thumb" />
                  ) : (
                    <span>{activeStudent.avatar}</span>
                  )}
                  <div className="stamp"><ShieldCheck size={12} /> Registry DB</div>
                </div>
                <div className="student-caption">
                  <strong>{activeStudent.name}</strong>
                  <RegistrationNumberButton value={activeStudent.registrationNumber || activeStudent.id} onClick={() => setSelectedStudent(activeStudent)} />
                  <button
                    type="button"
                    onClick={() => setSelectedStudent(activeStudent)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      marginTop: '4px',
                      color: '#176fe5',
                      fontSize: '11px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    View Details
                  </button>
                </div>
              </div>

              <div className="score-connector">
                <div className={`score-circle ${matchScore >= 85 ? 'high' : 'low'}`}>
                  <strong>{matchScore}%</strong>
                  <small>MATCH</small>
                </div>
              </div>

              <div className="comparison-card">
                <span className="source-label">Live Camera Capture</span>
                <div className={`avatar-frame live ${scanResult === 'matched' ? 'border-success' : scanResult === 'failed' ? 'border-danger' : ''}`}>
                  {activeStudent.photoUrl ? (
                    <img src={activeStudent.photoUrl} alt={activeStudent.name} className="candidate-thumb" />
                  ) : (
                    <span>{activeStudent.avatar}</span>
                  )}
                  <div className={`stamp ${scanResult === 'matched' ? 'stamp-success' : scanResult === 'failed' ? 'stamp-danger' : 'stamp-neutral'}`}>
                    <Camera size={10} /> {scanResult === 'matched' ? 'VERIFIED' : scanResult === 'failed' ? 'MISMATCH' : 'LIVE'}
                  </div>
                </div>
                <div className="student-caption">
                  <strong>Desk #03 Snapshot</strong>
                  <small>Captured just now</small>
                </div>
              </div>
            </div>

            {/* Verification Checkpoints */}
            <div className="checkpoints-list">
              <div className="checkpoint-row">
                <div className="check-left">
                  <span className={`check-badge ${matchScore >= 85 ? 'success' : 'danger'}`}>
                    {matchScore >= 85 ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                  </span>
                  <div>
                    <strong>NEC IDVS Facial Match</strong>
                    <small>Biometric vector cosine similarity &ge; 85%</small>
                  </div>
                </div>
                <b>{matchScore}%</b>
              </div>

              <div className="checkpoint-row">
                <div className="check-left">
                  <span className={`check-badge ${livenessStatus === 'PASSED' ? 'success' : 'warning'}`}>
                    {livenessStatus === 'PASSED' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                  </span>
                  <div>
                    <strong>3D Liveness Detection</strong>
                    <small>Anti-spoofing micro-expression & depth check</small>
                  </div>
                </div>
                <span className={`badge ${livenessStatus === 'PASSED' ? 'success' : 'warning'}`}>{livenessStatus}</span>
              </div>

              <div className="checkpoint-row">
                <div className="check-left">
                  <span className="check-badge success"><CheckCircle2 size={15} /></span>
                  <div>
                    <strong>Hall & Seat Allocation</strong>
                    <small>{activeStudent.department} · {activeStudent.seat}</small>
                  </div>
                </div>
                <span className="badge info">{activeStudent.seat}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="decision-bar">
              <button 
                className={`primary approve-btn ${isApproved ? 'is-approved' : ''}`}
                disabled={isScanning || isApproved || scanResult !== 'matched'}
                onClick={handleApprove}
              >
                <Check size={16} /> {isApproved ? 'Approved' : 'Approve'}
              </button>
              <div className="fallback-buttons">
                <button className="secondary" onClick={handleQrFallback}>
                  <QrCode size={15} /> Issue QR Pass
                </button>
                <button className="secondary danger-text" onClick={handleFlagReview}>
                  <AlertTriangle size={15} /> Manual Review
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ConvocationDetailDrawer
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        student={selectedStudent}
      />
    </div>
  )
}

export default VerificationPage
