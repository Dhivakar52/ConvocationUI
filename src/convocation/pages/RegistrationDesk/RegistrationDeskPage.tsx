import { useCallback, useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Coffee,
  Download,
  QrCode,
  ScanFace,
  Tag,
  UserCheck,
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
} from '../../components/common'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
import { exportToCSV, formatSeatNumber, isSeatNotApplicable } from '../../utils'

interface RegistrationDeskPageProps {
  query: string
  levelFilter: string
  degreeFilterId?: number | null
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

const registrationDeskFallbackStudents = initialStudents.map((student, index) => ({
  ...student,
  tagIssued: student.tag === 'Issued' || index % 2 === 0 ? 'Yes' as const : 'No' as const,
  refreshmentToken:
    student.tag === 'Issued' && index % 3 !== 0
      ? 'Yes' as const
      : index % 2 === 0
        ? 'Yes' as const
        : 'No' as const,
}))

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
  const [students, setStudents] = useState<Student[]>(() => [...registrationDeskFallbackStudents])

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
      } else if (statusFilter === 'TagIssued') {
        statusMatch = s.tagIssued === 'Yes'
      } else if (statusFilter === 'TagPending') {
        statusMatch = s.tagIssued === 'No'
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

  // Approve the Registration Desk check-in without changing downstream workflows.
  const approveRegistrationCheckIn = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          setNotification(`${s.name} checked in successfully at the Registration Desk.`)
          return {
            ...s,
            registration: 'Complete',
            convocationRegistered: 'Yes',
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
      'No. of Guests',
      'Seat No.',
      'Tag Issued',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.level || 'UG',
      s.program || s.department,
      s.registrationNumber || s.id,
      s.name,
      Math.min(Math.max(s.numberOfGuests || 0, 0), 1),
      formatSeatNumber(s.seatNumber || s.seat),
      s.tagIssued || 'No',
    ])

    exportToCSV(`srm_registration_desk_${Date.now()}`, headers, rows)
  }, [filteredStudents])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // Quick stats
  const totalInPerson = registrationDeskFallbackStudents.filter(
    (student) => student.degreeMode === 'In-Person',
  ).length
  const tagsIssuedCount = registrationDeskFallbackStudents.filter(
    (student) => student.tagIssued === 'Yes',
  ).length
  const tokensIssuedCount = registrationDeskFallbackStudents.filter(
    (student) => student.refreshmentToken === 'Yes',
  ).length
  const bothIssuedCount = registrationDeskFallbackStudents.filter(
    (student) => student.tagIssued === 'Yes' && student.refreshmentToken === 'Yes',
  ).length

  const registrationFilterFields = useMemo<ModuleFilterField[]>(() => [
    { label: 'Degree', key: 'degree', type: 'select', options: Array.from(new Set(students.map((s) => s.degree || s.level).filter(Boolean) as string[])) },
    { label: 'Program', key: 'program', type: 'select', options: Array.from(new Set(students.map((s) => s.program || s.department).filter(Boolean) as string[])) },
    { label: 'Tag Issued', key: 'tagIssued', type: 'select', options: ['Yes', 'No'] },
  ], [students])

  const registrationColumns = useMemo<ColumnDef<Student>[]>(() => [
    { id: 'sno', header: 'S.No.', enableSorting: false, enableHiding: false, width: 68, render: (_val, _s, index) => <span className="table-sno">{index + 1}</span> },
    { id: 'degree', accessorKey: 'degree', header: 'Degree', render: (_val, s) => <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>{s.degree || s.level || '—'}</span> },
    { id: 'program', accessorKey: 'program', header: 'Program', render: (_val, s) => <span className="table-course-badge">{s.program || s.department}</span> },
    { id: 'registrationNumber', accessorKey: 'registrationNumber', header: 'Registration No.', render: (_val, s) => <RegistrationNumberButton value={s.registrationNumber || s.id} onClick={() => setSelectedStudent(s)} /> },
    { id: 'name', accessorKey: 'name', header: 'Name', enableHiding: false, render: (_val, s) => <strong className="table-student-name">{s.name}</strong> },
    { id: 'numberOfGuests', accessorKey: 'numberOfGuests', header: 'No. of Guests', render: (_val, s) => <span className="table-guest-pill">{Math.min(Math.max(s.numberOfGuests || 0, 0), 1)}</span> },
    { id: 'seatNumber', accessorKey: 'seatNumber', header: 'Seat No.', render: (_val, s) => <span className={`table-seat-pill ${isSeatNotApplicable(s.seatNumber || s.seat) ? 'unallocated' : ''}`}>{formatSeatNumber(s.seatNumber || s.seat)}</span> },
    {
      id: 'tagIssued',
      accessorKey: 'tagIssued',
      header: 'Tag Issued',
      render: (_val, s) => {
        const isTagDone = s.tagIssued === 'Yes'
        return (
          <button className={`reg-desk-toggle-btn ${isTagDone ? 'is-issued' : 'is-pending'}`} onClick={() => toggleTag(s.id)} title="Click to toggle Tag Issued" type="button">
            {isTagDone ? <><Check size={12} /> Yes</> : 'No'}
          </button>
        )
      },
    },
    { id: 'action', header: 'Action', enableSorting: false, enableHiding: false, meta: { type: 'actions', sticky: 'right' }, width: 76, render: (_val, s) => <ActionMenu<Student> item={s} onView={(student) => setSelectedStudent(student)} /> },
  ], [])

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
          <button
            className="primary"
            onClick={() => {
              setHasQrDetected(false)
              setScannerOpen(true)
            }}
            type="button"
          >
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
            <em>{((tagsIssuedCount / (registrationDeskFallbackStudents.length || 1)) * 100).toFixed(1)}% Issued</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Coffee size={18} />
          </span>
          <p>
            <small>Refreshment Tokens</small>
            <strong>{tokensIssuedCount}</strong>
            <em>{((tokensIssuedCount / (registrationDeskFallbackStudents.length || 1)) * 100).toFixed(1)}% Distributed</em>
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

      <StandardModuleTable<Student>
        eyebrow="Convocation Operations"
        title="Registration Desk"
        icon={UserCheck}
        columns={registrationColumns}
        data={filteredStudents}
        rowKey="id"
        searchPlaceholder="Search name, reg no, degree or seat..."
        filterFields={registrationFilterFields}
        itemLabel="students"
        emptyMessage="No registration desk records found."
        onExport={handleExportCSV}
      />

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
              <p>Scan attendee's Convocation QR code to continue:</p>
              <QRScannerCamera onDetected={() => setHasQrDetected(true)} />
              {hasQrDetected && registrationDeskFallbackStudents[0] && (
                <QRStudentApprovalCard
                  student={registrationDeskFallbackStudents[0]}
                  actionDescription="Approve this student to complete Registration Desk check-in."
                  onApprove={() => {
                    approveRegistrationCheckIn(registrationDeskFallbackStudents[0].id)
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

export default RegistrationDeskPage
