import { useCallback, useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Coffee,
  Download,
  MoreHorizontal,
  QrCode,
  ScanFace,
  Ticket,
  Users,
  Utensils,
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

interface RefreshmentsPageProps {
  query: string
  levelFilter: string
  degreeFilterId?: number | null
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

const DEFAULT_PAGE_SIZE = 10

const getGuestCount = (student: Student) =>
  Math.min(Math.max(student.numberOfGuests ?? 0, 0), 1)

const refreshmentFallbackStudents: Student[] = initialStudents.map((student, index) => ({
  ...student,
  refreshmentReceived:
    student.refreshmentToken === 'Yes' || index % 2 === 0 ? 'Yes' : 'No',
  numberOfGuests: Math.min(
    Math.max(student.numberOfGuests ?? (student.degreeMode === 'Online' ? 0 : 1), 0),
    1,
  ),
}))

export function RefreshmentsPage({
  query,
  levelFilter,
  degreeFilterId = null,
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
  const {
    students,
    setStudents,
    isLoading: isLoadingStudents,
    loadError: studentLoadError,
  } = useConvocationStudentTable(refreshmentFallbackStudents, query, degreeFilterId)

  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)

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

  // Toggle Refreshment Received
  const toggleRefreshment = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.refreshmentReceived === 'Yes' ? 'No' : 'Yes'
          const tokenCount = getGuestCount(s) + 1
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

  const approveRefreshment = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        const tokenCount = getGuestCount(s) + 1
        setNotification(`${tokenCount} refreshment tokens issued successfully to ${s.name}.`)
        return { ...s, refreshmentReceived: 'Yes', refreshmentToken: 'Yes' }
      })
    )
  }

  // Export CSV matching user spreadsheet columns
  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No.',
      'Degree',
      'Program',
      'Registration Number',
      'Name',
      'No. Of guest & Token',
      'Refreshment Received',
    ]

    const rows = filteredStudents.map((s, idx) => {
      const guestCount = getGuestCount(s)
      const totalTokens = guestCount + 1
      return [
        idx + 1,
        s.degree || s.level || '—',
        s.program || s.department,
        s.registrationNumber || s.id,
        s.name,
        `${guestCount} ${guestCount === 1 ? 'Guest' : 'Guests'} (${totalTokens} Tokens)`,
        s.refreshmentReceived || 'No',
      ]
    })

    exportToCSV(`srm_refreshments_ledger_${Date.now()}`, headers, rows)
  }, [filteredStudents])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // Key KPI Metrics
  const totalInPerson = refreshmentFallbackStudents.filter((s) => s.degreeMode === 'In-Person').length
  const totalTokensAllocated = refreshmentFallbackStudents.reduce(
    (acc, s) => acc + (s.degreeMode === 'In-Person' ? getGuestCount(s) + 1 : 0),
    0
  )
  const tokensDistributedCount = refreshmentFallbackStudents.filter(
    (s) => s.refreshmentReceived === 'Yes',
  ).length
  const totalTokensDistributed = refreshmentFallbackStudents.reduce(
    (acc, s) => acc + (s.refreshmentReceived === 'Yes' ? getGuestCount(s) + 1 : 0),
    0
  )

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
              setHasQrDetected(false)
              setScannerOpen(true)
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
                <th>No. Of guest & Token</th>
                <th>Refreshment Received</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.map((s, idx) => {
                const isTokenDone = s.refreshmentReceived === 'Yes'
                const guestCount = getGuestCount(s)
                const totalTokens = guestCount + 1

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

                    {/* 5. No. Of guest & Token */}
                    <td>
                      <span className="table-guest-pill">
                        {guestCount} {guestCount === 1 ? 'Guest' : 'Guests'} ({totalTokens} Tokens)
                      </span>
                    </td>

                    {/* 6. Refreshment Received */}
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

                    {/* 7. Action */}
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
              <QRScannerCamera onDetected={() => setHasQrDetected(true)} />
              {hasQrDetected && refreshmentFallbackStudents[0] && (
                <QRStudentApprovalCard
                  student={refreshmentFallbackStudents[0]}
                  actionDescription="Approve this student to issue the student and guest refreshment tokens."
                  onApprove={() => {
                    approveRefreshment(refreshmentFallbackStudents[0].id)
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

export default RefreshmentsPage
