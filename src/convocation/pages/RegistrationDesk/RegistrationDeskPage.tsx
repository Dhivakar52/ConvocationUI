import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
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
  Utensils,
  X,
} from 'lucide-react'
import { students as initialLegacyStudents } from '../../data/mockData'
import { QRScannerCamera, QRStudentApprovalCard } from '../../components/common'
import { StandardModuleTable } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
import CustomPanel from '../../../common/CustomPanel'
import { exportToCSV } from '../../utils'
import { useRegistrationDeskV1 } from '../../hooks/useRegistrationDeskV1'
import {
  normalizeDeskYesNoStatus,
  type RegistrationDeskStudentRow,
} from '../../utils/regDeskV1'

interface RegistrationDeskPageProps {
  query?: string
  levelFilter?: string
  degreeFilterId?: number | null
  courseFilter?: string
  durationFilter?: string
  statusFilter?: string
  onNavigateToVerification?: () => void
}

const DESK_SEARCH_KEYS: (keyof RegistrationDeskStudentRow)[] = [
  'registration_no',
  'student_name',
  'officialmail_id',
  'stud_mobile_no',
  'study_mode',
  'degree',
]

const renderYesNoBadge = (rawStatus: unknown) => {
  const status = normalizeDeskYesNoStatus(rawStatus)
  if (status === 'Yes') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-[#bbf7d0] bg-[#f0fdf4] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803d] whitespace-nowrap">
        <Check className="h-3 w-3 shrink-0 stroke-[2.5]" />
        <span>Yes</span>
      </span>
    )
  }

  if (status === 'No') {
    return (
      <span className="inline-flex items-center gap-1 rounded border border-[#fecaca] bg-[#fef2f2] px-2.5 py-0.5 text-[11px] font-semibold text-[#b91c1c] whitespace-nowrap">
        <X className="h-3 w-3 shrink-0 stroke-[2.5]" />
        <span>No</span>
      </span>
    )
  }

  const fallbackText = String(rawStatus ?? '').trim()
  if (!fallbackText) {
    return <span className="text-slate-400">—</span>
  }

  return (
    <span className="inline-flex items-center rounded border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 whitespace-nowrap">
      {fallbackText}
    </span>
  )
}

