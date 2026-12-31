import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  DoorOpen,
  Download,
  GraduationCap,
  Menu,
  QrCode,
  ScanFace,
  SquareChartGantt,
  UserCheck,
  Users,
  Utensils,
  X,
} from 'lucide-react'
import {
  REGISTRATION_DESK_MOCK_STUDENTS,
  type RegistrationDeskStudent,
  type YesNoStatus,
} from '../../data/registrationDeskMock'
import { students as initialLegacyStudents } from '../../data/mockData'
import { QRScannerCamera, QRStudentApprovalCard } from '../../components/common'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
import CustomPanel from '../../../common/CustomPanel'
import { exportToCSV } from '../../utils'

interface RegistrationDeskPageProps {
  query?: string
  levelFilter?: string
  degreeFilterId?: number | null
  courseFilter?: string
  durationFilter?: string
  statusFilter?: string
  onNavigateToVerification?: () => void
}

const DESK_SEARCH_KEYS: (keyof RegistrationDeskStudent)[] = [
  'registrationNumber',
  'studentName',
  'officialEmail',
  'mobileNumber',
  'studyMode',
  'degree',
]

const YES_NO_FILTER_OPTIONS = [
  { label: 'Yes', value: 'Yes' },
  { label: 'No', value: 'No' },
]

const renderYesNoBadge = (status: YesNoStatus) => {
  if (status === 'Yes') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d] whitespace-nowrap">
        <Check className="h-3 w-3 shrink-0 stroke-[2.5]" />
        <span>Yes</span>
      </span>
    )
  }

  return (
    <span className="inline-flex items-center gap-1 rounded border border-[#fecaca] bg-[#fef2f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#b91c1c] whitespace-nowrap">
      <X className="h-3 w-3 shrink-0 stroke-[2.5]" />
      <span>No</span>
    </span>
  )
}

