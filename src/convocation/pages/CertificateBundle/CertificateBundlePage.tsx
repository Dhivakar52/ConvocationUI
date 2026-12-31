import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Select, message } from 'antd'
import {
  Award,
  CheckCircle2,
  Download,
  GraduationCap,
  Menu,
  Package,
  QrCode,
  ScanFace,
  Search,
  SquareChartGantt,
  UserCheck,
  UserPlus,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react'
import studentPortraitGrid from '../../../staffDesk/assets/indian-student-portraits-grid.jpg'
import {
  INITIAL_CERTIFICATE_BUNDLES,
  MOCK_BUNDLE_FACULTIES,
  type BundleIssueStatus,
  type BundleStudentIssueStatus,
  type CertificateBundleRecord,
  type CertificateBundleStudent,
} from '../../data/certificateBundlesMock'
import { students as initialMockStudents } from '../../data/mockData'
import { QRScannerCamera, QRStudentApprovalCard } from '../../components/common'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
import CustomPanel from '../../../common/CustomPanel'
import { exportToCSV } from '../../utils'

interface CertificateBundlePageProps {
  query?: string
  levelFilter?: string
  degreeFilterId?: number | null
  courseFilter?: string
  durationFilter?: string
  statusFilter?: string
  onNavigateToVerification?: () => void
}

const getBundleIssueBadgeClass = (status: BundleIssueStatus): string => {
  switch (status) {
    case 'Completed':
      return 'border-[#bbf7d0] bg-[#ecfdf5] text-[#047857]'
    case 'In Progress':
      return 'border-[#fde68a] bg-[#fffbeb] text-[#b45309]'
    case 'Pending':
    default:
      return 'border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]'
  }
}

const getStudentIssueBadgeClass = (status: BundleStudentIssueStatus): string => {
  if (status === 'Kit Issued') {
    return 'border-[#bbf7d0] bg-[#ecfdf5] text-[#047857]'
  }
  if (status === '0/4 Issued') {
    return 'border-[#fecaca] bg-[#fef2f2] text-[#dc2626]'
  }
  return 'border-[#fde68a] bg-[#fffbeb] text-[#d97706]'
}

function StudentLookupAvatar({ student }: { student: CertificateBundleStudent }) {
  const column = student.photoIndex % 7
  const row = Math.floor(student.photoIndex / 7)
  const ringColor = student.certificateHandedOver ? '#16a34a' : '#dc2626'

  return (
    <span
      role="img"
      aria-label={`${student.name} photo`}
      className="block h-9 w-9 shrink-0 rounded-full bg-slate-200 bg-no-repeat shadow-2xs"
      style={{
        backgroundImage: `url(${studentPortraitGrid})`,
        backgroundPosition: `${(column / 6) * 100}% ${(row / 5) * 100}%`,
        backgroundSize: '700% 600%',
        border: `2.5px solid ${ringColor}`,
      }}
    />
  )
}

export function CertificateBundlePage({
  query = '',
  levelFilter = 'All',
  courseFilter = 'All',
  statusFilter = 'All',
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

  const [bundles, setBundles] = useState<CertificateBundleRecord[]>(
    () => INITIAL_CERTIFICATE_BUNDLES,
  )
  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)

  // View Drawer (Student Lookup - Counter Queue)
  const [viewBundleId, setViewBundleId] = useState<string | null>(null)
  const [studentSearch, setStudentSearch] = useState('')
  const [selectedQueueStudentId, setSelectedQueueStudentId] = useState<string | null>(null)

  // Assign Drawer (Faculty Assignment)
  const [assignBundleId, setAssignBundleId] = useState<string | null>(null)
  const [selectedFacultyId, setSelectedFacultyId] = useState<string | undefined>(undefined)
  const [assignError, setAssignError] = useState<string | null>(null)

  const viewBundle = useMemo(
    () => bundles.find((b) => b.bundleId === viewBundleId) ?? null,
    [bundles, viewBundleId],
  )

  const assignBundle = useMemo(
    () => bundles.find((b) => b.bundleId === assignBundleId) ?? null,
    [bundles, assignBundleId],
  )

  const selectedFaculty = useMemo(
    () => MOCK_BUNDLE_FACULTIES.find((f) => f.facultyId === selectedFacultyId) ?? null,
    [selectedFacultyId],
  )

  const filteredBundles = useMemo(() => {
    const q = query.trim().toLowerCase()
    return bundles.filter((bundle) => {
      const searchMatch =
        !q ||
        bundle.bundleName.toLowerCase().includes(q) ||
        bundle.bundleId.toLowerCase().includes(q) ||
        bundle.degree.toLowerCase().includes(q) ||
        bundle.studyMode.toLowerCase().includes(q) ||
        (bundle.facultyAssigned || 'Not Assigned').toLowerCase().includes(q)

      const levelMatch =
        levelFilter === 'All' ||
        bundle.degree.toLowerCase() === levelFilter.toLowerCase()

      const courseMatch =
        courseFilter === 'All' ||
        bundle.degree.toLowerCase().includes(courseFilter.toLowerCase()) ||
        bundle.bundleName.toLowerCase().includes(courseFilter.toLowerCase())

      const statusMatch =
        statusFilter === 'All' ||
        bundle.issueStatus.toLowerCase() === statusFilter.toLowerCase()

      return searchMatch && levelMatch && courseMatch && statusMatch
    })
  }, [bundles, query, levelFilter, courseFilter, statusFilter])

  const filteredBundleStudents = useMemo(() => {
    if (!viewBundle) return []
    const q = studentSearch.trim().toLowerCase()
    if (!q) return viewBundle.students
    return viewBundle.students.filter((student) =>
      `${student.registrationNumber} ${student.rollNo} ${student.name}`
        .toLowerCase()
        .includes(q),
    )
  }, [viewBundle, studentSearch])

  const selectedQueueStudent = useMemo(
    () =>
      filteredBundleStudents.find((s) => s.id === selectedQueueStudentId) ??
      viewBundle?.students.find((s) => s.id === selectedQueueStudentId) ??
      null,
    [filteredBundleStudents, viewBundle, selectedQueueStudentId],
  )

  const handleOpenViewDrawer = useCallback((bundle: CertificateBundleRecord) => {
    setViewBundleId(bundle.bundleId)
    setStudentSearch('')
    const firstCompletedOrFirst =
      bundle.students.find((s) => s.issueStatus === 'Kit Issued') ??
      bundle.students[0] ??
      null
    setSelectedQueueStudentId(firstCompletedOrFirst ? firstCompletedOrFirst.id : null)
  }, [])

  const handleCloseViewDrawer = useCallback(() => {
    setViewBundleId(null)
    setStudentSearch('')
    setSelectedQueueStudentId(null)
  }, [])

  const handleOpenAssignDrawer = useCallback((bundle: CertificateBundleRecord) => {
    setAssignBundleId(bundle.bundleId)
    setSelectedFacultyId(bundle.facultyId ?? undefined)
    setAssignError(null)
  }, [])

  const handleCloseAssignDrawer = useCallback(() => {
    setAssignBundleId(null)
    setSelectedFacultyId(undefined)
    setAssignError(null)
  }, [])

  const handleAssignFacultySubmit = useCallback(() => {
    if (!assignBundle) return
    if (!selectedFaculty) {
      setAssignError('Please select a faculty member before assigning.')
      message.warning('Please select a Faculty ID or Faculty Name.')
      return
    }

    setBundles((prev) =>
      prev.map((bundle) =>
        bundle.bundleId === assignBundle.bundleId
          ? {
              ...bundle,
              facultyId: selectedFaculty.facultyId,
              facultyAssigned: selectedFaculty.facultyName,
            }
          : bundle,
      ),
    )

    const successText = `${assignBundle.bundleId} assigned to ${selectedFaculty.facultyName}.`
    setNotification(successText)
    message.success(successText)
    handleCloseAssignDrawer()
  }, [assignBundle, selectedFaculty, handleCloseAssignDrawer])

  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No',
      'Bundle Name',
      'Bundle ID',
      'Bundle Count',
      'Study Mode',
      'Degree',
      'Issue Status',
      'Faculty Assigned',
    ]

    const rows = filteredBundles.map((bundle, idx) => [
      idx + 1,
      bundle.bundleName,
      bundle.bundleId,
      bundle.bundleCount,
      bundle.studyMode,
      bundle.degree,
      bundle.issueStatus,
      bundle.facultyAssigned || 'Not Assigned',
    ])

    exportToCSV(`srm_certificate_bundles_${Date.now()}`, headers, rows)
  }, [filteredBundles])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // KPI Metrics
  const totalBundlesCount = bundles.length
  const totalCertificatesCount = useMemo(
    () => bundles.reduce((sum, bundle) => sum + bundle.bundleCount, 0),
    [bundles],
  )
  const completedBundlesCount = useMemo(
    () => bundles.filter((b) => b.issueStatus === 'Completed').length,
    [bundles],
  )
  const assignedBundlesCount = useMemo(
    () => bundles.filter((b) => Boolean(b.facultyAssigned)).length,
    [bundles],
  )

  const bundleFilterFields = useMemo<ModuleFilterField[]>(() => {
    const degrees = Array.from(new Set(bundles.map((b) => b.degree))).sort()
    const issueStatuses = Array.from(new Set(bundles.map((b) => b.issueStatus)))
    return [
      { label: 'Degree', key: 'degree', type: 'select', options: degrees },
      {
        label: 'Study Mode',
        key: 'studyMode',
        type: 'select',
        options: [
          { label: 'OE (Online Education)', value: 'OE' },
          { label: 'DE (Distance Education)', value: 'DE' },
        ],
      },
      {
        label: 'Issue Status',
        key: 'issueStatus',
        type: 'select',
        options: issueStatuses,
      },
      {
        label: 'Faculty Assigned',
        key: 'facultyAssigned',
        type: 'select',
        options: [
          { label: 'Assigned', value: 'Assigned' },
          { label: 'Not Assigned', value: 'Not Assigned' },
        ],
        match: (val, filterVal) => {
          const hasFaculty = Boolean(val && String(val).trim() !== '')
          return filterVal === 'Assigned' ? hasFaculty : !hasFaculty
        },
      },
    ]
  }, [bundles])

  const facultyIdOptions = useMemo(
    () =>
      MOCK_BUNDLE_FACULTIES.map((f) => ({
        value: f.facultyId,
        label: `${f.facultyId} — ${f.facultyName}`,
        searchText: `${f.facultyId} ${f.facultyName} ${f.department}`.toLowerCase(),
      })),
    [],
  )

  const facultyNameOptions = useMemo(
    () =>
      MOCK_BUNDLE_FACULTIES.map((f) => ({
        value: f.facultyId,
        label: f.facultyName,
        searchText: `${f.facultyName} ${f.facultyId} ${f.department}`.toLowerCase(),
      })),
    [],
  )

  const bundleColumns = useMemo<ColumnDef<CertificateBundleRecord>[]>(
    () => [
      {
        id: 'sno',
        header: 'S.No',
        enableSorting: false,
        enableHiding: false,
        width: 68,
        render: (_val, _record, index) => (
          <span className="table-sno">{index + 1}</span>
        ),
      },
      {
        id: 'bundleName',
        accessorKey: 'bundleName',
        header: 'Bundle Name',
        enableHiding: false,
        render: (_val, record) => (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#bfdbfe] bg-[#eff6ff] text-[#00458f]">
              <Package size={15} />
            </span>
            <strong className="truncate font-mono text-[13px] font-semibold text-[#0f172a]">
              {record.bundleName}
            </strong>
          </div>
        ),
      },
      {
        id: 'bundleCount',
        accessorKey: 'bundleCount',
        header: 'Bundle Count',
        align: 'center',
        render: (_val, record) => (
          <span className="inline-flex items-center rounded-full border border-[#bfdbfe] bg-[#eff6ff] px-2.5 py-0.5 text-[11.5px] font-bold text-[#00458f] tabular-nums">
            {record.bundleCount}
          </span>
        ),
      },
      {
        id: 'studyMode',
        accessorKey: 'studyMode',
        header: 'Study Mode',
        align: 'center',
        render: (_val, record) => (
          <span
            className={`inline-flex items-center rounded-[4px] border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
              record.studyMode === 'OE'
                ? 'border-[#bfdbfe] bg-[#eff6ff] text-[#1d4ed8]'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {record.studyMode}
          </span>
        ),
      },
      {
        id: 'degree',
        accessorKey: 'degree',
        header: 'Degree',
        render: (_val, record) => {
          const isPg = record.degree.startsWith('M')
          return (
            <span className={isPg ? 'table-badge-pg' : 'table-badge-ug'}>
              {record.degree}
            </span>
          )
        },
      },
      {
        id: 'issueStatus',
        accessorKey: 'issueStatus',
        header: 'Issue Status',
        render: (_val, record) => (
          <span
            className={`inline-flex items-center rounded-[4px] border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${getBundleIssueBadgeClass(record.issueStatus)}`}
          >
            {record.issueStatus}
          </span>
        ),
      },
      {
        id: 'facultyAssigned',
        accessorKey: 'facultyAssigned',
        accessorFn: (record) => record.facultyAssigned || 'Not Assigned',
        header: 'Faculty Assigned',
        render: (_val, record) =>
          record.facultyAssigned ? (
            <div className="bundle-faculty-display assigned !rounded-[4px]">
              <UserRoundCheck size={14} aria-hidden="true" />
              <span>{record.facultyAssigned}</span>
            </div>
          ) : (
            <div className="bundle-faculty-display unassigned !rounded-[4px]">
              <span>Not Assigned</span>
            </div>
          ),
      },
      {
        id: 'action',
        header: 'Action',
        enableSorting: false,
        enableHiding: false,
        meta: { type: 'actions', sticky: 'right' },
        width: 76,
        render: (_val, record) => (
          <ActionMenu<CertificateBundleRecord>
            item={record}
            triggerIcon={
              <Menu className="h-4 w-4 text-slate-600" strokeWidth={2} />
            }
            actions={[
              {
                label: 'View',
                icon: <SquareChartGantt className="h-4 w-4 text-[#00458f]" />,
                onClick: (item) => handleOpenViewDrawer(item),
              },
              {
                label: 'Assign',
                icon: <UserPlus className="h-4 w-4 text-[#00458f]" />,
                onClick: (item) => handleOpenAssignDrawer(item),
              },
            ]}
          />
        ),
      },
    ],
    [handleOpenViewDrawer, handleOpenAssignDrawer],
  )

  return (
    <div className="page reg-desk-page">
      {/* Welcome & Actions */}
      <section className="welcome">
        <div>
          <h2>Certificate Bundles</h2>
          <p>
            Convocation 2026 Degree Certificates &amp; Robe Bundles · Batch Packaging, Faculty
            Assignment &amp; Counter Distribution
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
            <Package size={18} />
          </span>
          <p>
            <small>Total Certificate Bundles</small>
            <strong>{totalBundlesCount}</strong>
            <em>Active Batches</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <GraduationCap size={18} />
          </span>
          <p>
            <small>Total Degree Certificates</small>
            <strong>{totalCertificatesCount}</strong>
            <em>Across All Bundles</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Users size={18} />
          </span>
          <p>
            <small>Completed Bundles</small>
            <strong>{completedBundlesCount}</strong>
            <em>All Kits Issued</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <UserCheck size={18} />
          </span>
          <p>
            <small>Bundles with Faculty</small>
            <strong>
              {assignedBundlesCount}/{totalBundlesCount}
            </strong>
            <em>
              {totalBundlesCount - assignedBundlesCount} Not Assigned
            </em>
          </p>
        </article>
      </section>

      {/* Live Toast Notification */}
      {notification && (
        <div className="reg-toast-alert">
          <CheckCircle2 size={16} className="text-green" />
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} aria-label="Dismiss" type="button">
            <X size={14} />
          </button>
        </div>
      )}

      <StandardModuleTable<CertificateBundleRecord>
        eyebrow="Convocation Operations"
        title="Certificate Bundles"
        icon={Package}
        columns={bundleColumns}
        data={filteredBundles}
        rowKey="bundleId"
        searchPlaceholder="Search bundle name, ID, degree, study mode, faculty..."
        searchKeys={[
          'bundleName',
          'bundleId',
          'degree',
          'studyMode',
          'issueStatus',
          'facultyAssigned',
        ]}
        filterFields={bundleFilterFields}
        itemLabel="bundles"
        emptyMessage="No certificate bundle records found."
        pageSizeOptions={[5, 10, 25, 50, 100]}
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
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-content">
              <QRScannerCamera onDetected={() => setHasQrDetected(true)} />
              {hasQrDetected && initialMockStudents[0] && (
                <QRStudentApprovalCard
                  student={initialMockStudents[0]}
                  actionDescription="Approve this student to verify and hand over the assigned certificate bundle."
                  onApprove={() => {
                    setNotification(
                      `Certificate bundle verified for ${initialMockStudents[0].name}.`,
                    )
                    setScannerOpen(false)
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Action 1: View - Bundle Student Details Drawer */}
      <CustomPanel
        isOpen={Boolean(viewBundle)}
        onClose={handleCloseViewDrawer}
        title="STUDENT LOOKUP"
        width={480}
        showFooter={false}
        headerTitle={
          <div className="min-w-0">
            <p className="m-0 text-[11px] font-bold uppercase tracking-[0.07em] text-[#176fe5]">
              STUDENT LOOKUP
            </p>
            <h3 className="m-0 mt-0.5 text-[16px] font-bold text-[#0f172a]">
              Counter Queue
            </h3>
          </div>
        }
        headerExtra={
          viewBundle ? (
            <span className="inline-flex items-center rounded-[4px] bg-[#e2e8f0] px-2.5 py-1 text-[12px] font-bold text-[#475569] whitespace-nowrap">
              {filteredBundleStudents.length === viewBundle.students.length
                ? `${viewBundle.students.length} students`
                : `${filteredBundleStudents.length} / ${viewBundle.students.length} students`}
            </span>
          ) : undefined
        }
      >
        {viewBundle && (
          <div className="flex h-full min-h-0 flex-col gap-3.5">
            {/* Selected Bundle Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
              <div className="flex items-center gap-2 min-w-0">
                <Package size={14} className="shrink-0 text-[#00458f]" />
                <span className="font-mono text-[12px] font-bold text-[#0f172a]">
                  {viewBundle.bundleId}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 border border-slate-200">
                  {viewBundle.degree}
                </span>
                <span className="rounded bg-[#eff6ff] px-2 py-0.5 text-[11px] font-semibold text-[#1d4ed8] border border-[#bfdbfe]">
                  {viewBundle.studyMode}
                </span>
              </div>
            </div>

            {/* Search Input */}
            <div className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-[#f8fafc] px-3 focus-within:border-[#2563eb] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#2563eb]/15">
              <Search size={16} className="shrink-0 text-slate-400" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search by Reg ID, Roll No, Name..."
                className="w-full min-w-0 border-0 bg-transparent text-[13px] text-[#0f172a] placeholder:text-slate-400 outline-none"
              />
              {studentSearch && (
                <button
                  type="button"
                  onClick={() => setStudentSearch('')}
                  aria-label="Clear student search"
                  className="cursor-pointer border-0 bg-transparent p-0.5 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Scrollable Student Cards */}
            <div className="flex-1 min-h-0 space-y-2 overflow-y-auto pr-1">
              {filteredBundleStudents.length > 0 ? (
                filteredBundleStudents.map((student) => {
                  const isSelected = selectedQueueStudentId === student.id
                  return (
                    <button
                      key={student.id}
                      type="button"
                      onClick={() => setSelectedQueueStudentId(student.id)}
                      className={`flex w-full cursor-pointer items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left transition ${
                        isSelected
                          ? 'border-[#2563eb] bg-[#eff6ff] shadow-[0_2px_8px_rgba(37,99,235,0.12)]'
                          : 'border-[#e2e8f0] bg-white hover:border-[#94a3b8] hover:bg-[#f8fafc]'
                      }`}
                    >
                      <StudentLookupAvatar student={student} />

                      <div className="min-w-0 flex-1">
                        <strong className="block truncate text-[13px] font-bold text-[#0f172a]">
                          {student.name}
                        </strong>
                        <span className="block truncate text-[12px] text-[#64748b]">
                          {student.registrationNumber} ·
                        </span>
                      </div>

                      <span
                        className={`shrink-0 rounded-[4px] border px-2.5 py-0.5 text-[11.5px] font-bold whitespace-nowrap ${getStudentIssueBadgeClass(
                          student.issueStatus,
                        )}`}
                      >
                        {student.issueStatus}
                      </span>
                    </button>
                  )
                })
              ) : (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-10 text-center text-xs text-slate-500">
                  No students match &ldquo;{studentSearch}&rdquo; in {viewBundle.bundleId}.
                </div>
              )}
            </div>

            {/* Selected Student Summary Strip */}
            {selectedQueueStudent && (
              <div className="shrink-0 rounded-xl border border-[#bfdbfe] bg-[#eff6ff]/70 p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <strong className="truncate text-[13px] text-[#0f172a]">
                    {selectedQueueStudent.name}
                  </strong>
                  <span
                    className={`rounded-[4px] border px-2 py-0.5 text-[11px] font-bold ${getStudentIssueBadgeClass(
                      selectedQueueStudent.issueStatus,
                    )}`}
                  >
                    {selectedQueueStudent.issueStatus}
                  </span>
                </div>
                <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 text-[11.5px] text-slate-600">
                  <span className="truncate">
                    Reg ID:{' '}
                    <strong className="text-slate-800">
                      {selectedQueueStudent.registrationNumber}
                    </strong>
                  </span>
                  <span className="truncate">
                    Roll No:{' '}
                    <strong className="text-slate-800">
                      {selectedQueueStudent.rollNo}
                    </strong>
                  </span>
                  <span className="truncate">
                    Degree:{' '}
                    <strong className="text-slate-800">
                      {selectedQueueStudent.degree} ({selectedQueueStudent.studyMode})
                    </strong>
                  </span>
                  <span className="truncate">
                    Mobile:{' '}
                    <strong className="text-slate-800">
                      {selectedQueueStudent.mobileNumber}
                    </strong>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </CustomPanel>

      {/* Action 2: Assign - Faculty Assignment Drawer */}
      <CustomPanel
        isOpen={Boolean(assignBundle)}
        onClose={handleCloseAssignDrawer}
        onCancel={handleCloseAssignDrawer}
        onSave={handleAssignFacultySubmit}
        title="Assign Faculty"
        saveLabel="Assign Faculty"
        cancelLabel="Cancel"
        width={480}
        headerTitle={
          <div className="min-w-0">
            <p className="m-0 text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#00458f]">
              Certificate Bundle Allocation
            </p>
            <h3 className="m-0 mt-0.5 text-base font-bold text-[#0f172a]">
              Assign Faculty
            </h3>
          </div>
        }
      >
        {assignBundle && (
          <div className="space-y-5 text-xs">
            {/* Additional Information */}
            <section className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <h4 className="m-0 mb-3 text-[11px] font-bold uppercase tracking-wider text-[#00458f]">
                Bundle Details
              </h4>
              <dl className="m-0 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <dt className="text-[11px] text-slate-500">Bundle Name</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {assignBundle.bundleName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Bundle ID</dt>
                  <dd className="m-0 mt-0.5 font-mono font-semibold text-[#00458f]">
                    {assignBundle.bundleId}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Bundle Count</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900 tabular-nums">
                    {assignBundle.bundleCount} students
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Degree</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {assignBundle.degree}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500">Study Mode</dt>
                  <dd className="m-0 mt-0.5 font-semibold text-slate-900">
                    {assignBundle.studyMode}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Faculty Selection Dropdowns */}
            <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Faculty ID <span className="text-rose-500">*</span>
                </label>
                <Select
                  showSearch
                  allowClear
                  size="large"
                  placeholder="Search and select Faculty ID..."
                  value={selectedFacultyId}
                  onChange={(val) => {
                    setSelectedFacultyId(val || undefined)
                    setAssignError(null)
                  }}
                  filterOption={(input, option) =>
                    String(option?.searchText ?? '')
                      .toLowerCase()
                      .includes(input.trim().toLowerCase())
                  }
                  options={facultyIdOptions}
                  className="w-full"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">
                  Faculty Name <span className="text-rose-500">*</span>
                </label>
                <Select
                  showSearch
                  allowClear
                  size="large"
                  placeholder="Search and select Faculty Name..."
                  value={selectedFacultyId}
                  onChange={(val) => {
                    setSelectedFacultyId(val || undefined)
                    setAssignError(null)
                  }}
                  filterOption={(input, option) =>
                    String(option?.searchText ?? '')
                      .toLowerCase()
                      .includes(input.trim().toLowerCase())
                  }
                  options={facultyNameOptions}
                  className="w-full"
                />
              </div>

              {assignError && (
                <p className="m-0 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {assignError}
                </p>
              )}

              {selectedFaculty && (
                <div className="flex items-center gap-2.5 rounded-lg border border-[#bbf7d0] bg-[#ecfdf5] px-3 py-2.5 text-xs text-[#047857]">
                  <UserRoundCheck size={16} className="shrink-0" />
                  <div className="min-w-0">
                    <strong className="block truncate">
                      {selectedFaculty.facultyName}
                    </strong>
                    <span className="text-[11px] opacity-85">
                      {selectedFaculty.facultyId} · {selectedFaculty.department}
                    </span>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </CustomPanel>
    </div>
  )
}

export default CertificateBundlePage