export function RegistrationDeskPage({
  onNavigateToVerification,
}: RegistrationDeskPageProps) {
  const navigate = useNavigate()
  const v1 = useRegistrationDeskV1()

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

  const [selectedStudent, setSelectedStudent] =
    useState<RegistrationDeskStudentRow | null>(null)
  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)

  const handleExportCSV = useCallback(async () => {
    try {
      const exportSource = await v1.fetchAllMatchingForExport()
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

      const rows = exportSource.map((s, idx) => [
        idx + 1,
        s.registration_no || '',
        s.student_name || '',
        s.officialmail_id || '',
        s.stud_mobile_no || '',
        s.study_mode || '',
        s.degree || '',
        normalizeDeskYesNoStatus(s.HallEntryStatus) ?? s.HallEntryStatus ?? '',
        normalizeDeskYesNoStatus(s.KitIssueStatus) ?? s.KitIssueStatus ?? '',
        normalizeDeskYesNoStatus(s.BreakfastStatus) ?? s.BreakfastStatus ?? '',
        normalizeDeskYesNoStatus(s.LunchStatus) ?? s.LunchStatus ?? '',
      ])

      exportToCSV(`srm_registration_desk_${Date.now()}`, headers, rows)
    } catch (err) {
      message.error(
        err instanceof Error
          ? err.message
          : 'Failed to export Registration Desk records.',
      )
    }
  }, [v1])

  useEffect(() => {
    const onExport = () => {
      void handleExportCSV()
    }
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  const registrationColumns = useMemo<ColumnDef<RegistrationDeskStudentRow>[]>(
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
        id: 'registration_no',
        accessorKey: 'registration_no',
        header: 'Registration',
        render: (_val, row) => (
          <span className="font-medium text-slate-800 whitespace-nowrap">
            {row.registration_no || '—'}
          </span>
        ),
      },
      {
        id: 'student_name',
        accessorKey: 'student_name',
        header: 'Student Name',
        enableHiding: false,
        render: (_val, row) => (
          <strong className="text-slate-900 whitespace-nowrap">
            {row.student_name || '—'}
          </strong>
        ),
      },
      {
        id: 'officialmail_id',
        accessorKey: 'officialmail_id',
        header: 'Official Email',
        render: (_val, row) => row.officialmail_id || '—',
      },
      {
        id: 'stud_mobile_no',
        accessorKey: 'stud_mobile_no',
        header: 'Mobile Number',
        render: (_val, row) => (
          <span className="whitespace-nowrap tabular-nums">
            {row.stud_mobile_no || '—'}
          </span>
        ),
      },
      {
        id: 'study_mode',
        accessorKey: 'study_mode',
        header: 'Study Mode',
        align: 'center',
        render: (_val, row) => {
          const mode = row.study_mode.trim()
          if (!mode) return <span className="text-slate-400">—</span>
          const isOnline =
            mode.toUpperCase() === 'OE' || mode.toLowerCase() === 'online'
          return (
            <span
              className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                isOnline
                  ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              {mode}
            </span>
          )
        },
      },
      {
        id: 'degree',
        accessorKey: 'degree',
        header: 'Degree',
        render: (_val, row) => (
          <span className="font-medium text-slate-800 whitespace-nowrap">
            {row.degree || '—'}
          </span>
        ),
      },
      {
        id: 'HallEntryStatus',
        accessorKey: 'HallEntryStatus',
        header: 'Auditorium Entry',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.HallEntryStatus),
      },
      {
        id: 'KitIssueStatus',
        accessorKey: 'KitIssueStatus',
        header: 'Academic Gown',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.KitIssueStatus),
      },
      {
        id: 'BreakfastStatus',
        accessorKey: 'BreakfastStatus',
        header: 'Breakfast',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.BreakfastStatus),
      },
      {
        id: 'LunchStatus',
        accessorKey: 'LunchStatus',
        header: 'Lunch',
        align: 'center',
        render: (_val, row) => renderYesNoBadge(row.LunchStatus),
      },
      {
        id: 'action',
        header: 'Action',
        enableSorting: false,
        enableHiding: false,
        meta: { type: 'actions', sticky: 'right' },
        width: 76,
        render: (_val, row) => (
          <ActionMenu<RegistrationDeskStudentRow>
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
        key: 'HallEntryStatus',
        label: 'Auditorium Entry',
        status: selectedStudent.HallEntryStatus,
        time: selectedStudent.hall_entry_time,
        icon: DoorOpen,
      },
      {
        key: 'KitIssueStatus',
        label: 'Academic Gown',
        status: selectedStudent.KitIssueStatus,
        time: selectedStudent.kit_issue_time,
        icon: GraduationCap,
      },
      {
        key: 'BreakfastStatus',
        label: 'Breakfast',
        status: selectedStudent.BreakfastStatus,
        time: selectedStudent.breakfast_time,
        icon: Coffee,
      },
      {
        key: 'LunchStatus',
        label: 'Lunch',
        status: selectedStudent.LunchStatus,
        time: selectedStudent.lunch_time,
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
          <button
            className="secondary"
            onClick={() => void handleExportCSV()}
            type="button"
          >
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

      {v1.error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <span>{v1.error}</span>
          <button
            type="button"
            onClick={() => void v1.refetch()}
            className="rounded-md border border-rose-300 bg-white px-2.5 py-1 font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* KPI Cards Row (mapped directly from root API fields) */}
      <section className="reg-metrics-grid">
        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <Coffee size={18} />
          </span>
          <p>
            <small>Breakfast Entries</small>
            <strong>
              {v1.isLoading && !v1.hasLoadedOnce
                ? '—'
                : (v1.kpi.total_breakfast_entries ?? 0).toLocaleString()}
            </strong>
            <em>Breakfast Availed</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon available">
            <Utensils size={18} />
          </span>
          <p>
            <small>Lunch Entries</small>
            <strong>
              {v1.isLoading && !v1.hasLoadedOnce
                ? '—'
                : (v1.kpi.total_lunch_entries ?? 0).toLocaleString()}
            </strong>
            <em>Lunch Availed</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <DoorOpen size={18} />
          </span>
          <p>
            <small>Hall Entries</small>
            <strong>
              {v1.isLoading && !v1.hasLoadedOnce
                ? '—'
                : (v1.kpi.total_hall_entries ?? 0).toLocaleString()}
            </strong>
            <em>Checked In at Venue</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <GraduationCap size={18} />
          </span>
          <p>
            <small>Kit Issues</small>
            <strong>
              {v1.isLoading && !v1.hasLoadedOnce
                ? '—'
                : (v1.kpi.total_kit_issues ?? 0).toLocaleString()}
            </strong>
            <em>Gowns Issued</em>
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

      <StandardModuleTable<RegistrationDeskStudentRow>
        eyebrow="Convocation Operations"
        title="Registration Desk"
        icon={UserCheck}
        columns={registrationColumns}
        data={v1.students}
        rowKey="student_id"
        isLoading={v1.isLoading}
        searchPlaceholder="Search registration, student name, email, mobile..."
        serverSearch={{
          value: v1.searchText,
          onChange: v1.handleSearchChange,
        }}
        serverPagination={{
          totalRecords: v1.totalRecords,
          page: v1.pageNo,
          pageSize: v1.pageSize,
          onPageChange: v1.handlePageChange,
          onPageSizeChange: v1.handlePageSizeChange,
        }}
        serverSort={{
          sortState: v1.sortState,
          onChange: v1.handleSortChange,
        }}
        searchKeys={DESK_SEARCH_KEYS}
        filterFields={v1.filterFields}
        onFiltersChange={v1.handleFiltersChange}
        itemLabel="students"
        emptyMessage="No registration desk records found."
        pageSizeOptions={[5, 10, 25, 50, 100]}
        onExport={() => void handleExportCSV()}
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
            ? `${selectedStudent.student_name} (${selectedStudent.registration_no})`
            : 'Student Details'
        }
        headerTitle={
          selectedStudent ? (
            <div className="min-w-0">
              <p className="m-0 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#00458f]">
                Registration Desk Profile
              </p>
              <h3 className="m-0 mt-0.5 truncate text-base font-bold text-[#0f172a]">
                {selectedStudent.student_name || '—'}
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
                    {selectedStudent.registration_no || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Student Name</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {selectedStudent.student_name || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Official Email</dt>
                  <dd className="m-0 mt-0.5 break-all font-medium text-slate-800">
                    {selectedStudent.officialmail_id || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Mobile Number</dt>
                  <dd className="m-0 mt-0.5 font-medium text-slate-800 tabular-nums">
                    {selectedStudent.stud_mobile_no || '—'}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Study Mode</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-800">
                    {selectedStudent.study_mode || '—'}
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
                  const normalizedStatus = normalizeDeskYesNoStatus(
                    eventItem.status,
                  )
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
                              {normalizedStatus === 'Yes' && eventItem.time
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
