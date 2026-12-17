import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Armchair,
  Check,
  CheckCircle2,
  CircleCheck,
  DoorOpen,
  Download,
  Radio,
  RotateCcw,
  ScanLine,
  Search,
  ShieldAlert,
  Tag,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { Badge } from '../../components/common'
import { students } from '../../data/mockData'
import type { Student } from '../../types'
import { exportToCSV, formatSeatNumber, isSeatNotApplicable } from '../../utils'

// --- ENTRY MANAGEMENT PAGE ---

type EntryRecord = {
  id: string
  studentId: string
  studentName: string
  department: string
  seat: string
  gate: string
  admittedAt: string
  tagNumber: string
}

type DuplicateAlert = {
  id: string
  studentId: string
  studentName: string
  attemptedGate: string
  attemptedAt: string
  firstAdmission: {
    gate: string
    time: string
  }
}

const initialEntries: EntryRecord[] = [
  {
    id: 'ent-1',
    studentId: 'EA2211003010802',
    studentName: 'Ananya Sharma',
    department: 'Computer Science',
    seat: 'UB-2 · H-201 · A12',
    gate: 'Gate 2 · Dr. T.P. Ganesan Main Gate',
    admittedAt: 'Today, 10:14 AM',
    tagNumber: 'TAG-2026-0123',
  },
  {
    id: 'ent-2',
    studentId: 'EA2211003010804',
    studentName: 'Rahul Verma',
    department: 'Information Technology',
    seat: 'UB-4 · H-401 · A02',
    gate: 'Gate 1 · Main Auditorium North',
    admittedAt: 'Today, 10:22 AM',
    tagNumber: 'TAG-2026-0526',
  },
]

const initialAlerts: DuplicateAlert[] = [
  {
    id: 'alt-1',
    studentId: 'EA2211003010802',
    studentName: 'Ananya Sharma',
    attemptedGate: 'Gate 3 · Tech Park East Entrance',
    attemptedAt: 'Today, 10:35 AM',
    firstAdmission: {
      gate: 'Gate 2 · Dr. T.P. Ganesan Main Gate',
      time: '10:14 AM',
    },
  },
]

