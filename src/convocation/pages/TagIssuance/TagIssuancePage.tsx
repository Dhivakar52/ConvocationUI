import { useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  Armchair,
  CheckCircle2,
  CircleCheck,
  ClipboardCheck,
  Download,
  Printer,
  RotateCcw,
  ScanFace,
  Search,
  Tag,
  Users,
  X,
} from 'lucide-react'
import { Badge } from '../../components/common'
import { students } from '../../data/mockData'
import type { Student } from '../../types'
import { exportToCSV, formatSeatNumber, isSeatNotApplicable } from '../../utils'

// --- TAG ISSUANCE PAGE ---

type TagLedgerEntry = {
  id: string
  studentId: string
  studentName: string
  department: string
  tagNumber: string
  rfidUid: string
  seat: string
  issuedAt: string
  issuedBy: string
  status: 'ACTIVE' | 'REVOKED'
}

const initialTagLedger: TagLedgerEntry[] = [
  {
    id: 'tag-log-1',
    studentId: 'RA2211003010198',
    studentName: 'Karthik Raman',
    department: 'Mechanical Engineering',
    tagNumber: 'TAG-2026-0198',
    rfidUid: '04:7B:A2:E9',
    seat: 'MG-1 · H-105 · C08',
    issuedAt: 'Today, 09:42 AM',
    issuedBy: 'Manoj Kumar (Desk #02)',
    status: 'ACTIVE',
  },
  {
    id: 'tag-log-2',
    studentId: 'RA2211003010123',
    studentName: 'Ananya Sharma',
    department: 'Computer Science',
    tagNumber: 'TAG-2026-0123',
    rfidUid: '04:3C:91:FA',
    seat: 'UB-2 · H-201 · A12',
    issuedAt: 'Today, 09:48 AM',
    issuedBy: 'Manoj Kumar (Desk #02)',
    status: 'ACTIVE',
  },
  {
    id: 'tag-log-3',
    studentId: 'RA2211003010526',
    studentName: 'Rahul Verma',
    department: 'Information Technology',
    tagNumber: 'TAG-2026-0526',
    rfidUid: '04:8F:B4:0D',
    seat: 'UB-4 · H-401 · A02',
    issuedAt: 'Today, 09:55 AM',
    issuedBy: 'P. Suresh (Desk #01)',
    status: 'ACTIVE',
  },
]

