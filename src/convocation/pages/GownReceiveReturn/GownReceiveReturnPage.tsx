import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Download,
  MoreHorizontal,
  QrCode,
  RotateCcw,
  ScanFace,
  Shirt,
  Tag,
  Users,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import type { Student } from '../../types'
import {
  ConvocationDetailDrawer,
  RegistrationNumberButton,
  ConvocationTablePagination,
  QRScannerCamera,
  QRStudentApprovalCard,
  useConvocationPagination,
  useConvocationStudentTable,
} from '../../components/common'
import { exportToCSV } from '../../utils'

interface GownReceiveReturnPageProps {
  query: string
  levelFilter: string
  degreeFilterId?: number | null
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

const DEFAULT_PAGE_SIZE = 10

const gownFallbackStudents: Student[] = initialStudents.map((student, index) => ({
  ...student,
  gownReceived:
    student.convocationGownPaid === 'Yes' ? (index % 3 === 0 ? 'No' : 'Yes') : 'No',
  gownReturn:
    student.gownReturn ||
    (student.convocationGownPaid === 'Yes' && index % 2 === 0 ? 'Yes' : 'No'),
}))

export function GownReceiveReturnPage({
  query,
  levelFilter,
  degreeFilterId = null,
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

  const {
    students,
    setStudents,
    isLoading: isLoadingStudents,
    loadError: studentLoadError,
  } = useConvocationStudentTable(gownFallbackStudents, query, degreeFilterId)

  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)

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

      const levelMatch =
        levelFilter === 'All' || s.degree === levelFilter || s.level === levelFilter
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

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedStudents,
    setCurrentPage,
    setPageSize,
  } = useConvocationPagination(
      filteredStudents,
      DEFAULT_PAGE_SIZE,
      [query, levelFilter, courseFilter, durationFilter, statusFilter].join('|'),
    )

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

  // Approve gown issuance; return remains a separate downstream action.
  const approveGownIssuance = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          setNotification(`Gown issued successfully to ${s.name}.`)
          return {
            ...s,
            gownReceived: 'Yes',
            gownReturn: 'No',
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
      'Convocation Gown Paid',
      'Gown Received',
      'Gown Return',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.degree || s.level || '—',
      s.program || s.department,
      s.registrationNumber || s.id,
      s.name,
      s.convocationGownPaid || 'Yes',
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
  const totalInPerson = gownFallbackStudents.filter((s) => s.degreeMode === 'In-Person').length
  const gownPaidCount = gownFallbackStudents.filter((s) => s.convocationGownPaid === 'Yes').length
  const gownReceivedCount = gownFallbackStudents.filter((s) => s.gownReceived === 'Yes').length
  const gownReturnedCount = gownFallbackStudents.filter((s) => s.gownReturn === 'Yes').length
  const gownInHandCount = gownFallbackStudents.filter(
    (s) => s.gownReceived === 'Yes' && s.gownReturn !== 'Yes'
  ).length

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
              setHasQrDetected(false)
              setScannerOpen(true)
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
            <span className="live-count-pill">
              {isLoadingStudents ? 'Loading students…' : `${filteredStudents.length} Students Listed`}
            </span>
            {studentLoadError && (
              <span className="filter-active-indicator" title={studentLoadError}>
                Live data unavailable · showing mock students
              </span>
            )}
            {(query ||
              (levelFilter && levelFilter !== 'All') ||
              (courseFilter && courseFilter !== 'All') ||
              (durationFilter && durationFilter !== 'All') ||
              (statusFilter && statusFilter !== 'All')) && (
              <span className="filter-active-indicator">
                Filters active: {[
                  query ? `Search: "${query}"` : null,
                  levelFilter && levelFilter !== 'All' ? `Degree: ${levelFilter}` : null,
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
          <table className="convocation-sticky-table convocation-workflow-table">
            <thead>
              <tr>
                <th className="sno-th">S.No.</th>
                {/* Columns exactly matching user uploaded screenshot */}
                <th className="degree-th">Degree</th>
                <th>Program</th>
                <th>Registration Numer</th>
                <th>Name</th>
                <th>Convocation Gown paid</th>
                <th>Gown Received</th>
                <th>Gown Return</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.map((s, idx) => {
                const isReceived = s.gownReceived === 'Yes'
                const isReturned = s.gownReturn === 'Yes'

                return (
                  <tr key={s.id}>
                    {/* S.No */}
                    <td className="sno-td">
                      <span className="table-sno">{(currentPage - 1) * pageSize + idx + 1}</span>
                    </td>

                    {/* 1. Degree */}
                    <td>
                      <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>
                        {s.degree || s.level || '—'}
                      </span>
                    </td>

                    {/* 2. Program */}
                    <td>
                      <span className="table-course-badge">{s.program || s.department}</span>
                    </td>

                    {/* 3. Registration Numer */}
                    <td>
                      <RegistrationNumberButton value={s.registrationNumber || s.id} onClick={() => setSelectedStudent(s)} />
                    </td>

                    {/* 4. Name */}
                    <td>
                      <strong className="table-student-name">{s.name}</strong>
                    </td>

                    {/* 5. Convocation Gown paid */}
                    <td>
                      <span
                        className={
                          s.convocationGownPaid === 'Yes' ? 'table-badge-yes' : 'table-badge-no'
                        }
                      >
                        {s.convocationGownPaid || 'Yes'}
                      </span>
                    </td>

                    {/* 6. Gown Received */}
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

                    {/* 7. Gown Return */}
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
        <ConvocationTablePagination
          currentPage={currentPage}
          totalItems={filteredStudents.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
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
              <QRScannerCamera onDetected={() => setHasQrDetected(true)} />
              {hasQrDetected && gownFallbackStudents[0] && (
                <QRStudentApprovalCard
                  student={gownFallbackStudents[0]}
                  actionDescription="Approve this student to confirm gown issuance. Gown return remains pending."
                  onApprove={() => {
                    approveGownIssuance(gownFallbackStudents[0].id)
                    setScannerOpen(false)
                  }}
                />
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

export default GownReceiveReturnPage