export function RegistrationDeskPage({
  query = '',
  levelFilter = 'All',
  courseFilter = 'All',
  statusFilter = 'All',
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

  const [students] = useState<RegistrationDeskStudent[]>(
    () => [...REGISTRATION_DESK_MOCK_STUDENTS],
  )
  const [isLoading] = useState(false)
  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationDeskStudent | null>(null)
  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase()
    return students.filter((student) => {
      const searchMatch =
        !q ||
        student.studentName.toLowerCase().includes(q) ||
        student.registrationNumber.toLowerCase().includes(q) ||
        student.officialEmail.toLowerCase().includes(q) ||
        student.mobileNumber.toLowerCase().includes(q) ||
        student.degree.toLowerCase().includes(q) ||
        student.studyMode.toLowerCase().includes(q)

      const levelMatch =
        levelFilter === 'All' ||
        student.degree.toLowerCase() === levelFilter.toLowerCase()

      const courseMatch =
        courseFilter === 'All' ||
        student.degree.toLowerCase().includes(courseFilter.toLowerCase())

      let statusMatch = true
      if (statusFilter === 'In-Person') {
        statusMatch = student.auditoriumEntry === 'Yes'
      } else if (statusFilter === 'GownPaid') {
        statusMatch = student.academicGown === 'Yes'
      }

      return searchMatch && levelMatch && courseMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, statusFilter])

  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No',
      'Registration',
      'Student Name',
      'Official Email',
      'Mobile Number',
      'Study Mode',
      'Degree',
      'Auditorium Entry',
      'Academic Gown',
      'Breakfast',
      'Lunch',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.registrationNumber,
      s.studentName,
      s.officialEmail,
      s.mobileNumber,
      s.studyMode,
      s.degree,
      s.auditoriumEntry,
      s.academicGown,
      s.breakfast,
      s.lunch,
    ])

    exportToCSV(`srm_registration_desk_${Date.now()}`, headers, rows)
  }, [filteredStudents])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // KPI metrics
  const totalStudentsCount = students.length
  const auditoriumEntryCount = useMemo(
    () => students.filter((s) => s.auditoriumEntry === 'Yes').length,
    [students],
  )
  const academicGownCount = useMemo(
    () => students.filter((s) => s.academicGown === 'Yes').length,
    [students],
  )
  const mealFulfilledCount = useMemo(
    () =>
      students.filter((s) => s.breakfast === 'Yes' || s.lunch === 'Yes').length,
    [students],
  )

  const registrationFilterFields = useMemo<ModuleFilterField[]>(() => {
    const degrees = Array.from(new Set(students.map((s) => s.degree))).sort()
    return [
      { label: 'Degree', key: 'degree', type: 'select', options: degrees },
      {
        label: 'Study Mode',
        key: 'studyMode',
        type: 'select',
        options: [
          { label: 'OE', value: 'OE' },
          { label: 'DE', value: 'DE' },
        ],
      },
      {
        label: 'Auditorium Entry',
        key: 'auditoriumEntry',
        type: 'select',
        options: YES_NO_FILTER_OPTIONS,
      },
      {
        label: 'Academic Gown',
        key: 'academicGown',
        type: 'select',
        options: YES_NO_FILTER_OPTIONS,
      },
      {
        label: 'Breakfast',
        key: 'breakfast',
        type: 'select',
        options: YES_NO_FILTER_OPTIONS,
      },
      {
        label: 'Lunch',
        key: 'lunch',
        type: 'select',
        options: YES_NO_FILTER_OPTIONS,
      },
    ]
  }, [students])

  const registrationColumns = useMemo<ColumnDef<RegistrationDeskStudent>[]>(
    () => [
      {
        id: 'sno',
        header: 'S.No',
        enableSorting: false,
        enableHiding: false,
        width: 68,
        render: (_val, _row, index) => (
          <span className="font-medium text-slate-600">{index + 1}</span>
        ),
      },
      {
        id: 'registrationNumber',
        accessorKey: 'registrationNumber',
        header: 'Registration',
        render: (_val, row) => (
          <span className="font-medium text-slate-800 whitespace-nowrap">
            {row.registrationNumber}
          </span>
        ),
      },
      {
        id: 'studentName',
        accessorKey: 'studentName',
        header: 'Student Name',
        enableHiding: false,
        render: (_val, row) => (
          <strong className="text-slate-900 whitespace-nowrap">
            {row.studentName}
          </strong>
        ),
      },
      {
        id: 'officialEmail',
        accessorKey: 'officialEmail',
        header: 'Official Email',
      },
      {
        id: 'mobileNumber',
        accessorKey: 'mobileNumber',
        header: 'Mobile Number',
        render: (_val, row) => (
          <span className="whitespace-nowrap tabular-nums">
            {row.mobileNumber}
          </span>
        ),
      },
      {
        id: 'studyMode',
        accessorKey: 'studyMode',
        header: 'Study Mode',
        align: 'center',
        render: (_val, row) => (
          <span
            className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
              row.studyMode === 'OE'
                ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {row.studyMode}
          </span>
        ),
      },
      {
        id: 'degree',
        accessorKey: 'degree',
        header: 'Degree',
        render: (_val, row) => (
          <span className="font-medium text-slate-800 whitespace-nowrap">
            {row.degree}
          </span>
        ),
      },
      {
        id: 'auditoriumEntry',
        accessorKey: 'auditoriumEntry',
        header: 'Auditorium Entry',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.auditoriumEntry),
      },
      {
        id: 'academicGown',
        accessorKey: 'academicGown',
        header: 'Academic Gown',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.academicGown),
      },
      {
        id: 'breakfast',
        accessorKey: 'breakfast',
        header: 'Breakfast',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.breakfast),
      },
      {
        id: 'lunch',
        accessorKey: 'lunch',
        header: 'Lunch',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.lunch),
      },
      {
        id: 'action',
        header: 'Action',
        enableSorting: false,
        enableHiding: false,
        meta: { type: 'actions', sticky: 'right' },
        width: 76,
        render: (_val, row) => (
          <ActionMenu<RegistrationDeskStudent>
            item={row}
            triggerIcon={
              <Menu className="h-4 w-4 text-slate-600" strokeWidth={2} />
            }
            actions={[
              {
                label: 'View',
                icon: <SquareChartGantt className="h-4 w-4 text-[#00458f]" />,
                onClick: (item) => setSelectedStudent(item),
              },
            ]}
          />
        ),
      },
    ],
    [],
  )

  const selectedEventItems = useMemo(() => {
    if (!selectedStudent) return []
    return [
      {
        key: 'auditoriumEntry',
        label: 'Auditorium Entry',
        status: selectedStudent.auditoriumEntry,
        time: selectedStudent.auditoriumEntryTime,
        icon: DoorOpen,
      },
      {
        key: 'academicGown',
        label: 'Academic Gown',
        status: selectedStudent.academicGown,
        time: selectedStudent.academicGownTime,
        icon: GraduationCap,
      },
      {
        key: 'breakfast',
        label: 'Breakfast',
        status: selectedStudent.breakfast,
        time: selectedStudent.breakfastTime,
        icon: Coffee,
      },
      {
        key: 'lunch',
        label: 'Lunch',
        status: selectedStudent.lunch,
        time: selectedStudent.lunchTime,
        icon: Utensils,
      },
    ]
  }, [selectedStudent])

  return (
    <div className="page reg-desk-page">
      {/* Welcome & Actions */}
      <section className="welcome">
        <div>
          <h2>Registration Desk</h2>
          <p>
            Convocation 2026 On-Site Operations · Auditorium Entry, Academic Gown &amp; Meal
            Fulfilment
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
            <small>Total Candidates</small>
            <strong>{totalStudentsCount}</strong>
            <em>Registration Desk Roster</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <DoorOpen size={18} />
          </span>
          <p>
            <small>Auditorium Entry</small>
            <strong>{auditoriumEntryCount}</strong>
            <em>Checked In at Venue</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <GraduationCap size={18} />
          </span>
          <p>
            <small>Academic Gown</small>
            <strong>{academicGownCount}</strong>
            <em>Gowns Issued</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <Coffee size={18} />
          </span>
          <p>
            <small>Meal Fulfilment</small>
            <strong>{mealFulfilledCount}</strong>
            <em>Breakfast / Lunch Availed</em>
          </p>
        </article>
      </section>

      {/* Live Toast Notification */}
      {notification && (
        <div className="reg-toast-alert">
          <CheckCircle2 size={16} className="text-green" />
          <span>{notification}</span>
          <button
            onClick={() => setNotification(null)}
            aria-label="Dismiss"
            type="button"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <StandardModuleTable<RegistrationDeskStudent>
        eyebrow="Convocation Operations"
        title="Registration Desk"
        icon={UserCheck}
        columns={registrationColumns}
        data={filteredStudents}
        rowKey="id"
        isLoading={isLoading}
        searchPlaceholder="Search registration, student name, email, mobile..."
        searchKeys={DESK_SEARCH_KEYS}
        filterFields={registrationFilterFields}
        itemLabel="students"
        emptyMessage="No registration desk records found."
        pageSizeOptions={[5, 10, 25, 50, 100]}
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
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-body">
              <p>Scan attendee&apos;s Convocation QR code to continue:</p>
              <QRScannerCamera onDetected={() => setHasQrDetected(true)} />
              {hasQrDetected && initialLegacyStudents[0] && (
                <QRStudentApprovalCard
                  student={initialLegacyStudents[0]}
                  actionDescription="Approve this student to complete Registration Desk check-in."
                  onApprove={() => {
                    setNotification(
                      `${initialLegacyStudents[0].name} checked in successfully at the Registration Desk.`,
                    )
                    setScannerOpen(false)
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* View - Student Details Drawer */}
      <CustomPanel
        isOpen={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        title={
          selectedStudent
            ? `${selectedStudent.studentName} (${selectedStudent.registrationNumber})`
            : 'Student Details'
        }
        headerTitle={
          selectedStudent ? (
            <div className="min-w-0">
              <p className="m-0 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#00458f]">
                Registration Desk Profile
              </p>
              <h3 className="m-0 mt-0.5 truncate text-base font-bold text-[#0f172a]">
                {selectedStudent.studentName}
              </h3>
            </div>
          ) : undefined
        }
        width={560}
        cancelLabel="Close"
      >
        {selectedStudent && (
          <div className="space-y-5 text-xs">
            {/* Section A: Student Information (2-column grid) */}
            <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h4 className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#00458f]">
                Student Information
              </h4>
              <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] text-slate-500">Registration Number</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.registrationNumber || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Student Name</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.studentName || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Official Email</dt>
                  <dd className="m-0 mt-0.5 break-all font-medium text-slate-800">
                    {selectedStudent.officialEmail || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Mobile Number</dt>
                  <dd className="m-0 mt-0.5 font-medium text-slate-800 tabular-nums">
                    {selectedStudent.mobileNumber || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Study Mode</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-800">
                    {selectedStudent.studyMode || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Degree</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.degree || '—'}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Section B: Event Fulfilment */}
            <section className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
              <h4 className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#00458f]">
                Event Fulfilment
              </h4>
              <div className="space-y-2.5">
                {selectedEventItems.map((eventItem) => {
                  const EventIcon = eventItem.icon
                  return (
                    <div
                      key={eventItem.key}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#bfdbfe]/70 bg-[#eff6ff] text-[#00458f]">
                          <EventIcon className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="m-0 truncate text-[12.5px] font-semibold text-slate-900">
                            {eventItem.label}
                          </p>
                          <p className="m-0 mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
                            <Clock className="h-3 w-3 shrink-0 text-slate-400" />
                            <span>
                              {eventItem.status === 'Yes' && eventItem.time
                                ? eventItem.time
                                : '—'}
                            </span>
                          </p>
                        </div>
                      </div>
                      <div className="shrink-0">
                        {renderYesNoBadge(eventItem.status)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        )}
      </CustomPanel>
    </div>
  )
}

export default RegistrationDeskPage