export function TagIssuancePage() {
  const [tab, setTab] = useState<'queue' | 'station' | 'ledger'>('queue')
  const [candidates, setCandidates] = useState<Student[]>(students)
  const [ledger, setLedger] = useState<TagLedgerEntry[]>(initialTagLedger)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'ALL' | 'READY' | 'ISSUED' | 'PENDING' | 'INELIGIBLE'>('ALL')
  const [stationStudentId, setStationStudentId] = useState<string>('RA2211003010198')
  const [badgeModalStudent, setBadgeModalStudent] = useState<Student | null>(null)
  const [prereqModalStudent, setPrereqModalStudent] = useState<Student | null>(null)
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null)
  const [isPrinting, setIsPrinting] = useState(false)

  const checkEligibility = (s: Student) => {
    if (s.tag === 'Issued') return { label: 'Issued', canIssue: false, tone: 'success' as const, reason: 'Physical tag already issued and activated.' }
    if (s.payment !== 'Paid') return { label: 'Fee Pending', canIssue: false, tone: 'warning' as const, reason: 'Convocation fee payment has not been received.' }
    if (s.verification !== 'Verified') return { label: 'Unverified', canIssue: false, tone: 'danger' as const, reason: 'Biometric face or QR identity verification required.' }
    if (isSeatNotApplicable(s.seat)) return { label: 'Not Applicable', canIssue: false, tone: 'warning' as const, reason: 'Seat is not applicable or hall has not been assigned.' }
    return { label: 'Ready to Issue', canIssue: true, tone: 'info' as const, reason: 'All prerequisites verified. Ready for tag issuance.' }
  }

  const handleIssueTag = (student: Student) => {
    const status = checkEligibility(student)
    if (!status.canIssue) {
      setPrereqModalStudent(student)
      return
    }

    const tagNumber = `TAG-2026-${student.id.slice(-4)}`
    const rfidUid = `04:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}:${Math.floor(10 + Math.random() * 89)}`

    setCandidates(prev => prev.map(s => s.id === student.id ? { ...s, tag: 'Issued' } : s))

    const newEntry: TagLedgerEntry = {
      id: `tag-log-${Date.now()}`,
      studentId: student.id,
      studentName: student.name,
      department: student.department,
      tagNumber,
      rfidUid,
      seat: student.seat,
      issuedAt: 'Just now',
      issuedBy: 'Manoj Kumar (Desk #02)',
      status: 'ACTIVE',
    }

    setLedger(prev => [newEntry, ...prev])
    setNotice({
      message: `Tag ${tagNumber} (RFID: ${rfidUid}) encoded and issued to ${student.name}. Gate credentials active.`,
      type: 'success',
    })
    setBadgeModalStudent({ ...student, tag: 'Issued' })
  }

  const handleRevokeTag = (entry: TagLedgerEntry) => {
    setCandidates(prev => prev.map(s => s.id === entry.studentId ? { ...s, tag: 'Pending' } : s))
    setLedger(prev => prev.filter(t => t.id !== entry.id))
    setNotice({
      message: `Tag ${entry.tagNumber} revoked for ${entry.studentName}. Gate admission disabled.`,
      type: 'info',
    })
  }

  const handlePrintBadge = () => {
    setIsPrinting(true)
    setTimeout(() => {
      setIsPrinting(false)
      setNotice({
        message: 'Lanyard credential sent to high-speed thermal badge printer.',
        type: 'success',
      })
    }, 1000)
  }

  const filteredCandidates = useMemo(() => {
    return candidates.filter(s => {
      const matchesSearch = `${s.name} ${s.id} ${s.department} ${s.seat}`.toLowerCase().includes(search.toLowerCase())
      if (!matchesSearch) return false

      const elig = checkEligibility(s)
      if (filter === 'ALL') return true
      if (filter === 'READY') return elig.canIssue
      if (filter === 'ISSUED') return s.tag === 'Issued'
      if (filter === 'PENDING') return s.verification !== 'Verified'
      if (filter === 'INELIGIBLE') return !elig.canIssue && s.tag !== 'Issued'
      return true
    })
  }, [candidates, search, filter])

  const stationStudent = useMemo(() => {
    return candidates.find(s => s.id === stationStudentId) || candidates[0]
  }, [candidates, stationStudentId])

  const stationElig = checkEligibility(stationStudent)

  const handleExportCSV = () => {
    if (tab === 'ledger') {
      const headers = [
        'S.No.',
        'Tag Serial',
        'Student Name',
        'Registration Number',
        'Department',
        'RFID UID',
        'Seat Allocation',
        'Issued At',
        'Issued By Station',
        'Status',
      ]
      const rows = ledger.map((t, idx) => [
        idx + 1,
        t.tagNumber,
        t.studentName,
        t.studentId,
        t.department,
        t.rfidUid,
        t.seat,
        t.issuedAt,
        t.issuedBy,
        t.status,
      ])
      exportToCSV(`srm_tag_issuance_ledger_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else {
      const headers = [
        'S.No.',
        'Registration Number',
        'Student Name',
        'Department',
        'Biometric Verification',
        'Seat Allocation',
        'Tag Status',
        'Tag / RFID Serial',
      ]
      const rows = filteredCandidates.map((s, idx) => {
        const elig = checkEligibility(s)
        const tagNumber = s.tag === 'Issued' ? `TAG-2026-${s.id.slice(-4)}` : 'N/A'
        return [
          idx + 1,
          s.id,
          s.name,
          s.department,
          s.verification,
          s.seat,
          elig.label,
          tagNumber,
        ]
      })
      exportToCSV(`srm_tag_register_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    }
  }

  return (
    <div className="page tag-page">
      <section className="welcome">
        <div>
          <span className="section-kicker">CAMPUS TRUST · CREDENTIALING & ACCESS</span>
          <h2>Tag Issuance & Physical Badge Printing</h2>
          <p>Issue RFID lanyard tags and barcoded admission passes to verified candidates with allocated seating.</p>
        </div>
        <div className="welcome-actions">
          <span className="desk-status-pill"><i /> Desk #02 Active</span>
          <button
            className="secondary"
            onClick={() => {
              const readyCandidate = candidates.find(s => checkEligibility(s).canIssue)
              if (readyCandidate) handleIssueTag(readyCandidate)
              else setNotice({ message: 'All verified candidates have already received tags.', type: 'info' })
            }}
          >
            <Printer size={16} /> Batch Print (Ready: 1)
          </button>
        </div>
      </section>

      {/* METRICS */}
      <section className="tag-metrics">
        <article>
          <span className="metric-icon allocated"><CheckCircle2 size={22} /></span>
          <p>
            <small>Tags Issued</small>
            <strong>3,244</strong>
            <em>64.9% of total candidates</em>
          </p>
        </article>
        <article>
          <span className="metric-icon available"><ClipboardCheck size={22} /></span>
          <p>
            <small>Ready for Issuance</small>
            <strong>742</strong>
            <em>Verified & seat allocated</em>
          </p>
        </article>
        <article>
          <span className="metric-icon warning-box"><ScanFace size={22} /></span>
          <p>
            <small>Verification Pending</small>
            <strong>864</strong>
            <em>Awaiting biometric/QR check</em>
          </p>
        </article>
        <article>
          <span className="metric-icon blocked"><AlertCircle size={22} /></span>
          <p>
            <small>Ineligible / Blocked</small>
            <strong>150</strong>
            <em>Payment pending or unallocated</em>
          </p>
        </article>
      </section>

      {/* NOTICES */}
      {notice && (
        <div className={`tag-notice ${notice.type}`}>
          {notice.type === 'success' ? <CircleCheck size={18} /> : notice.type === 'warning' ? <AlertTriangle size={18} /> : <CircleCheck size={18} />}
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)}><X size={15} /></button>
        </div>
      )}

      {/* WORKSPACE */}
      <section className="tag-workspace panel">
        <div className="tag-tabbar">
          <div className="tab-group">
            <button
              className={`tab-btn ${tab === 'queue' ? 'active' : ''}`}
              onClick={() => setTab('queue')}
            >
              <Users size={16} /> Issuance Desk & Queue
            </button>
            <button
              className={`tab-btn ${tab === 'station' ? 'active' : ''}`}
              onClick={() => setTab('station')}
            >
              <ScanFace size={16} /> Active Station & RFID Reader
            </button>
            <button
              className={`tab-btn ${tab === 'ledger' ? 'active' : ''}`}
              onClick={() => setTab('ledger')}
            >
              <ClipboardCheck size={16} /> Issuance Audit Ledger ({ledger.length})
            </button>
          </div>
          <button
            className="secondary export-btn"
            onClick={handleExportCSV}
            type="button"
          >
            <Download size={14} /> Export Tag Register
          </button>
        </div>

        {/* TAB 1: QUEUE */}
        {tab === 'queue' && (
          <div className="tab-content">
            <div className="tag-toolbar">
              <label className="tag-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search candidate by name, reg number, department or seat..."
                />
              </label>
              <div className="filter-chips">
                {(['ALL', 'READY', 'ISSUED', 'PENDING', 'INELIGIBLE'] as const).map(chip => (
                  <button
                    key={chip}
                    className={`filter-chip ${filter === chip ? 'active' : ''}`}
                    onClick={() => setFilter(chip)}
                  >
                    {chip === 'ALL' ? 'All Candidates' : chip === 'READY' ? 'Ready to Issue' : chip === 'ISSUED' ? 'Issued' : chip === 'PENDING' ? 'Awaiting Verification' : 'Ineligible'}
                  </button>
                ))}
              </div>
            </div>

            <div className="tag-table-scroll">
              <table className="tag-table">
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Candidate</th>
                    <th>Department</th>
                    <th>Biometric Verification</th>
                    <th>Seat Allocation</th>
                    <th>Tag Status</th>
                    <th>Tag / RFID Serial</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCandidates.map((s, idx) => {
                    const elig = checkEligibility(s)
                    const isIssued = s.tag === 'Issued'
                    const tagNumber = isIssued ? `TAG-2026-${s.id.slice(-4)}` : null

                    return (
                      <tr key={s.id} className={s.id === stationStudentId ? 'highlight-row' : ''}>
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
                          <Badge tone={s.verification === 'Verified' ? 'success' : s.verification === 'Failed' ? 'danger' : 'warning'}>
                            {s.verification === 'Verified' ? <CheckCircle2 size={11} /> : <ScanFace size={11} />} {s.verification}
                          </Badge>
                        </td>
                        <td>
                          <span className={`seat-badge ${isSeatNotApplicable(s.seat) ? 'unallocated' : ''}`}>
                            <Armchair size={13} /> {formatSeatNumber(s.seat)}
                          </span>
                        </td>
                        <td>
                          <Badge tone={elig.tone}>{elig.label}</Badge>
                        </td>
                        <td>
                          {tagNumber ? (
                            <span className="tag-code-pill">
                              <Tag size={12} /> {tagNumber}
                            </span>
                          ) : (
                            <span className="muted-text">—</span>
                          )}
                        </td>
                        <td>
                          <div className="table-row-actions">
                            {isIssued ? (
                              <button
                                className="secondary btn-sm"
                                onClick={() => setBadgeModalStudent(s)}
                              >
                                <Printer size={13} /> View Badge
                              </button>
                            ) : elig.canIssue ? (
                              <button
                                className="primary btn-sm"
                                onClick={() => handleIssueTag(s)}
                              >
                                <Tag size={13} /> Issue Tag
                              </button>
                            ) : (
                              <button
                                className="secondary btn-sm"
                                onClick={() => setPrereqModalStudent(s)}
                              >
                                <AlertTriangle size={13} /> Check Status
                              </button>
                            )}

                            <button
                              className="icon-btn-sm"
                              title="Load in RFID Station"
                              onClick={() => {
                                setStationStudentId(s.id)
                                setTab('station')
                              }}
                            >
                              <ScanFace size={14} />
                            </button>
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

        {/* TAB 2: ACTIVE STATION & RFID SCANNER */}
        {tab === 'station' && (
          <div className="tab-content station-content">
            <div className="station-grid">
              {/* STATION LEFT: QUICK SCANNER & STUDENT SELECTOR */}
              <div className="station-input-panel">
                <div className="station-card-head">
                  <div>
                    <h3>RFID Encoder & Lanyard Terminal</h3>
                    <p>Desk #02 · Hardware station connected (Zebra ZD621 + NFC Read/Write)</p>
                  </div>
                  <span className="online-pill"><i /> Terminal Ready</span>
                </div>

                <div className="candidate-select-group">
                  <label>Select Candidate from Desk Queue</label>
                  <select
                    value={stationStudentId}
                    onChange={e => setStationStudentId(e.target.value)}
                  >
                    {candidates.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.name} · {s.id} ({s.department}) — {s.tag === 'Issued' ? 'Issued' : checkEligibility(s).canIssue ? 'Ready' : 'Pending'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CANDIDATE DOSSIER CARD */}
                <div className="station-dossier">
                  <div className="dossier-photo-row">
                    {stationStudent.photoUrl ? (
                      <img src={stationStudent.photoUrl} alt={stationStudent.name} className="dossier-photo" />
                    ) : (
                      <div className="dossier-avatar">{stationStudent.avatar}</div>
                    )}
                    <div className="dossier-info">
                      <h4>{stationStudent.name}</h4>
                      <p className="reg-num">{stationStudent.id}</p>
                      <p className="dept-name">{stationStudent.department}</p>
                      <span className="session-tag">Morning Convocation Session · 10:00 AM</span>
                    </div>
                  </div>

                  {/* 4-POINT PREREQUISITE CHECKLIST */}
                  <div className="prereq-checklist">
                    <span className="checklist-heading">4-Point Security Check Engine</span>

                    <div className={`prereq-item ${stationStudent.payment === 'Paid' ? 'passed' : 'failed'}`}>
                      <div className="prereq-icon">
                        {stationStudent.payment === 'Paid' ? <CheckCircle2 size={16} /> : <X size={16} />}
                      </div>
                      <div className="prereq-text">
                        <strong>Fee Payment Reconciliation</strong>
                        <small>{stationStudent.payment === 'Paid' ? '₹2,500 Convocation Fee Paid & Cleared' : 'Payment Pending'}</small>
                      </div>
                      <b>{stationStudent.payment === 'Paid' ? 'PASSED' : 'BLOCKED'}</b>
                    </div>

                    <div className={`prereq-item ${stationStudent.verification === 'Verified' ? 'passed' : 'failed'}`}>
                      <div className="prereq-icon">
                        {stationStudent.verification === 'Verified' ? <CheckCircle2 size={16} /> : <X size={16} />}
                      </div>
                      <div className="prereq-text">
                        <strong>Biometric Identity Verification</strong>
                        <small>{stationStudent.verification === 'Verified' ? 'NEC IDVS 98.6% Biometric Match Confirmed' : 'Verification Incomplete'}</small>
                      </div>
                      <b>{stationStudent.verification === 'Verified' ? 'PASSED' : 'REQUIRED'}</b>
                    </div>

                    <div className={`prereq-item ${!isSeatNotApplicable(stationStudent.seat) ? 'passed' : 'failed'}`}>
                      <div className="prereq-icon">
                        {!isSeatNotApplicable(stationStudent.seat) ? <CheckCircle2 size={16} /> : <X size={16} />}
                      </div>
                      <div className="prereq-text">
                        <strong>Convocation Seat Allocation</strong>
                        <small>{!isSeatNotApplicable(stationStudent.seat) ? `Allocated: ${stationStudent.seat}` : 'Seat Not Applicable'}</small>
                      </div>
                      <b>{!isSeatNotApplicable(stationStudent.seat) ? 'PASSED' : 'BLOCKED'}</b>
                    </div>

                    <div className={`prereq-item ${stationStudent.tag !== 'Issued' ? 'passed' : 'warning-item'}`}>
                      <div className="prereq-icon">
                        {stationStudent.tag !== 'Issued' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
                      </div>
                      <div className="prereq-text">
                        <strong>Duplicate Tag Prevention</strong>
                        <small>{stationStudent.tag !== 'Issued' ? 'No prior active tag on record for 2026' : 'Tag already active on record'}</small>
                      </div>
                      <b>{stationStudent.tag !== 'Issued' ? 'PASSED' : 'ISSUED'}</b>
                    </div>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="station-actions">
                    {stationStudent.tag === 'Issued' ? (
                      <div className="issued-buttons-row">
                        <button
                          className="primary flex-1"
                          onClick={() => setBadgeModalStudent(stationStudent)}
                        >
                          <Printer size={16} /> Print / View Lanyard Badge
                        </button>
                        <button
                          className="secondary"
                          onClick={() => {
                            const entry = ledger.find(l => l.studentId === stationStudent.id)
                            if (entry) handleRevokeTag(entry)
                          }}
                        >
                          <RotateCcw size={16} /> Revoke Tag
                        </button>
                      </div>
                    ) : (
                      <button
                        className="primary full-width"
                        disabled={!stationElig.canIssue}
                        onClick={() => handleIssueTag(stationStudent)}
                      >
                        <Tag size={16} /> Encode RFID & Issue Physical Tag
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* STATION RIGHT: LIVE BADGE PREVIEW */}
              <div className="station-badge-preview-panel">
                <div className="preview-header">
                  <span>Physical Credential Preview</span>
                  <Badge tone={stationStudent.tag === 'Issued' ? 'success' : 'info'}>
                    {stationStudent.tag === 'Issued' ? 'Active Credential' : 'Draft Preview'}
                  </Badge>
                </div>

                <div className="physical-badge-card">
                  <div className="lanyard-hole-wrap">
                    <div className="lanyard-clip" />
                    <div className="lanyard-hole" />
                  </div>

                  <div className="badge-srm-top">
                    <span className="badge-university">SRM INSTITUTE OF SCIENCE & TECHNOLOGY</span>
                    <strong className="badge-event-title">CONVOCATION 2026</strong>
                    <small className="badge-gate-pass">OFFICIAL ADMISSION LANYARD PASS</small>
                  </div>

                  <div className="badge-photo-box">
                    {stationStudent.photoUrl ? (
                      <img src={stationStudent.photoUrl} alt={stationStudent.name} className="badge-photo-img" />
                    ) : (
                      <div className="badge-photo-placeholder">{stationStudent.avatar}</div>
                    )}
                    <span className="hologram-seal">VERIFIED</span>
                  </div>

                  <div className="badge-name-box">
                    <h3>{stationStudent.name}</h3>
                    <p className="badge-reg">{stationStudent.id}</p>
                    <p className="badge-dept">{stationStudent.department}</p>
                  </div>

                  <div className="badge-seat-prominent">
                    <span className="seat-label">ALLOCATED AUDITORIUM SEAT</span>
                    <strong>{stationStudent.seat}</strong>
                  </div>

                  <div className="badge-barcode-box">
                    <div className="simulated-barcode" />
                    <span className="barcode-string">
                      CT26 · {stationStudent.id} · {stationStudent.tag === 'Issued' ? `TAG-2026-${stationStudent.id.slice(-4)}` : 'TAG-PENDING'}
                    </span>
                  </div>

                  <div className="badge-footer">
                    <span>Gate Entry: Gate 3</span>
                    <span>Session: Morning (10:00 AM)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: LEDGER */}
        {tab === 'ledger' && (
          <div className="tab-content ledger-content">
            <div className="refunds-head-bar">
              <div>
                <h4>Immutable Physical Tag Issuance Ledger</h4>
                <p>Audited records of physical tags encoded and handed over to candidates at convocation desks.</p>
              </div>
              <span className="ledger-count">{ledger.length} Active Credentials</span>
            </div>

            <div className="tag-table-scroll">
              <table className="tag-table">
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Tag Serial</th>
                    <th>RFID UID</th>
                    <th>Candidate</th>
                    <th>Department</th>
                    <th>Seat Position</th>
                    <th>Issued By & Station</th>
                    <th>Timestamp</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {ledger.map((entry, idx) => (
                    <tr key={entry.id}>
                      <td className="sno-td">
                        <span className="table-sno">{idx + 1}</span>
                      </td>
                      <td>
                        <span className="tag-code-pill bold-pill">
                          <Tag size={12} /> {entry.tagNumber}
                        </span>
                      </td>
                      <td>
                        <span className="mono-code">{entry.rfidUid}</span>
                      </td>
                      <td>
                        <div className="student-cell">
                          <strong>{entry.studentName}</strong>
                          <small>{entry.studentId}</small>
                        </div>
                      </td>
                      <td>{entry.department}</td>
                      <td>
                        <span className="seat-badge">
                          <Armchair size={12} /> {entry.seat}
                        </span>
                      </td>
                      <td>{entry.issuedBy}</td>
                      <td>{entry.issuedAt}</td>
                      <td>
                        <Badge tone="success">Active</Badge>
                      </td>
                      <td>
                        <div className="table-row-actions">
                          <button
                            className="secondary btn-sm"
                            onClick={() => {
                              const match = candidates.find(s => s.id === entry.studentId)
                              if (match) setBadgeModalStudent(match)
                            }}
                          >
                            <Printer size={12} /> Badge
                          </button>
                          <button
                            className="secondary btn-sm danger-text"
                            onClick={() => handleRevokeTag(entry)}
                          >
                            <RotateCcw size={12} /> Revoke
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* BADGE PREVIEW MODAL */}
      {badgeModalStudent && (
        <div className="modal-backdrop">
          <section className="modal badge-modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <span className="modal-icon"><Tag size={20} /></span>
                <div>
                  <h2>Physical Convocation Lanyard Pass</h2>
                  <p>Ready for thermal printing & gate admission barcode scanner.</p>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setBadgeModalStudent(null)}><X size={18} /></button>
            </div>

            <div className="badge-modal-body">
              <div className="physical-badge-card modal-badge">
                <div className="lanyard-hole-wrap">
                  <div className="lanyard-clip" />
                  <div className="lanyard-hole" />
                </div>

                <div className="badge-srm-top">
                  <span className="badge-university">SRM INSTITUTE OF SCIENCE & TECHNOLOGY</span>
                  <strong className="badge-event-title">CONVOCATION 2026</strong>
                  <small className="badge-gate-pass">OFFICIAL ADMISSION LANYARD PASS</small>
                </div>

                <div className="badge-photo-box">
                  {badgeModalStudent.photoUrl ? (
                    <img src={badgeModalStudent.photoUrl} alt={badgeModalStudent.name} className="badge-photo-img" />
                  ) : (
                    <div className="badge-photo-placeholder">{badgeModalStudent.avatar}</div>
                  )}
                  <span className="hologram-seal">VERIFIED</span>
                </div>

                <div className="badge-name-box">
                  <h3>{badgeModalStudent.name}</h3>
                  <p className="badge-reg">{badgeModalStudent.id}</p>
                  <p className="badge-dept">{badgeModalStudent.department}</p>
                </div>

                <div className="badge-seat-prominent">
                  <span className="seat-label">ALLOCATED AUDITORIUM SEAT</span>
                  <strong>{badgeModalStudent.seat}</strong>
                </div>

                <div className="badge-barcode-box">
                  <div className="simulated-barcode" />
                  <span className="barcode-string">
                    CT26 · {badgeModalStudent.id} · TAG-2026-{badgeModalStudent.id.slice(-4)}
                  </span>
                </div>

                <div className="badge-footer">
                  <span>Gate Entry: Gate 3</span>
                  <span>Session: Morning (10:00 AM)</span>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setBadgeModalStudent(null)}>Close</button>
              <button className="primary" onClick={handlePrintBadge} disabled={isPrinting}>
                <Printer size={16} /> {isPrinting ? 'Printing...' : 'Print Lanyard Credential'}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* PREREQUISITE CHECK MODAL */}
      {prereqModalStudent && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <span className="modal-icon danger-icon"><AlertTriangle size={20} /></span>
                <div>
                  <h2>Credential Prerequisites Incomplete</h2>
                  <p>{prereqModalStudent.name} ({prereqModalStudent.id})</p>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setPrereqModalStudent(null)}><X size={18} /></button>
            </div>

            <div className="refund-modal-body">
              <p className="prereq-desc-text">
                Under convocation security protocol, a physical RFID identity tag cannot be issued until all prerequisite stages are satisfied.
              </p>

              <div className="prereq-checklist">
                <div className={`prereq-item ${prereqModalStudent.payment === 'Paid' ? 'passed' : 'failed'}`}>
                  <div className="prereq-icon">
                    {prereqModalStudent.payment === 'Paid' ? <CheckCircle2 size={16} /> : <X size={16} />}
                  </div>
                  <div className="prereq-text">
                    <strong>Fee Payment Reconciliation</strong>
                    <small>{prereqModalStudent.payment === 'Paid' ? '₹2,500 Paid' : 'Fee Payment Pending'}</small>
                  </div>
                  <b>{prereqModalStudent.payment === 'Paid' ? 'PASSED' : 'REQUIRED'}</b>
                </div>

                <div className={`prereq-item ${prereqModalStudent.verification === 'Verified' ? 'passed' : 'failed'}`}>
                  <div className="prereq-icon">
                    {prereqModalStudent.verification === 'Verified' ? <CheckCircle2 size={16} /> : <X size={16} />}
                  </div>
                  <div className="prereq-text">
                    <strong>Identity Verification Check</strong>
                    <small>{prereqModalStudent.verification === 'Verified' ? 'Biometrics Verified' : 'Awaiting NEC IDVS Face Verification'}</small>
                  </div>
                  <b>{prereqModalStudent.verification === 'Verified' ? 'PASSED' : 'REQUIRED'}</b>
                </div>

                <div className={`prereq-item ${!isSeatNotApplicable(prereqModalStudent.seat) ? 'passed' : 'failed'}`}>
                  <div className="prereq-icon">
                    {!isSeatNotApplicable(prereqModalStudent.seat) ? <CheckCircle2 size={16} /> : <X size={16} />}
                  </div>
                  <div className="prereq-text">
                    <strong>Convocation Seat Assignment</strong>
                    <small>{!isSeatNotApplicable(prereqModalStudent.seat) ? prereqModalStudent.seat : 'Seat Not Applicable'}</small>
                  </div>
                  <b>{!isSeatNotApplicable(prereqModalStudent.seat) ? 'PASSED' : 'REQUIRED'}</b>
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="primary" onClick={() => setPrereqModalStudent(null)}>Acknowledge</button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default TagIssuancePage
