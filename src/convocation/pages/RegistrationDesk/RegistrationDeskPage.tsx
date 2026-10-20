import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Coffee,
  Download,
  MoreHorizontal,
  Package,
  QrCode,
  ScanFace,
  Tag,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import type { Student } from '../../types'
import { ConvocationDetailDrawer } from '../../components/common'
import { exportToCSV, formatSeatNumber, isSeatNotApplicable } from '../../utils'

interface RegistrationDeskPageProps {
  query: string
  levelFilter: string
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

export function RegistrationDeskPage({
  query,
  levelFilter,
  courseFilter,
  durationFilter,
  statusFilter,
  onNavigateToVerification,
}: RegistrationDeskPageProps) {
  const navigate = useNavigate()

  const handleFaceVerification = () => {
    if (onNavigateToVerification) {
      onNavigateToVerification()
      return
    }
    try {
      navigate('/admin/dashboard/convocation/verification')
    } catch {
      window.location.href = '/admin/dashboard/convocation/verification'
    }
  }

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  // Enhanced students with tagIssued and refreshmentToken
  const [students, setStudents] = useState<Student[]>(() => {
    return initialStudents.map((s, idx) => ({
      ...s,
      tagIssued: s.tag === 'Issued' || idx % 2 === 0 ? 'Yes' : 'No',
      refreshmentToken: s.tag === 'Issued' && idx % 3 !== 0 ? 'Yes' : idx % 2 === 0 ? 'Yes' : 'No',
    }))
  })

  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [scanQuery, setScanQuery] = useState('')

  // Filter students based on header controls
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = query.trim().toLowerCase()
      const searchMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.registrationNumber || s.id).toLowerCase().includes(q) ||
        (s.program || s.department).toLowerCase().includes(q) ||
        (s.seatNumber || s.seat).toLowerCase().includes(q) ||
        (s.bundleId || '').toLowerCase().includes(q) ||
        (s.officialEmail || s.email).toLowerCase().includes(q)

      const levelMatch = levelFilter === 'All' || s.level === levelFilter
      const courseMatch =
        courseFilter === 'All' ||
        (s.onlineCourse || s.department) === courseFilter ||
        (s.program || s.department) === courseFilter

      const durationMatch = durationFilter === 'All' || s.duration === durationFilter

