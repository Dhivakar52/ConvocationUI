import { useCallback, useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Coffee,
  Download,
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
  QRScannerCamera,
  QRStudentApprovalCard,
  useConvocationStudentTable,
} from '../../components/common'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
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

  // Toggle Refreshment Received
  const toggleRefreshment = useCallback((id: string) => {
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
  }, [setStudents])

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

  const refreshmentFilterFields = useMemo<ModuleFilterField[]>(() => [
    { label: 'Degree', key: 'degree', type: 'select', options: Array.from(new Set(students.map((s) => s.degree || s.level).filter(Boolean) as string[])) },
    { label: 'Program', key: 'program', type: 'select', options: Array.from(new Set(students.map((s) => s.program || s.department).filter(Boolean) as string[])) },
    { label: 'Refreshment Received', key: 'refreshmentReceived', type: 'select', options: ['Yes', 'No'] },
  ], [students])

  const refreshmentColumns = useMemo<ColumnDef<Student>[]>(() => [
    { id: 'sno', header: 'S.No.', enableSorting: false, enableHiding: false, width: 68, render: (_val, _s, index) => <span className="table-sno">{index + 1}</span> },
    { id: 'degree', accessorKey: 'degree', header: 'Degree', render: (_val, s) => <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>{s.degree || s.level || '—'}</span> },
    { id: 'program', accessorKey: 'program', header: 'Program', render: (_val, s) => <span className="table-course-badge">{s.program || s.department}</span> },
    { id: 'registrationNumber', accessorKey: 'registrationNumber', header: 'Registration No.', render: (_val, s) => <RegistrationNumberButton value={s.registrationNumber || s.id} onClick={() => setSelectedStudent(s)} /> },
    { id: 'name', accessorKey: 'name', header: 'Name', enableHiding: false, render: (_val, s) => <strong className="table-student-name">{s.name}</strong> },
    {
      id: 'guestAndTokens',
      header: 'No. of Guest & Token',
      accessorFn: (s) => getGuestCount(s) + 1,
      render: (_val, s) => {
        const guestCount = getGuestCount(s)
        const totalTokens = guestCount + 1
        return (
          <span className="table-guest-pill">
            {guestCount} {guestCount === 1 ? 'Guest' : 'Guests'} ({totalTokens} Tokens)
          </span>
        )
      },
    },
    {
      id: 'refreshmentReceived',
      accessorKey: 'refreshmentReceived',
      header: 'Refreshment Received',
      render: (_val, s) => {
        const isTokenDone = s.refreshmentReceived === 'Yes'
        return (
          <button className={`reg-desk-toggle-btn ${isTokenDone ? 'is-issued' : 'is-pending'}`} onClick={() => toggleRefreshment(s.id)} title="Click to toggle Refreshment Received" type="button">
            {isTokenDone ? <><Check size={12} /> Yes</> : 'No'}
          </button>
        )
      },
    },
    { id: 'action', header: 'Action', enableSorting: false, enableHiding: false, meta: { type: 'actions', sticky: 'right' }, width: 76, render: (_val, s) => <ActionMenu<Student> item={s} onView={(student) => setSelectedStudent(student)} /> },
  ], [toggleRefreshment])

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

      <StandardModuleTable<Student>
        eyebrow="Convocation Operations"
        title="Refreshments"
        subtitle={studentLoadError ? 'Live data unavailable · showing mock students' : undefined}
        icon={Utensils}
        columns={refreshmentColumns}
        data={filteredStudents}
        rowKey="id"
        isLoading={isLoadingStudents}
        searchPlaceholder="Search name, reg no, degree or program..."
        filterFields={refreshmentFilterFields}
        itemLabel="students"
        emptyMessage="No refreshment records found."
        onExport={handleExportCSV}
      />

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
