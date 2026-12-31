import { useCallback, useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Award,
  CheckCircle2,
  Download,
  GraduationCap,
  Package,
  QrCode,
  ScanFace,
  UserCheck,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import {
  buildCertificateBundleGroups,
  createCertificateBundleRoster,
  readBundleAssignments,
} from '../../data/bundleAssignments'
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

interface CertificateBundlePageProps {
  query: string
  levelFilter: string
  degreeFilterId?: number | null
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

const certificateBundleStudents = createCertificateBundleRoster(initialStudents, 1)
const certificateBundleGroups = buildCertificateBundleGroups(certificateBundleStudents)
const bundleIdByStudentId = new Map(
  certificateBundleGroups.flatMap((bundle) =>
    bundle.students.map((student) => [student.id, bundle.id] as const),
  ),
)

const formatStudyModeCode = (value?: string): string => {
  const normalized = (value || '').trim().toLowerCase()
  if (normalized === 'online education' || normalized === 'online' || normalized === 'oe') {
    return 'OE'
  }
  if (normalized === 'distance education' || normalized === 'distance' || normalized === 'de') {
    return 'DE'
  }
  return value?.trim() || '—'
}

const certificateFallbackStudents: Student[] = certificateBundleStudents.map((student) => {
  return {
    ...student,
    bundleId: bundleIdByStudentId.get(student.id),
    facultyAssigned: undefined,
    degreeMode: student.degreeMode || 'In-Person',
    convocationRegistered: student.convocationRegistered || 'Yes',
  }
})

export function CertificateBundlePage({
  query,
  levelFilter,
  degreeFilterId = null,
  courseFilter,
  durationFilter,
  statusFilter,
  onNavigateToVerification,
}: CertificateBundlePageProps) {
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
  } = useConvocationStudentTable(certificateFallbackStudents, query, degreeFilterId)

  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)

  useEffect(() => {
    const applyBundleAssignments = () => {
      const savedAssignments = readBundleAssignments()
      setStudents((currentStudents) => {
        let changed = false
        const restoredStudents = currentStudents.map((student) => {
          const savedFaculty = student.bundleId ? savedAssignments[student.bundleId] : undefined
          if (savedFaculty === student.facultyAssigned) return student
          changed = true
          return { ...student, facultyAssigned: savedFaculty }
        })
        return changed ? restoredStudents : currentStudents
      })

      setSelectedStudent((currentStudent) => {
        if (!currentStudent) return currentStudent
        const savedFaculty = currentStudent.bundleId
          ? savedAssignments[currentStudent.bundleId]
          : undefined
        return savedFaculty === currentStudent.facultyAssigned
          ? currentStudent
          : { ...currentStudent, facultyAssigned: savedFaculty }
      })
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'convocation-certificate-bundle-assignments-v2') {
        applyBundleAssignments()
      }
    }

    applyBundleAssignments()
    window.addEventListener('convocation-bundle-assignments-updated', applyBundleAssignments)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('convocation-bundle-assignments-updated', applyBundleAssignments)
      window.removeEventListener('storage', handleStorage)
    }
  }, [setStudents])

  // Filter students based on header controls
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = query.trim().toLowerCase()
      const searchMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.registrationNumber || s.id).toLowerCase().includes(q) ||
        (s.program || s.department).toLowerCase().includes(q) ||
        (s.bundleId || '').toLowerCase().includes(q) ||
        (s.facultyAssigned || '').toLowerCase().includes(q) ||
        (s.seatNumber || s.seat).toLowerCase().includes(q)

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
      }

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, durationFilter, statusFilter])

  const approveHandover = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        setNotification(`Certificate bundle ${s.bundleId} handed over successfully to ${s.name}.`)
        return { ...s, bundleStatus: 'Handed Over' }
      })
    )
  }

  // Export CSV matching table columns
  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No',
      'Registration',
      'Student Name',
      'Official Email',
      'Mobile Number',
      'Degree',
      'Study Mode',
      'Bundle ID',
      'Faculty Assigned',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.registrationNumber || s.id,
      s.name,
      s.officialEmail || s.email || '—',
      s.mobileNumber || '—',
      s.degree || s.level || '—',
      formatStudyModeCode(s.graduationType || s.degreeMode),
      s.bundleId || 'BND-2026-001',
      s.facultyAssigned || 'Not assigned',
    ])

    exportToCSV(`srm_certificate_bundles_${Date.now()}`, headers, rows)
  }, [filteredStudents])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // Key KPI Metrics
  const totalStudents = certificateFallbackStudents.length
  const inPersonAttendees = certificateFallbackStudents.filter(
    (s) => s.degreeMode === 'In-Person',
  ).length
  const uniqueBundles = new Set(
    certificateFallbackStudents.map((s) => s.bundleId).filter(Boolean),
  ).size
  const uniqueFaculties = new Set(students.map((s) => s.facultyAssigned).filter(Boolean)).size

  const bundleFilterFields = useMemo<ModuleFilterField[]>(() => {
    const degrees = Array.from(new Set(students.map((s) => s.degree || s.level).filter(Boolean) as string[]))
    return [
      { label: 'Degree', key: 'degree', type: 'select', options: degrees },
      {
        label: 'Study Mode',
        key: 'graduationType',
        type: 'select',
        options: [
          { label: 'OE', value: 'OE' },
          { label: 'DE', value: 'DE' },
        ],
        match: (val, filterVal) =>
          formatStudyModeCode(String(val ?? '')) === filterVal,
      },
    ]
  }, [students])

  const bundleColumns = useMemo<ColumnDef<Student>[]>(() => [
    { id: 'sno', header: 'S.No', enableSorting: false, enableHiding: false, width: 68, render: (_val, _s, index) => <span className="table-sno">{index + 1}</span> },
    { id: 'registrationNumber', accessorKey: 'registrationNumber', header: 'Registration', render: (_val, s) => <RegistrationNumberButton value={s.registrationNumber || s.id} onClick={() => setSelectedStudent(s)} /> },
    { id: 'name', accessorKey: 'name', header: 'Student Name', enableHiding: false, render: (_val, s) => <strong className="table-student-name">{s.name}</strong> },
    { id: 'officialEmail', accessorKey: 'officialEmail', header: 'Official Email', render: (_val, s) => s.officialEmail || s.email || '—' },
    { id: 'mobileNumber', accessorKey: 'mobileNumber', header: 'Mobile Number', render: (_val, s) => <span className="tabular-nums">{s.mobileNumber || '—'}</span> },
    {
      id: 'studyMode',
      accessorKey: 'graduationType',
      accessorFn: (s) => formatStudyModeCode(s.graduationType || s.degreeMode),
      header: 'Study Mode',
      align: 'center',
      render: (_val, s) => {
        const mode = formatStudyModeCode(s.graduationType || s.degreeMode)
        return (
          <span
            className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${mode === 'OE'
                ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
          >
            {mode}
          </span>
        )
      },
    },
    { id: 'degree', accessorKey: 'degree', header: 'Degree', render: (_val, s) => <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>{s.degree || s.level || '—'}</span> },

    { id: 'bundleId', accessorKey: 'bundleId', header: 'Bundle ID', render: (_val, s) => s.bundleId ? <span className="table-bundle-pill"><Package size={12} /> {s.bundleId}</span> : <span className="muted">—</span> },
    { id: 'facultyAssigned', accessorKey: 'facultyAssigned', header: 'Faculty Assigned', render: (_val, s) => <div className={`bundle-faculty-display !rounded-[4px] ${s.facultyAssigned ? 'assigned' : 'unassigned'}`}><UserRoundCheck size={15} aria-hidden="true" /><span>{s.facultyAssigned || 'Not assigned'}</span></div> },
    { id: 'action', header: 'Action', enableSorting: false, enableHiding: false, meta: { type: 'actions', sticky: 'right' }, width: 76, render: (_val, s) => <ActionMenu<Student> item={s} onView={(student) => setSelectedStudent(student)} /> },
  ], [])

  return (
    <div className="page reg-desk-page">
      {/* Welcome & Actions */}
      <section className="welcome">
        <div>
          <h2>Certificate Bundle</h2>
          <p>
            Convocation 2026 Degree Certificates & Robe Bundles · Batch Packaging, Faculty
            Assignment & Hall Handover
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
            Scan QR / Lookup Bundle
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
            <GraduationCap size={18} />
          </span>
          <p>
            <small>Total Degree Certificates</small>
            <strong>{totalStudents}</strong>
            <em>Printed & Sealed</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <Users size={18} />
          </span>
          <p>
            <small>In-Person Presentees</small>
            <strong>{inPersonAttendees}</strong>
            <em>Confirmed Attendees</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Package size={18} />
          </span>
          <p>
            <small>Active Bundle Batches</small>
            <strong>{uniqueBundles}</strong>
            <em>Assigned to Desks</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <UserCheck size={18} />
          </span>
          <p>
            <small>Faculty Coordinators</small>
            <strong>{uniqueFaculties}</strong>
            <em>{uniqueFaculties > 0 ? 'Assigned for Handover' : 'Not Assigned'}</em>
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
        title="Certificate Bundles"
        subtitle={studentLoadError ? 'Live data unavailable · showing mock students' : undefined}
        icon={Package}
        columns={bundleColumns}
        data={filteredStudents}
        rowKey="id"
        isLoading={isLoadingStudents}
        searchPlaceholder="Search reg no, name, email, mobile, bundle..."
        searchField={(s) =>
          `${s.name} ${s.registrationNumber || s.id} ${s.officialEmail || s.email || ''} ${s.mobileNumber || ''} ${s.degree || s.level || ''} ${formatStudyModeCode(s.graduationType || s.degreeMode)} ${s.graduationType || ''} ${s.bundleId || ''} ${s.facultyAssigned || 'Not assigned'}`
        }
        filterFields={bundleFilterFields}
        itemLabel="students"
        emptyMessage="No certificate bundle records found."
        onExport={handleExportCSV}
      />

      {/* Quick QR / Barcode Scanner Modal */}
      {scannerOpen && (
        <div className="modal-backdrop">
          <div className="reg-scanner-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <Award size={20} className="text-blue" />
                <h3>Quick Certificate Bundle Lookup</h3>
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
              {hasQrDetected && certificateFallbackStudents[0] && (
                <QRStudentApprovalCard
                  student={certificateFallbackStudents[0]}
                  actionDescription="Approve this student to verify and hand over the assigned certificate bundle."
                  onApprove={() => {
                    approveHandover(certificateFallbackStudents[0].id)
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

export default CertificateBundlePage
