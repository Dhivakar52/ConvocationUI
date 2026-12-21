import { useState, useMemo, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Download,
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
  QRScannerCamera,
  QRStudentApprovalCard,
  useConvocationStudentTable,
} from '../../components/common'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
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

  // Toggle Gown Received
  const toggleGownReceived = useCallback((id: string) => {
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
  }, [setStudents])

  // Toggle Gown Return
  const toggleGownReturn = useCallback((id: string) => {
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
  }, [setStudents])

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

  const gownFilterFields = useMemo<ModuleFilterField[]>(() => [
    { label: 'Degree', key: 'degree', type: 'select', options: Array.from(new Set(students.map((s) => s.degree || s.level).filter(Boolean) as string[])) },
    { label: 'Program', key: 'program', type: 'select', options: Array.from(new Set(students.map((s) => s.program || s.department).filter(Boolean) as string[])) },
    { label: 'Gown Received', key: 'gownReceived', type: 'select', options: ['Yes', 'No'] },
    { label: 'Gown Return', key: 'gownReturn', type: 'select', options: ['Yes', 'No'] },
  ], [students])

  const gownColumns = useMemo<ColumnDef<Student>[]>(() => [
    { id: 'sno', header: 'S.No.', enableSorting: false, enableHiding: false, width: 68, render: (_val, _s, index) => <span className="table-sno">{index + 1}</span> },
    { id: 'degree', accessorKey: 'degree', header: 'Degree', render: (_val, s) => <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>{s.degree || s.level || '—'}</span> },
    { id: 'program', accessorKey: 'program', header: 'Program', render: (_val, s) => <span className="table-course-badge">{s.program || s.department}</span> },
    { id: 'registrationNumber', accessorKey: 'registrationNumber', header: 'Registration No.', render: (_val, s) => <RegistrationNumberButton value={s.registrationNumber || s.id} onClick={() => setSelectedStudent(s)} /> },
    { id: 'name', accessorKey: 'name', header: 'Name', enableHiding: false, render: (_val, s) => <strong className="table-student-name">{s.name}</strong> },
    { id: 'convocationGownPaid', accessorKey: 'convocationGownPaid', header: 'Convocation Gown Paid', render: (_val, s) => <span className={s.convocationGownPaid === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>{s.convocationGownPaid || 'Yes'}</span> },
    {
      id: 'gownReceived',
      accessorKey: 'gownReceived',
      header: 'Gown Received',
      render: (_val, s) => {
        const isReceived = s.gownReceived === 'Yes'
        return (
          <button className={`reg-desk-toggle-btn ${isReceived ? 'is-issued' : 'is-pending'}`} onClick={() => toggleGownReceived(s.id)} title="Click to toggle Gown Received status" type="button">
            {isReceived ? <><Check size={12} /> Yes</> : 'No'}
          </button>
        )
      },
    },
    {
      id: 'gownReturn',
      accessorKey: 'gownReturn',
      header: 'Gown Return',
      render: (_val, s) => {
        const isReturned = s.gownReturn === 'Yes'
        return (
          <button className={`reg-desk-toggle-btn ${isReturned ? 'is-issued' : 'is-pending'}`} onClick={() => toggleGownReturn(s.id)} title="Click to toggle Gown Return status" type="button">
            {isReturned ? <><Check size={12} /> Yes</> : 'No'}
          </button>
        )
      },
    },
    { id: 'action', header: 'Action', enableSorting: false, enableHiding: false, meta: { type: 'actions', sticky: 'right' }, width: 76, render: (_val, s) => <ActionMenu<Student> item={s} onView={(student) => setSelectedStudent(student)} /> },
  ], [toggleGownReceived, toggleGownReturn])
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
      <StandardModuleTable<Student>
        eyebrow="Convocation Operations"
        title="Gown Receive & Return"
        subtitle={studentLoadError ? 'Live data unavailable · showing mock students' : undefined}
        icon={Shirt}
        columns={gownColumns}
        data={filteredStudents}
        rowKey="id"
        isLoading={isLoadingStudents}
        searchPlaceholder="Search name, reg no, degree or program..."
        filterFields={gownFilterFields}
        itemLabel="students"
        emptyMessage="No gown records found."
        onExport={handleExportCSV}
      />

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
