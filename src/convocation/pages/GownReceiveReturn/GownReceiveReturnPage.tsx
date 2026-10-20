import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Download,
  Package,
  QrCode,
  RotateCcw,
  ScanFace,
  Search,
  Shirt,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import type { Student } from '../../types'
import { exportToCSV, formatSeatNumber } from '../../utils'

interface GownReceiveReturnPageProps {
  query: string
  levelFilter: string
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

export function GownReceiveReturnPage({
  query,
  levelFilter,
  courseFilter,
  durationFilter,
  statusFilter,
  onNavigateToVerification,
}: GownReceiveReturnPageProps) {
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

  // Enhanced students with gownReceived and gownReturn
  const [students, setStudents] = useState<Student[]>(() => {
    return initialStudents.map((s, idx) => ({
      ...s,
      gownReceived: s.convocationGownPaid === 'Yes' ? (idx % 3 === 0 ? 'No' : 'Yes') : 'No',
      gownReturn: s.gownReturn || (s.convocationGownPaid === 'Yes' && idx % 2 === 0 ? 'Yes' : 'No'),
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
      } else if (statusFilter === 'GownPaid') {
        statusMatch = s.convocationGownPaid === 'Yes'
      } else if (statusFilter === 'GownPending') {
        statusMatch = s.convocationGownPaid === 'No'
      } else if (statusFilter === 'GownReceived') {
        statusMatch = s.gownReceived === 'Yes'
      } else if (statusFilter === 'GownNotReceived') {
        statusMatch = s.gownReceived === 'No'
      } else if (statusFilter === 'GownReturned') {
        statusMatch = s.gownReturn === 'Yes'
      } else if (statusFilter === 'GownNotReturned') {
        statusMatch = s.gownReturn !== 'Yes'
      }

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, durationFilter, statusFilter])

  // Toggle Gown Received
  const toggleGownReceived = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.gownReceived === 'Yes' ? 'No' : 'Yes'
          setNotification(
            next === 'Yes'
              ? `Gown marked as Received for ${s.name} (${s.registrationNumber || s.id})`
              : `Gown receipt revoked for ${s.name}`
          )
          return {
            ...s,
            gownReceived: next,
            gownReturn: next === 'No' ? 'No' : s.gownReturn,
          }
        }
        return s
      })
    )
  }

  // Toggle Gown Return
  const toggleGownReturn = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.gownReturn === 'Yes' ? 'No' : 'Yes'
          setNotification(
            next === 'Yes'
              ? `Gown marked as Returned by ${s.name} (${s.registrationNumber || s.id})`
              : `Gown return revoked for ${s.name}`
          )
          return {
            ...s,
            gownReturn: next,
            gownReceived: next === 'Yes' ? 'Yes' : s.gownReceived,
          }
        }
        return s
      })
    )
  }

  // Complete both Gown Received & Returned
  const markBothComplete = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          setNotification(`Gown returned & cleared for ${s.name}! Deposit eligible.`)
          return {
            ...s,
            gownReceived: 'Yes',
            gownReturn: 'Yes',
          }
        }
        return s
      })
    )
  }

  // Export CSV
  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No.',
      'Degree',
      'Program',
      'Registration Number',
      'Name',
      'Degree Registered',
      'Convocation Gown Paid',
      'Bundle ID',
      'Gown Received',
      'Gown Return',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.level || 'UG',
      s.program || s.department,
      s.registrationNumber || s.id,
      s.name,
      s.degreeRegistered || 'Yes',
      s.convocationGownPaid || 'Yes',
      s.bundleId || '—',
      s.gownReceived || 'No',
      s.gownReturn || 'No',
    ])

    exportToCSV(`srm_gown_receive_return_${Date.now()}`, headers, rows)
  }, [filteredStudents])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // Key KPI metrics
  const totalInPerson = students.filter((s) => s.degreeMode === 'In-Person').length
  const gownPaidCount = students.filter((s) => s.convocationGownPaid === 'Yes').length
  const gownReceivedCount = students.filter((s) => s.gownReceived === 'Yes').length
  const gownReturnedCount = students.filter((s) => s.gownReturn === 'Yes').length
  const gownInHandCount = students.filter(
    (s) => s.gownReceived === 'Yes' && s.gownReturn !== 'Yes'
  ).length

  // Quick scanner candidate matching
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
          <h2>Gown Receive and return</h2>
          <p>
            Verify gown payment receipt, distribute convocation robes, and manage gown returns with
            real-time inventory reconciliation.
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
            Scan QR / Gown Check-In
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
            <Tag size={18} />
          </span>
          <p>
            <small>Gown Fee Paid</small>
            <strong>{gownPaidCount}</strong>
            <em>{((gownPaidCount / (students.length || 1)) * 100).toFixed(1)}% Fee Cleared</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Shirt size={18} />
          </span>
          <p>
            <small>Gown Received / Issued</small>
            <strong>{gownReceivedCount}</strong>
            <em>{((gownReceivedCount / (students.length || 1)) * 100).toFixed(1)}% Distributed</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <RotateCcw size={18} />
          </span>
          <p>
            <small>Gown Returned</small>
            <strong>{gownReturnedCount}</strong>
            <em>{gownInHandCount} In Student Hand</em>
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

      {/* Gown Receive and return Table */}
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
                <th>Convocation Gown paid</th>
                <th>Bundle ID</th>
                <th>Gown Received</th>
                <th>Gown Return</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, idx) => {
                const isReceived = s.gownReceived === 'Yes'
                const isReturned = s.gownReturn === 'Yes'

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

                    {/* 6. Convocation Gown paid */}
                    <td>
                      <span
                        className={
                          s.convocationGownPaid === 'Yes' ? 'table-badge-yes' : 'table-badge-no'
                        }
                      >
                        {s.convocationGownPaid || 'Yes'}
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

                    {/* 7. Gown Received */}
                    <td>
                      <button
                        className={`reg-desk-toggle-btn ${isReceived ? 'is-issued' : 'is-pending'}`}
                        onClick={() => toggleGownReceived(s.id)}
                        title="Click to toggle Gown Received status"
                        type="button"
                      >
                        {isReceived ? (
                          <>
                            <Check size={12} /> Yes
                          </>
                        ) : (
                          'No'
                        )}
                      </button>
                    </td>

                    {/* 8. Gown Return */}
                    <td>
                      <button
                        className={`reg-desk-toggle-btn ${isReturned ? 'is-issued' : 'is-pending'}`}
                        onClick={() => toggleGownReturn(s.id)}
                        title="Click to toggle Gown Return status"
                        type="button"
                      >
                        {isReturned ? (
                          <>
                            <Check size={12} /> Yes
                          </>
                        ) : (
                          'No'
                        )}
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
                <Shirt size={20} className="text-blue" />
                <h3>Quick Gown Check-In & Return</h3>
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
                    const isReceived = s.gownReceived === 'Yes'
                    const isReturned = s.gownReturn === 'Yes'
                    const isAllDone = isReceived && isReturned

                    return (
                      <div key={s.id} className="scanner-card">
                        <div className="scanner-card-left">
                          <h4>{s.name}</h4>
                          <span className="scanner-reg-badge">{s.registrationNumber || s.id}</span>
                          <span className="scanner-dept-badge">{s.program || s.department}</span>
                          <span className="scanner-seat-badge">
                            Seat: {formatSeatNumber(s.seatNumber || s.seat)}
                          </span>
                        </div>

                        <div className="scanner-card-right">
                          <div className="scanner-status-indicators">
                            <span
                              className={`pill-indicator ${
                                isReceived ? 'active-green' : 'pending-red'
                              }`}
                            >
                              Gown Received: {isReceived ? 'Yes' : 'No'}
                            </span>
                            <span
                              className={`pill-indicator ${
                                isReturned ? 'active-green' : 'pending-red'
                              }`}
                            >
                              Gown Return: {isReturned ? 'Yes' : 'No'}
                            </span>
                          </div>

                          <div className="scanner-action-buttons">
                            <button
                              className="modal-action-btn"
                              onClick={() => toggleGownReceived(s.id)}
                            >
                              <Shirt size={14} />
                              {isReceived ? 'Revoke Receipt' : 'Receive Gown'}
                            </button>
                            <button
                              className="modal-action-btn"
                              onClick={() => toggleGownReturn(s.id)}
                            >
                              <RotateCcw size={14} />
                              {isReturned ? 'Revoke Return' : 'Return Gown'}
                            </button>
                            <button
                              className="modal-action-btn primary"
                              onClick={() => {
                                markBothComplete(s.id)
                                setScannerOpen(false)
                              }}
                              disabled={isAllDone}
                            >
                              <Sparkles size={14} />
                              {isAllDone ? 'Completed' : 'Clear Return'}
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
    </div>
  )
}

export default GownReceiveReturnPage