export function EntryManagementPage() {
  const [tab, setTab] = useState<'scanner' | 'manifest' | 'alerts'>('scanner')
  const [entries, setEntries] = useState<EntryRecord[]>(initialEntries)
  const [alerts, setAlerts] = useState<DuplicateAlert[]>(initialAlerts)
  const [selectedGate, setSelectedGate] = useState('Gate 2 · Dr. T.P. Ganesan Main Gate')
  const [scanInput, setScanInput] = useState('')
  const [lastScanResult, setLastScanResult] = useState<{
    status: 'IDLE' | 'GRANTED' | 'DUPLICATE' | 'UNTAGGED' | 'NOT_FOUND'
    candidate?: Student
    message?: string
    priorEntry?: { gate: string; time: string }
  }>({
    status: 'IDLE',
  })
  const [search, setSearch] = useState('')
  const [manifestFilter, setManifestFilter] = useState<'ALL' | 'INSIDE' | 'OUTSIDE' | 'UNTAGGED'>('ALL')
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'info' | 'warning' | 'error' } | null>(null)

  const handleProcessScan = (rawScan: string) => {
    const query = rawScan.trim().toUpperCase()
    if (!query) return

    // Find student by ID or tag code
    const candidate = students.find(s => {
      const tagCode = `TAG-2026-${s.id.slice(-4)}`
      return s.id.toUpperCase() === query ||
             tagCode.toUpperCase() === query ||
             query.includes(s.id.toUpperCase())
    })

    if (!candidate) {
      setLastScanResult({
        status: 'NOT_FOUND',
        message: `Candidate barcode '${query}' not recognized in convocation database.`,
      })
      setNotice({ message: `Unrecognized credential scan: ${query}`, type: 'error' })
      setScanInput('')
      return
    }

    // Check if candidate already admitted
    const existing = entries.find(e => e.studentId === candidate.id)
    if (existing) {
      const alertItem: DuplicateAlert = {
        id: `alt-${Date.now()}`,
        studentId: candidate.id,
        studentName: candidate.name,
        attemptedGate: selectedGate,
        attemptedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        firstAdmission: {
          gate: existing.gate,
          time: existing.admittedAt,
        },
      }
      setAlerts(prev => [alertItem, ...prev])
      setLastScanResult({
        status: 'DUPLICATE',
        candidate,
        message: `DUPLICATE SCAN DETECTED! ${candidate.name} was already admitted at ${existing.admittedAt} via ${existing.gate}.`,
        priorEntry: { gate: existing.gate, time: existing.admittedAt },
      })
      setNotice({
        message: `SECURITY ALERT: Duplicate scan intercepted for ${candidate.name}. Turnstile locked.`,
        type: 'warning',
      })
      setScanInput('')
      return
    }

    // Check if tag is issued
    if (candidate.tag !== 'Issued') {
      setLastScanResult({
        status: 'UNTAGGED',
        candidate,
        message: `ADMISSION DENIED: ${candidate.name} has not collected physical RFID lanyard tag. Direct to Credentialing Desk.`,
      })
      setNotice({
        message: `${candidate.name} has not received an issued tag. Entry barred.`,
        type: 'warning',
      })
      setScanInput('')
      return
    }

    // Admission Granted!
    const newEntry: EntryRecord = {
      id: `ent-${Date.now()}`,
      studentId: candidate.id,
      studentName: candidate.name,
      department: candidate.department,
      seat: candidate.seat,
      gate: selectedGate,
      admittedAt: `Today, ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      tagNumber: `TAG-2026-${candidate.id.slice(-4)}`,
    }

    setEntries(prev => [newEntry, ...prev])
    setLastScanResult({
      status: 'GRANTED',
      candidate,
      message: `ACCESS GRANTED! Welcome ${candidate.name}. Turnstile 02 unlocked. Proceed to ${candidate.seat}.`,
    })
    setNotice({
      message: `Access Granted: ${candidate.name} admitted at ${selectedGate}.`,
      type: 'success',
    })
    setScanInput('')
  }

  const handleManualAdmit = (student: Student) => {
    handleProcessScan(student.id)
  }

  const handleRevokeEntry = (studentId: string) => {
    setEntries(prev => prev.filter(e => e.studentId !== studentId))
    setNotice({ message: `Entry record cancelled for candidate ${studentId}.`, type: 'info' })
  }

  const filteredManifest = useMemo(() => {
    return students.filter(s => {
      const isInside = entries.some(e => e.studentId === s.id)
      const matchesSearch = `${s.name} ${s.id} ${s.department} ${s.seat}`.toLowerCase().includes(search.toLowerCase())
      if (!matchesSearch) return false

      if (manifestFilter === 'ALL') return true
      if (manifestFilter === 'INSIDE') return isInside
      if (manifestFilter === 'OUTSIDE') return !isInside && s.tag === 'Issued'
      if (manifestFilter === 'UNTAGGED') return s.tag !== 'Issued'
      return true
    })
  }, [entries, search, manifestFilter])

  const handleExportCSV = () => {
    if (tab === 'alerts') {
      const headers = [
        'S.No.',
        'Alert ID',
        'Student Name',
        'Registration Number',
        'Attempted Gate',
        'Attempted At',
        'First Admission Gate',
        'First Admission Time',
      ]
      const rows = alerts.map((a, idx) => [
        idx + 1,
        a.id,
        a.studentName,
        a.studentId,
        a.attemptedGate,
        a.attemptedAt,
        a.firstAdmission.gate,
        a.firstAdmission.time,
      ])
      exportToCSV(`srm_gate_security_alerts_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else if (tab === 'manifest') {
      const headers = [
        'S.No.',
        'Registration Number',
        'Student Name',
        'Department',
        'Seat Allocation',
        'Tag Status',
        'Admission Status',
        'Gate Admitted',
        'Admitted At',
        'Tag Serial',
      ]
      const rows = filteredManifest.map((s, idx) => {
        const entry = entries.find(e => e.studentId === s.id)
        return [
          idx + 1,
          s.id,
          s.name,
          s.department,
          s.seat,
          s.tag,
          entry ? 'Admitted (Inside)' : 'Not Admitted',
          entry ? entry.gate : '—',
          entry ? entry.admittedAt : '—',
          entry ? entry.tagNumber : '—',
        ]
      })
      exportToCSV(`srm_entry_manifest_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else {
      const headers = [
        'S.No.',
        'Entry ID',
        'Student Name',
        'Registration Number',
        'Department',
        'Seat Allocation',
        'Gate',
        'Admitted At',
        'Tag Serial',
      ]
      const rows = entries.map((e, idx) => [
        idx + 1,
        e.id,
        e.studentName,
        e.studentId,
        e.department,
        e.seat,
        e.gate,
        e.admittedAt,
        e.tagNumber,
      ])
      exportToCSV(`srm_turnstile_admissions_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    }
  }

  return (
    <div className="page entry-page">
      <section className="welcome">
        <div>
          <span className="section-kicker">CAMPUS TRUST · ACCESS CONTROL & TURNSTILES</span>
          <h2>Entry Management & Gate Checkpoints</h2>
          <p>Scan physical admission credentials, enforce single-entry constraints, and intercept duplicate gate scans.</p>
        </div>
        <div className="welcome-actions">
          <span className="desk-status-pill"><i /> Turnstiles Synced</span>
          <button
            className="primary"
            onClick={() => {
              setTab('scanner')
              handleProcessScan('EA2211003010801')
            }}
          >
            <ScanLine size={16} /> Scan Test Candidate
          </button>
        </div>
      </section>

      {/* METRICS */}
      <section className="entry-metrics">
        <article>
          <span className="metric-icon allocated"><UserCheck size={22} /></span>
          <p>
            <small>Students Entered</small>
            <strong>{1847 + entries.length - 2}</strong>
            <em>36.9% of eligible candidates</em>
          </p>
        </article>
        <article>
          <span className="metric-icon available"><Radio size={22} /></span>
          <p>
            <small>Waiting to Enter</small>
            <strong>1,397</strong>
            <em>Tagged candidates outside</em>
          </p>
        </article>
        <article>
          <span className="metric-icon blocked"><ShieldAlert size={22} /></span>
          <p>
            <small>Duplicate Scans Blocked</small>
            <strong>{7 + alerts.length - 1}</strong>
            <em>Replay attempts intercepted</em>
          </p>
        </article>
        <article>
          <span className="metric-icon purple"><DoorOpen size={22} /></span>
          <p>
            <small>Active Gate Checkpoints</small>
            <strong>4 Gates</strong>
            <em>All RFID optical gates online</em>
          </p>
        </article>
      </section>

      {/* NOTICES */}
      {notice && (
        <div className={`entry-notice ${notice.type}`}>
          {notice.type === 'success' ? <CircleCheck size={18} /> : notice.type === 'warning' ? <ShieldAlert size={18} /> : notice.type === 'error' ? <AlertTriangle size={18} /> : <CircleCheck size={18} />}
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)}><X size={15} /></button>
        </div>
      )}

      {/* WORKSPACE */}
      <section className="entry-workspace panel">
        <div className="entry-tabbar">
          <div className="tab-group">
            <button
              className={`tab-btn ${tab === 'scanner' ? 'active' : ''}`}
              onClick={() => setTab('scanner')}
            >
              <ScanLine size={16} /> Live Gate Scanner & Turnstile
            </button>
            <button
              className={`tab-btn ${tab === 'manifest' ? 'active' : ''}`}
              onClick={() => setTab('manifest')}
            >
              <Users size={16} /> Entry Manifest & Attendance ({entries.length} Admitted)
            </button>
            <button
              className={`tab-btn ${tab === 'alerts' ? 'active' : ''}`}
              onClick={() => setTab('alerts')}
            >
              <ShieldAlert size={16} /> Security Alerts & Duplicate Log ({alerts.length})
            </button>
          </div>
          <button
            className="secondary export-btn"
            onClick={handleExportCSV}
            type="button"
          >
            <Download size={14} /> Export Entry Manifest
          </button>
        </div>

        {/* TAB 1: LIVE SCANNER */}
        {tab === 'scanner' && (
          <div className="tab-content scanner-content">
            <div className="scanner-grid">
              {/* SCANNER CONTROLS */}
              <div className="scanner-controls-panel">
                <div className="scanner-head-bar">
                  <div>
                    <h3>Gate Turnstile Optical Terminal</h3>
                    <p>Optical Barcode Scanner & High-Frequency RFID Turnstile Reader</p>
                  </div>
                  <span className="online-pill"><i /> Gate Online</span>
                </div>

                <div className="gate-selector-wrap">
                  <label>Active Gate Checkpoint</label>
                  <select value={selectedGate} onChange={e => setSelectedGate(e.target.value)}>
                    <option>Gate 1 · Main Auditorium North</option>
                    <option>Gate 2 · Dr. T.P. Ganesan Main Gate</option>
                    <option>Gate 3 · Tech Park East Entrance</option>
                    <option>Gate 4 · VIP & Faculty Access Gate</option>
                  </select>
                </div>

                <form
                  className="scanner-form"
                  onSubmit={e => {
                    e.preventDefault()
                    handleProcessScan(scanInput)
                  }}
                >
                  <label>Scan Lanyard Barcode or Enter Registration ID</label>
                  <div className="scan-input-wrap">
                    <ScanLine size={18} />
                    <input
                      autoFocus
                      value={scanInput}
                      onChange={e => setScanInput(e.target.value)}
                      placeholder="e.g. EA2211003010801 or CT26|...|"
                    />
                    <button type="submit" className="primary scan-submit-btn">
                      Verify & Admit
                    </button>
                  </div>
                </form>

                {/* FAST TEST CANDIDATE SHORTCUTS */}
                <div className="quick-test-scenarios">
                  <span className="scenarios-label">Simulate Hardware Scan Events:</span>
                  <div className="scenario-buttons">
                    <button
                      type="button"
                      className="scenario-btn green-btn"
                      onClick={() => handleProcessScan('EA2211003010801')}
                    >
                      <Check size={14} /> Scan Karthik Raman (Valid Tag)
                    </button>
                    <button
                      type="button"
                      className="scenario-btn red-btn"
                      onClick={() => handleProcessScan('EA2211003010802')}
                    >
                      <ShieldAlert size={14} /> Test Duplicate Scan (Ananya Sharma)
                    </button>
                    <button
                      type="button"
                      className="scenario-btn orange-btn"
                      onClick={() => handleProcessScan('EA2211003010803')}
                    >
                      <AlertTriangle size={14} /> Test Untagged (Priya Nair)
                    </button>
                  </div>
                </div>

                {/* FLOW TELEMETRY */}
                <div className="gate-telemetry-box">
                  <div>
                    <small>Gate Throughput</small>
                    <strong>12 / min</strong>
                  </div>
                  <div>
                    <small>Admitted this Session</small>
                    <strong>482 Candidates</strong>
                  </div>
                  <div>
                    <small>Average Scan Latency</small>
                    <strong>0.8s</strong>
                  </div>
                </div>
              </div>

              {/* SCANNER DISPLAY (TURNSTILE SCREEN) */}
              <div className="turnstile-screen-panel">
                <div className="turnstile-screen-header">
                  <span>Turnstile Gate Feedback Terminal</span>
                  <Badge tone={lastScanResult.status === 'GRANTED' ? 'success' : lastScanResult.status === 'DUPLICATE' ? 'danger' : 'neutral'}>
                    {lastScanResult.status === 'GRANTED' ? 'TURNSTILE UNLOCKED' : lastScanResult.status === 'DUPLICATE' ? 'TURNSTILE LOCKED' : 'STANDBY'}
                  </Badge>
                </div>

                {lastScanResult.status === 'IDLE' && (
                  <div className="turnstile-idle-card">
                    <ScanLine size={48} className="idle-scan-icon" />
                    <h3>Ready for Next Candidate</h3>
                    <p>Hold physical lanyard pass barcode in front of the scanner glass or tap RFID chip.</p>
                    <span className="sensor-ready-badge"><i /> Laser Sensor Active</span>
                  </div>
                )}

                {lastScanResult.status === 'GRANTED' && lastScanResult.candidate && (
                  <div className="turnstile-result-card access-granted">
                    <div className="result-banner granted-banner">
                      <CheckCircle2 size={24} />
                      <div>
                        <h3>ACCESS GRANTED</h3>
                        <p>Turnstile Unlocked · Welcome to Convocation 2026</p>
                      </div>
                    </div>

                    <div className="turnstile-candidate-body">
                      {lastScanResult.candidate.photoUrl ? (
                        <img src={lastScanResult.candidate.photoUrl} alt={lastScanResult.candidate.name} className="turnstile-photo" />
                      ) : (
                        <div className="turnstile-avatar">{lastScanResult.candidate.avatar}</div>
                      )}
                      <div className="turnstile-cand-details">
                        <h4>{lastScanResult.candidate.name}</h4>
                        <p className="cand-reg">{lastScanResult.candidate.id}</p>
                        <p className="cand-dept">{lastScanResult.candidate.department}</p>
                        <span className="tag-verified-pill"><Check size={12} /> Tag Verified</span>
                      </div>
                    </div>

                    <div className="turnstile-seat-banner">
                      <span className="seat-heading">ASSIGNED CONVOCATION SEAT</span>
                      <strong>{lastScanResult.candidate.seat}</strong>
                      <small>Follow Floor 1 signage to Sir Visvesvaraya Hall</small>
                    </div>

                    <div className="turnstile-timestamp">
                      <span>Gate: {selectedGate}</span>
                      <span>Admitted: Just now</span>
                    </div>
                  </div>
                )}

                {lastScanResult.status === 'DUPLICATE' && lastScanResult.candidate && (
                  <div className="turnstile-result-card access-denied duplicate-alert-card">
                    <div className="result-banner denied-banner">
                      <ShieldAlert size={26} />
                      <div>
                        <h3>ACCESS DENIED · DUPLICATE SCAN</h3>
                        <p>Turnstile Locked · Security Alert Triggered</p>
                      </div>
                    </div>

                    <div className="turnstile-candidate-body">
                      {lastScanResult.candidate.photoUrl ? (
                        <img src={lastScanResult.candidate.photoUrl} alt={lastScanResult.candidate.name} className="turnstile-photo" />
                      ) : (
                        <div className="turnstile-avatar">{lastScanResult.candidate.avatar}</div>
                      )}
                      <div className="turnstile-cand-details">
                        <h4>{lastScanResult.candidate.name}</h4>
                        <p className="cand-reg">{lastScanResult.candidate.id}</p>
                        <p className="cand-dept">{lastScanResult.candidate.department}</p>
                        <span className="alert-flag-pill"><ShieldAlert size={12} /> Replay Attempt Intercepted</span>
                      </div>
                    </div>

                    <div className="duplicate-details-box">
                      <span className="dup-title">PRIOR ADMISSION RECORD</span>
                      <p>
                        This candidate was already admitted at <strong>{lastScanResult.priorEntry?.time || '10:14 AM'}</strong> through <strong>{lastScanResult.priorEntry?.gate || 'Gate 2'}</strong>.
                      </p>
                      <small>Physical badges are strictly non-transferable and single-use for gate entry.</small>
                    </div>

                    <button
                      className="primary security-override-btn"
                      onClick={() => setNotice({ message: 'Incident flagged for Supervisor Review Desk #01.', type: 'info' })}
                    >
                      <ShieldAlert size={14} /> Escalate to Gate Security Supervisor
                    </button>
                  </div>
                )}

                {lastScanResult.status === 'UNTAGGED' && lastScanResult.candidate && (
                  <div className="turnstile-result-card access-denied untagged-alert-card">
                    <div className="result-banner warning-banner">
                      <AlertTriangle size={26} />
                      <div>
                        <h3>ACCESS DENIED · UNTAGGED</h3>
                        <p>Turnstile Locked · Physical Tag Required</p>
                      </div>
                    </div>

                    <div className="turnstile-candidate-body">
                      <div className="turnstile-avatar orange-avatar">{lastScanResult.candidate.avatar}</div>
                      <div className="turnstile-cand-details">
                        <h4>{lastScanResult.candidate.name}</h4>
                        <p className="cand-reg">{lastScanResult.candidate.id}</p>
                        <p className="cand-dept">{lastScanResult.candidate.department}</p>
                      </div>
                    </div>

                    <div className="duplicate-details-box">
                      <span className="dup-title">MISSING CREDENTIAL</span>
                      <p>
                        Candidate has not received an authorized physical RFID lanyard tag.
                      </p>
                      <small>Please direct candidate to <strong>Credentialing Desk #02</strong> for verification & badge printing.</small>
                    </div>
                  </div>
                )}

                {lastScanResult.status === 'NOT_FOUND' && (
                  <div className="turnstile-result-card access-denied">
                    <div className="result-banner denied-banner">
                      <X size={26} />
                      <div>
                        <h3>INVALID CREDENTIAL</h3>
                        <p>Barcode not found in convocation database</p>
                      </div>
                    </div>
                    <div className="duplicate-details-box">
                      <p>{lastScanResult.message}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: MANIFEST & ATTENDANCE */}
        {tab === 'manifest' && (
          <div className="tab-content">
            <div className="entry-toolbar">
              <label className="entry-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search admitted candidates by name, reg number, department or seat..."
                />
              </label>
              <div className="filter-chips">
                {(['ALL', 'INSIDE', 'OUTSIDE', 'UNTAGGED'] as const).map(chip => (
                  <button
                    key={chip}
                    className={`filter-chip ${manifestFilter === chip ? 'active' : ''}`}
                    onClick={() => setManifestFilter(chip)}
                  >
                    {chip === 'ALL' ? 'All Candidates' : chip === 'INSIDE' ? 'Inside / Admitted' : chip === 'OUTSIDE' ? 'Outside / Waiting' : 'Untagged'}
                  </button>
                ))}
              </div>
            </div>

            <div className="entry-table-scroll">
              <table className="entry-table">
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Candidate</th>
                    <th>Department</th>
                    <th>Tag Serial</th>
                    <th>Allocated Seat</th>
                    <th>Admission Status</th>
                    <th>Gate Checkpoint</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredManifest.map((s, idx) => {
                    const entry = entries.find(e => e.studentId === s.id)
                    const isInside = !!entry

                    return (
                      <tr key={s.id} className={isInside ? 'highlight-row' : ''}>
                        <td className="sno-td">
                          <span className="table-sno">{idx + 1}</span>
                        </td>
                        <td>
                          <div className="student-cell">
                            {s.photoUrl ? (
                              <img src={s.photoUrl} alt={s.name} className="student-cell-thumb" />
                            ) : (
                              <span>{s.avatar}</span>
                            )}
                            <p>
                              <strong>{s.name}</strong>
                              <small>{s.id}</small>
                            </p>
                          </div>
                        </td>
                        <td>{s.department}</td>
                        <td>
                          {s.tag === 'Issued' ? (
                            <span className="tag-code-pill">
                              <Tag size={12} /> TAG-2026-{s.id.slice(-4)}
                            </span>
                          ) : (
                            <span className="muted-text">Not issued</span>
                          )}
                        </td>
                        <td>
                          <span className={`seat-badge ${isSeatNotApplicable(s.seat) ? 'unallocated' : ''}`}>
                            <Armchair size={13} /> {formatSeatNumber(s.seat)}
                          </span>
                        </td>
                        <td>
                          {isInside ? (
                            <Badge tone="success"><CheckCircle2 size={11} /> Inside</Badge>
                          ) : s.tag === 'Issued' ? (
                            <Badge tone="info">Outside</Badge>
                          ) : (
                            <Badge tone="warning">Untagged</Badge>
                          )}
                        </td>
                        <td>
                          {entry ? (
                            <span className="gate-entry-text">
                              <strong>{entry.gate.split('·')[0].trim()}</strong>
                              <small>{entry.admittedAt}</small>
                            </span>
                          ) : (
                            <span className="muted-text">—</span>
                          )}
                        </td>
                        <td>
                          <div className="table-row-actions">
                            {!isInside ? (
                              <button
                                className="primary btn-sm"
                                disabled={s.tag !== 'Issued'}
                                onClick={() => handleManualAdmit(s)}
                              >
                                <UserCheck size={13} /> Admit
                              </button>
                            ) : (
                              <button
                                className="secondary btn-sm danger-text"
                                onClick={() => handleRevokeEntry(s.id)}
                              >
                                <RotateCcw size={12} /> Exit / Cancel
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SECURITY ALERTS */}
        {tab === 'alerts' && (
          <div className="tab-content alerts-content">
            <div className="refunds-head-bar">
              <div>
                <h4>Security Interceptions & Turnstile Replay Attempts</h4>
                <p>Immutable audit trail of duplicate scans, unauthorized badges, and gate barrier interceptions.</p>
              </div>
              <span className="ledger-count danger-badge">{alerts.length} Security Incidents</span>
            </div>

            <div className="entry-table-scroll">
              <table className="entry-table">
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Candidate</th>
                    <th>Registration Numer</th>
                    <th>Attempted Gate</th>
                    <th>Attempt Timestamp</th>
                    <th>Original Entry Gate</th>
                    <th>Original Admission Time</th>
                    <th>Interception Result</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alt, idx) => (
                    <tr key={alt.id}>
                      <td className="sno-td">
                        <span className="table-sno">{idx + 1}</span>
                      </td>
                      <td>
                        <strong>{alt.studentName}</strong>
                      </td>
                      <td>
                        <span className="mono-code">{alt.studentId}</span>
                      </td>
                      <td>{alt.attemptedGate}</td>
                      <td>{alt.attemptedAt}</td>
                      <td>{alt.firstAdmission.gate}</td>
                      <td>{alt.firstAdmission.time}</td>
                      <td>
                        <Badge tone="danger"><ShieldAlert size={12} /> Turnstile Locked</Badge>
                      </td>
                      <td>
                        <button
                          className="secondary btn-sm"
                          onClick={() => setNotice({ message: `Security report logged for incident ${alt.id}.`, type: 'info' })}
                        >
                          Log Report
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}

export default EntryManagementPage
