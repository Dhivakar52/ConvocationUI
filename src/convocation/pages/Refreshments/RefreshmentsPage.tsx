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
  Search,
  Ticket,
  Users,
  Utensils,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import type { Student } from '../../types'
import { ConvocationDetailDrawer } from '../../components/common'
import { exportToCSV } from '../../utils'

interface RefreshmentsPageProps {
  query: string
  levelFilter: string
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

export function RefreshmentsPage({
  query,
  levelFilter,
  courseFilter,
  durationFilter,
  statusFilter,
  onNavigateToVerification,
}: RefreshmentsPageProps) {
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
  // Enhanced students with refreshmentReceived state
  const [students, setStudents] = useState<Student[]>(() => {
    return initialStudents.map((s, idx) => ({
      ...s,
      refreshmentReceived: s.refreshmentToken === 'Yes' || idx % 2 === 0 ? 'Yes' : 'No',
      numberOfGuests: s.numberOfGuests ?? (s.degreeMode === 'Online' ? 0 : (idx % 3) + 1),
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
      } else if (statusFilter === 'RefreshmentReceived' || statusFilter === 'TokenIssued') {
        statusMatch = s.refreshmentReceived === 'Yes'
      } else if (statusFilter === 'RefreshmentPending') {
        statusMatch = s.refreshmentReceived === 'No'
      } else if (statusFilter === 'GownPaid') {
        statusMatch = s.convocationGownPaid === 'Yes'
      } else if (statusFilter === 'GownPending') {
        statusMatch = s.convocationGownPaid === 'No'
      }

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, durationFilter, statusFilter])

  // Toggle Refreshment Received
  const toggleRefreshment = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.refreshmentReceived === 'Yes' ? 'No' : 'Yes'
          const tokenCount = (s.numberOfGuests || 0) + 1
          setNotification(
            next === 'Yes'
              ? `Issued ${tokenCount} refreshment tokens for ${s.name} (${s.registrationNumber || s.id})`
              : `Revoked refreshment tokens for ${s.name}`
          )
          return {
            ...s,
            refreshmentReceived: next,
            refreshmentToken: next,
          }
        }
        return s
      })
    )
  }

  // Export CSV matching user spreadsheet columns
  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Degree',
      'Program',
      'Registration Number',
      'Name',
      'Degree Registered',
      'No. Of guest & Token',
      'Bundle ID',
      'Refreshment Received',
    ]

    const rows = filteredStudents.map((s, idx) => {
      const guestCount = s.numberOfGuests ?? 0
      const totalTokens = guestCount + 1
      return [
        idx + 1,
        s.level || 'UG',
        s.program || s.department,
        s.registrationNumber || s.id,
        s.name,
        s.degreeRegistered || 'Yes',
        `${guestCount} Guests (${totalTokens} Tokens)`,
        s.bundleId || '—',
        s.refreshmentReceived || 'No',
      ]
    })

    exportToCSV(`srm_refreshments_ledger_${Date.now()}`, headers, rows)
  }

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [filteredStudents])

  // Key KPI Metrics
  const totalInPerson = students.filter((s) => s.degreeMode === 'In-Person').length
  const totalTokensAllocated = students.reduce(
    (acc, s) => acc + (s.degreeMode === 'In-Person' ? (s.numberOfGuests || 0) + 1 : 0),
    0
  )
  const tokensDistributedCount = students.filter((s) => s.refreshmentReceived === 'Yes').length
  const totalTokensDistributed = students.reduce(
    (acc, s) => acc + (s.refreshmentReceived === 'Yes' ? (s.numberOfGuests || 0) + 1 : 0),
    0
  )

  // Scanner search filtering
  const scannedStudents = useMemo(() => {
    if (!scanQuery.trim()) return []
    const q = scanQuery.trim().toLowerCase()
    return students.filter(
      (s) =>
        (s.registrationNumber || s.id).toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q)
    )
  }, [students, scanQuery])

  return (
    <div className="page reg-desk-page">
      {/* Welcome & Actions */}
      <section className="welcome">
        <div>
          <h2>Refreshments</h2>
          <p>
            Convocation 2026 Refreshment Tokens & Meal Boxes · Distribution, Guest Counts & Token
            Redemption
          </p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" onClick={handleExportCSV} type="button">
            <Download size={15} />
            Export CSV
          </button>
          <button
            className="primary"
            onClick={() => {
              setScannerOpen(true)
              setScanQuery('')
            }}
            type="button"
          >
            <QrCode size={15} />
            Scan QR / Token Check-In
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
            <small>Total Expected Attendees</small>
            <strong>{totalInPerson}</strong>
            <em>Confirmed In-Person</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <Ticket size={18} />
          </span>
          <p>
            <small>Total Tokens Allocated</small>
            <strong>{totalTokensAllocated}</strong>
            <em>Candidate + Guest Meals</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Coffee size={18} />
          </span>
          <p>
            <small>Graduands Redeemed</small>
            <strong>{tokensDistributedCount}</strong>
            <em>
              {((tokensDistributedCount / (students.length || 1)) * 100).toFixed(1)}% Distributed
            </em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <Utensils size={18} />
          </span>
          <p>
            <small>Meal Boxes Distributed</small>
            <strong>{totalTokensDistributed}</strong>
            <em>{totalTokensAllocated - totalTokensDistributed} Remaining</em>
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

      {/* Refreshments Table matching uploaded image */}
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
                  courseFilter && courseFilter !== 'All' ? `Program: ${courseFilter}` : null,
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
                <th>No. Of guest & Token</th>
                <th>Bundle ID</th>
                <th>Refreshment Received</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, idx) => {
                const isTokenDone = s.refreshmentReceived === 'Yes'
                const guestCount = s.numberOfGuests ?? 0
                const totalTokens = guestCount + 1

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
                      <span
                        className={
                          s.degreeRegistered === 'Yes' ? 'table-badge-yes' : 'table-badge-no'
                        }
                      >
                        {s.degreeRegistered || 'Yes'}
                      </span>
                    </td>

                    {/* 6. No. Of guest & Token */}
                    <td>
                      <span className="table-guest-pill">
                        {guestCount} Guests ({totalTokens} Tokens)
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

                    {/* 7. Refreshment Received */}
                    <td>
                      <button
                        className={`reg-desk-toggle-btn ${isTokenDone ? 'is-issued' : 'is-pending'}`}
                        onClick={() => toggleRefreshment(s.id)}
                        title="Click to toggle Refreshment Received"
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

                    {/* 8. Action */}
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
                <Coffee size={20} className="text-blue" />
                <h3>Quick Refreshment Token Redemption</h3>
              </div>
              <button
                className="close-modal-btn"
                onClick={() => setScannerOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-content">
              <div className="scanner-search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Scan barcode or type Registration Number (e.g. RA2211003010198)..."
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  autoFocus
                />
                {scanQuery && (
                  <button className="clear-scan-btn" onClick={() => setScanQuery('')}>
                    <X size={14} />
                  </button>
                )}
              </div>

              {scanQuery && scannedStudents.length === 0 && (
                <div className="scanner-no-results">
                  <p>No graduand found matching "{scanQuery}"</p>
                </div>
              )}

              {scannedStudents.length > 0 && (
                <div className="scanner-results-list">
                  {scannedStudents.map((s) => {
                    const isTokenDone = s.refreshmentReceived === 'Yes'
                    const guestCount = s.numberOfGuests ?? 0
                    const totalTokens = guestCount + 1

                    return (
                      <div key={s.id} className="scanner-card">
                        <div className="scanner-card-left">
                          <h4>{s.name}</h4>
                          <span className="scanner-reg-badge">{s.registrationNumber || s.id}</span>
                          <span className="scanner-dept-badge">{s.program || s.department}</span>
                          <span className="scanner-seat-badge">
                            {guestCount} Guests · {totalTokens} Total Meal Tokens
                          </span>
                        </div>

                        <div className="scanner-card-right">
                          <div className="scanner-status-indicators">
                            <span
                              className={`pill-indicator ${
                                isTokenDone ? 'active-green' : 'pending-red'
                              }`}
                            >
                              Status: {isTokenDone ? 'Tokens Distributed' : 'Tokens Pending'}
                            </span>
                          </div>

                          <div className="scanner-action-buttons">
                            <button
                              className={`modal-action-btn ${isTokenDone ? '' : 'primary'}`}
                              onClick={() => toggleRefreshment(s.id)}
                            >
                              <Coffee size={14} />
                              {isTokenDone ? 'Revoke Tokens' : `Issue ${totalTokens} Tokens`}
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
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

export default RefreshmentsPage