      let statusMatch = true
      if (statusFilter === 'In-Person') {
        statusMatch = s.degreeMode === 'In-Person'
      } else if (statusFilter === 'Online') {
        statusMatch = s.degreeMode === 'Online'
      } else if (statusFilter === 'DegreeRegistered') {
        statusMatch = s.degreeRegistered === 'Yes'
      } else if (statusFilter === 'DegreePending') {
        statusMatch = s.degreeRegistered === 'No'
      } else if (statusFilter === 'TagIssued') {
        statusMatch = s.tagIssued === 'Yes'
      } else if (statusFilter === 'TagPending') {
        statusMatch = s.tagIssued === 'No'
      } else if (statusFilter === 'TokenIssued') {
        statusMatch = s.refreshmentToken === 'Yes'
      } else if (statusFilter === 'GownPaid') {
        statusMatch = s.convocationGownPaid === 'Yes'
      } else if (statusFilter === 'GownPending') {
        statusMatch = s.convocationGownPaid === 'No'
      }

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, durationFilter, statusFilter])

  // Toggle Tag Issued
  const toggleTag = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.tagIssued === 'Yes' ? 'No' : 'Yes'
          setNotification(
            next === 'Yes'
              ? `RFID Tag issued to ${s.name} (${s.registrationNumber || s.id})`
              : `Tag revoked for ${s.name}`
          )
          return { ...s, tagIssued: next, tag: next === 'Yes' ? 'Issued' : 'Pending' }
        }
        return s
      })
    )
  }

  // Toggle Refreshment Token
  const toggleToken = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.refreshmentToken === 'Yes' ? 'No' : 'Yes'
          setNotification(
            next === 'Yes'
              ? `Refreshment Token issued to ${s.name} (${s.registrationNumber || s.id})`
              : `Refreshment Token cancelled for ${s.name}`
          )
          return { ...s, refreshmentToken: next }
        }
        return s
      })
    )
  }

  // Complete one-click check in
  const checkInAll = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          setNotification(`Checked in ${s.name}: Tag & Refreshment Token Issued!`)
          return {
            ...s,
            tagIssued: 'Yes',
            tag: 'Issued',
            refreshmentToken: 'Yes',
          }
        }
        return s
      })
    )
  }

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Degree',
      'Program',
      'Registration Number',
      'Name',
      'Degree Registered',
      'Degree Mode',
      'Convocation Registered',
      'No. of Guests',
      'Seat No.',
      'Bundle ID',
      'Tag Issued',
      'Refreshment Token Issued',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.level || 'UG',
      s.program || s.department,
      s.registrationNumber || s.id,
      s.name,
      s.degreeRegistered || 'Yes',
      s.degreeMode || 'In-Person',
      s.convocationRegistered || 'Yes',
      s.numberOfGuests || 0,
      formatSeatNumber(s.seatNumber || s.seat),
      s.bundleId || '—',
      s.tagIssued || 'No',
      s.refreshmentToken || 'No',
    ])

    exportToCSV(`srm_registration_desk_${Date.now()}`, headers, rows)
  }

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [filteredStudents])

  // Quick stats
  const totalInPerson = students.filter((s) => s.degreeMode === 'In-Person').length
  const tagsIssuedCount = students.filter((s) => s.tagIssued === 'Yes').length
  const tokensIssuedCount = students.filter((s) => s.refreshmentToken === 'Yes').length
  const bothIssuedCount = students.filter((s) => s.tagIssued === 'Yes' && s.refreshmentToken === 'Yes').length

  return (
    <div className="page reg-desk-page">
      {/* Welcome & Actions */}
      <section className="welcome">
        <div>
          <h2>Registration Desk</h2>
          <p>Convocation 2026 On-Site Registration · Attendee Check-In, Tag Issuance & Refreshment Distribution</p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" onClick={handleExportCSV} type="button">
            <Download size={15} />
            Export CSV
          </button>
          <button className="primary" onClick={() => setScannerOpen(true)} type="button">
            <QrCode size={15} />
            Scan QR / Check-In
          </button>
          <button
            className="secondary face-verification-btn"
            onClick={handleFaceVerification}
            type="button"
          >
            <ScanFace size={15} />
            Face verification
          </button>
        </div>
      </section>

      {/* KPI Cards Row */}
      <section className="reg-metrics-grid">
        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon available">
            <Users size={18} />
          </span>
          <p>
            <small>Total In-Person Expected</small>
            <strong>{totalInPerson}</strong>
            <em>Confirmed Attendees</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <Tag size={18} />
          </span>
          <p>
            <small>RFID Tags Issued</small>
            <strong>{tagsIssuedCount}</strong>
            <em>{((tagsIssuedCount / (students.length || 1)) * 100).toFixed(1)}% Issued</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Coffee size={18} />
          </span>
          <p>
            <small>Refreshment Tokens</small>
            <strong>{tokensIssuedCount}</strong>
            <em>{((tokensIssuedCount / (students.length || 1)) * 100).toFixed(1)}% Distributed</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <UserCheck size={18} />
          </span>
          <p>
            <small>Fully Checked In</small>
            <strong>{bothIssuedCount}</strong>
            <em>Tag + Food Token Ready</em>
          </p>
        </article>
      </section>

      {/* Live Toast Notification */}
      {notification && (
        <div className="reg-toast-alert">
          <CheckCircle2 size={16} className="text-green" />
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Spreadsheet Registration Desk Table matching uploaded image */}
      <section className="panel table-panel">
        <div className="table-header-bar">
          <div className="table-header-info">
            <span className="live-count-pill">{filteredStudents.length} Students Listed</span>
            {(query ||
              (levelFilter && levelFilter !== 'All') ||
              (courseFilter && courseFilter !== 'All') ||
              (durationFilter && durationFilter !== 'All') ||
              (statusFilter && statusFilter !== 'All')) && (
              <span className="filter-active-indicator">
                Filters active: {[
                  query ? `Search: "${query}"` : null,
                  levelFilter && levelFilter !== 'All' ? `Level: ${levelFilter}` : null,
                  courseFilter && courseFilter !== 'All'
                    ? `Program: ${courseFilter}`
                    : null,
                  durationFilter && durationFilter !== 'All' ? `Duration: ${durationFilter}` : null,
                  statusFilter && statusFilter !== 'All' ? `Status: ${statusFilter}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            )}
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th className="sno-th">S.No.</th>
                {/* Columns exactly matching user uploaded screenshot */}
                <th className="degree-th">Degree</th>
                <th>Program</th>
                <th>Registration Numer</th>
                <th>Name</th>
                <th>Degree Registred</th>
                <th>Degree online / In-Preson</th>
                <th>Convation Registr</th>
                <th>No. Of gues</th>
                <th>Seat No.</th>
                <th>Bundle ID</th>
                <th>Tag Issued</th>
                <th>Resfreshment Token Issued</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, idx) => {
                const isTagDone = s.tagIssued === 'Yes'
                const isTokenDone = s.refreshmentToken === 'Yes'

                return (
                  <tr key={s.id}>
                    {/* S.No */}
                    <td className="sno-td">
                      <span className="table-sno">{idx + 1}</span>
                    </td>

                    {/* 1. Degree */}
                    <td>
                      <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>
                        {s.level || 'UG'}
                      </span>
                    </td>

                    {/* 2. Program */}
                    <td>
                      <span className="table-course-badge">{s.program || s.department}</span>
                    </td>

                    {/* 3. Registration Numer */}
                    <td>
                      <span className="table-reg-num">{s.registrationNumber || s.id}</span>
                    </td>

                    {/* 4. Name */}
                    <td>
                      <strong className="table-student-name">{s.name}</strong>
                    </td>

                    {/* 5. Degree Registred */}
                    <td>
                      <span className={s.degreeRegistered === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
                        {s.degreeRegistered || 'Yes'}
                      </span>
                    </td>

                    {/* 6. Degree online / In-Preson */}
                    <td>
                      <span
                        className={
                          s.degreeMode === 'In-Person' ? 'table-badge-inperson' : 'table-badge-online'
                        }
                      >
                        {s.degreeMode || 'In-Person'}
                      </span>
                    </td>

                    {/* 7. Convation Registr */}
                    <td>
                      <span
                        className={
                          s.convocationRegistered === 'Yes'
                            ? 'table-badge-yes'
                            : 'table-badge-no-text-red'
                        }
                      >
                        {s.convocationRegistered || 'Yes'}
                      </span>
                    </td>

                    {/* 8. No. Of gues */}
                    <td>
                      <span className="table-guest-pill">{s.numberOfGuests || 0}</span>
                    </td>

                    {/* 9. Seat No. */}
                    <td>
                      <span
                        className={`table-seat-pill ${
                          isSeatNotApplicable(s.seatNumber || s.seat) ? 'unallocated' : ''
                        }`}
                      >
                        {formatSeatNumber(s.seatNumber || s.seat)}
                      </span>
                    </td>

                    {/* Bundle ID */}
                    <td>
                      {s.bundleId ? (
                        <span className="table-bundle-pill">
                          <Package size={12} /> {s.bundleId}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>

                    {/* 10. Tag Issued */}
                    <td>
                      <button
                        className={`reg-desk-toggle-btn ${isTagDone ? 'is-issued' : 'is-pending'}`}
                        onClick={() => toggleTag(s.id)}
                        title="Click to toggle Tag Issued"
                        type="button"
                      >
                        {isTagDone ? (
                          <>
                            <Check size={12} /> Yes
                          </>
                        ) : (
                          'No'
                        )}
                      </button>
                    </td>

                    {/* 11. Resfreshment Token Issued */}
                    <td>
                      <button
                        className={`reg-desk-toggle-btn ${isTokenDone ? 'is-issued' : 'is-pending'}`}
                        onClick={() => toggleToken(s.id)}
                        title="Click to toggle Refreshment Token"
                        type="button"
                      >
                        {isTokenDone ? (
                          <>
                            <Check size={12} /> Yes
                          </>
                        ) : (
                          'No'
                        )}
                      </button>
                    </td>

                    {/* 12. Action */}
                    <td className="action-td">
                      <button
                        type="button"
                        onClick={() => setSelectedStudent(s)}
                        className="row-action-btn"
                        title="View Details"
                      >
                        <MoreHorizontal size={16} />
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick QR / Barcode Scanner Modal */}
      {scannerOpen && (
        <div className="modal-backdrop">
          <div className="reg-scanner-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <QrCode size={20} className="text-blue" />
                <h3>Quick Attendee Check-In</h3>
              </div>
              <button
                className="close-modal-btn"
                onClick={() => setScannerOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <p>Scan attendee's Convocation QR code or type Registration Number:</p>
              <div className="scanner-input-wrap">
                <input
                  type="text"
                  placeholder="e.g. RA2211003010198 or Student Name"
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  autoFocus
                />
              </div>

              {scanQuery.trim() && (
                <div className="scan-results-box">
                  {students
                    .filter(
                      (s) =>
                        (s.registrationNumber || s.id).toLowerCase().includes(scanQuery.toLowerCase()) ||
                        s.name.toLowerCase().includes(scanQuery.toLowerCase())
                    )
                    .slice(0, 3)
                    .map((matched) => (
                      <div className="matched-student-card" key={matched.id}>
                        <div className="matched-info">
                          <strong>{matched.name}</strong>
                          <small>
                            {matched.registrationNumber || matched.id} · {matched.program || matched.department} · Seat:{' '}
                            {matched.seatNumber || matched.seat}
                          </small>
                        </div>
                        <button
                          className="primary"
                          onClick={() => {
                            checkInAll(matched.id)
                            setScanQuery('')
                            setScannerOpen(false)
                          }}
                        >
                          Check In & Issue
                        </button>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConvocationDetailDrawer
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        student={selectedStudent}
      />
    </div>
  )
}

export default RegistrationDeskPage
