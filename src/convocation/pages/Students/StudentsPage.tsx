import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  AlertCircle,
  Award,
  CircleCheck,
  Clock,
  Download,
  FileUp,
  Package,
  RefreshCw,
  ScanFace,
  Users,
} from 'lucide-react'
import type { Student } from '../../types'
import type { RootState } from '../../../redux/store'
import {
  ConvocationDetailDrawer,
  RegistrationNumberButton,
} from '../../components/common'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { ActionMenu } from '../../../common/ActionMenu'
import { ImportModal } from './ImportModal'
import { exportToCSV, formatSeatNumber, isSeatNotApplicable } from '../../utils'
import {
  extractApiErrorMessage,
  fetchConvocationStaffGraduateDetail,
  fetchConvocationStudentList,
  mapApiRecordToStudent,
  mergeStudentDetails,
  parsePositiveInt,
} from '../../api/convocationStaff'

export interface StudentsPageProps {
  query?: string
  levelFilter?: string
  degreeFilterId?: number | null
  courseFilter?: string
  durationFilter?: string
  statusFilter?: string
  onNavigateToVerification?: () => void
}

export function StudentsPage({
  query: propQuery,
  levelFilter: propLevelFilter,
  courseFilter: propCourseFilter,
  durationFilter: propDurationFilter,
  statusFilter: propStatusFilter,
  onNavigateToVerification: propOnNavigateToVerification,
}: StudentsPageProps = {}) {
  const [internalQuery] = useState('')
  const [internalLevelFilter] = useState('All')
  const [internalCourseFilter] = useState('All')
  const [internalDurationFilter] = useState('All')
  const [internalStatusFilter] = useState('All')
  const [showImport, setShowImport] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [apiTotalCount, setApiTotalCount] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const detailRequestIdRef = useRef(0)
  const navigate = useNavigate()
  const auth = useSelector((state: RootState) => state.authSlice)
  const empId = useMemo(
    () =>
      parsePositiveInt(auth.emp_id) ??
      parsePositiveInt(auth.profileDetails?.employeeId) ??
      undefined,
    [auth.emp_id, auth.profileDetails?.employeeId],
  )

  const handleSelectStudent = useCallback(
    async (student: Student) => {
      setSelectedStudent(student)
      setDetailError(null)
      const numericId = parsePositiveInt(student.studentId ?? student.id)
      if (!numericId) {
        setIsLoadingDetail(false)
        return
      }

      const reqId = ++detailRequestIdRef.current
      setIsLoadingDetail(true)
      try {
        const record = await fetchConvocationStaffGraduateDetail(numericId, auth.token || undefined)
        if (detailRequestIdRef.current !== reqId) return
        if (record) {
          const detailStudent = mapApiRecordToStudent(record)
          setSelectedStudent((current) =>
            current && current.id === student.id ? mergeStudentDetails(current, detailStudent) : current,
          )
        }
      } catch (error) {
        if (detailRequestIdRef.current !== reqId) return
        setDetailError(
          extractApiErrorMessage(error, 'Unable to load complete student details.'),
        )
      } finally {
        if (detailRequestIdRef.current === reqId) {
          setIsLoadingDetail(false)
        }
      }
    },
    [auth.token],
  )

  const handleCloseDrawer = useCallback(() => {
    detailRequestIdRef.current += 1
    setSelectedStudent(null)
    setDetailError(null)
    setIsLoadingDetail(false)
  }, [])

  const handleFaceVerification = () => {
    if (propOnNavigateToVerification) {
      propOnNavigateToVerification()
      return
    }
    try {
      navigate('/admin/dashboard/convocation/verification')
    } catch {
      window.location.href = '/admin/dashboard/convocation/verification'
    }
  }

  const query = propQuery !== undefined ? propQuery : internalQuery
  const levelFilter = propLevelFilter !== undefined ? propLevelFilter : internalLevelFilter
  const courseFilter = propCourseFilter !== undefined ? propCourseFilter : internalCourseFilter
  const durationFilter = propDurationFilter !== undefined ? propDurationFilter : internalDurationFilter
  const statusFilter = propStatusFilter !== undefined ? propStatusFilter : internalStatusFilter

  const loadStudents = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const result = await fetchConvocationStudentList(
        {
          searchText: query.trim(),
          pageNo: 0,
          recordCount: 0,
          ...(empId ? { empId } : {}),
        },
        auth.token || undefined,
      )
      setStudents(result.items)
      setApiTotalCount(result.totalCount)
    } catch (error) {
      setStudents([])
      setApiTotalCount(0)
      setLoadError(
        extractApiErrorMessage(error, 'Unable to load convocation students from the server.'),
      )
    } finally {
      setIsLoading(false)
    }
  }, [auth.token, empId, query])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStudents()
    }, 250)
    return () => window.clearTimeout(timer)
  }, [loadStudents])

  const visible = useMemo(() => {
    return students.filter((s) => {
      const q = query.toLowerCase()
      const searchMatch =
        !query ||
        `${s.name} ${s.id} ${s.registrationNumber || ''} ${s.department} ${s.level || ''} ${s.onlineCourse || ''} ${s.duration || ''} ${s.personalEmail || ''} ${s.officialEmail || ''} ${s.mobileNumber || ''} ${s.bundleId || ''}`
          .toLowerCase()
          .includes(q)

      const levelMatch =
        levelFilter === 'All' || s.degree === levelFilter || s.level === levelFilter

      const courseMatch =
        courseFilter === 'All' ||
        s.onlineCourse === courseFilter ||
        s.department === courseFilter ||
        s.program === courseFilter

      const durationMatch =
        durationFilter === 'All' || s.duration === durationFilter

      const statusMatch =
        statusFilter === 'All' ||
        (statusFilter === 'DegreeRegistered' && s.degreeRegistered === 'Yes') ||
        (statusFilter === 'DegreePending' && s.degreeRegistered === 'No') ||
        (statusFilter === 'In-Person' && s.degreeMode === 'In-Person') ||
        (statusFilter === 'Online' && s.degreeMode === 'Online') ||
        (statusFilter === 'ConvocationRegistered' && s.convocationRegistered === 'Yes') ||
        (statusFilter === 'GownPaid' && s.convocationGownPaid === 'Yes') ||
        (statusFilter === 'GownPending' && s.convocationGownPaid === 'No')

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, durationFilter, statusFilter])

  const totalCount = apiTotalCount !== null && apiTotalCount > students.length ? apiTotalCount : students.length
  const registeredCount = students.filter(
    (student) => student.convocationRegistered === 'Yes',
  ).length
  const registrationPendingCount =
    Math.max(students.length - registeredCount, 0)
  const percentage = (value: number) => totalCount > 0 ? `${((value / totalCount) * 100).toFixed(1)}%` : '0%'

  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No.',
      'Student ID',
      'Student Name',
      'Register No.',
      'Academic Year',
      'Aadhaar No.',
      'Mobile No.',
      'Official Email',
      'Personal Email',
      'Degree',
      'Program',
      'Graduation Type',
      'Degree Mode',
      'Convocation Name',
      'Convocation Date',
      'Venue Name',
      'Venue Address',
      'Convocation Reg. No.',
      'Guest Count',
      'Seat No.',
      'Registered',
      'Registered At',
      'Gown Paid',
      'Gown Paid At',
      'Tag Issued',
      'Tag Issued At',
      'Gown Received',
      'Gown Received At',
      'Gown Returned',
      'Gown Returned At',
      'Refreshment Received',
      'Refreshment Received At',
      'Tokens',
      'Bundle ID',
      'Faculty Name',
    ]

    const rows = visible.map((s, idx) => [
      idx + 1,
      s.id,
      s.name,
      s.registrationNumber || '—',
      s.academicYear || '—',
      s.aadharNumber || '—',
      s.mobileNumber || '—',
      s.officialEmail || s.email || '—',
      s.personalEmail || '—',
      s.degree || '—',
      s.program || '—',
      s.graduationType || '—',
      s.degreeMode || '—',
      s.convocationName || '—',
      s.convocationDate || '—',
      s.venueName || '—',
      s.venueAddress || '—',
      s.convocationRegistrationNumber || '—',
      Math.min(Math.max(s.numberOfGuests ?? 0, 0), 1),
      formatSeatNumber(s.seatNumber || s.seat),
      s.convocationRegistered || 'No',
      s.registeredAt || '—',
      s.convocationGownPaid || 'No',
      s.gownPaidAt || '—',
      s.tagIssued || 'No',
      s.tagIssuedAt || '—',
      s.gownReceived || 'No',
      s.gownReceivedAt || '—',
      s.gownReturn || 'No',
      s.gownReturnedAt || '—',
      s.refreshmentReceived || 'No',
      s.refreshmentReceivedAt || '—',
      s.tokens || '—',
      s.bundleId || '—',
      s.facultyAssigned || '—',
    ])

    exportToCSV(`srm_student_list_${Date.now()}`, headers, rows)
  }, [visible])

  useEffect(() => {
    const handleExport = () => handleExportCSV();
    window.addEventListener("admin-convocation-export", handleExport);
    return () => window.removeEventListener("admin-convocation-export", handleExport);
  }, [handleExportCSV]);

  const filterFields = useMemo<ModuleFilterField[]>(() => {
    const degrees = Array.from(new Set(students.map((s) => s.degree).filter(Boolean) as string[]))
    const programs = Array.from(new Set(students.map((s) => s.program).filter(Boolean) as string[]))
    const gradTypes = Array.from(new Set(students.map((s) => s.graduationType).filter(Boolean) as string[]))

    return [
      { label: 'Degree', key: 'degree', type: 'select', options: degrees },
      { label: 'Program', key: 'program', type: 'select', options: programs },
      { label: 'Graduation Type', key: 'graduationType', type: 'select', options: gradTypes },
      { label: 'Degree Mode', key: 'degreeMode', type: 'select', options: ['Online', 'In-Person'] },
      { label: 'Registered', key: 'convocationRegistered', type: 'select', options: ['Yes', 'No'] },
      { label: 'Gown Paid', key: 'convocationGownPaid', type: 'select', options: ['Yes', 'No'] },
    ]
  }, [students])

  const columns = useMemo<ColumnDef<Student>[]>(
    () => [
      {
        id: 'sno',
        header: 'S.No.',
        enableSorting: false,
        enableHiding: false,
        width: 68,
        render: (_val, _record, index) => (
          <span className="table-sno">{index + 1}</span>
        ),
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Student Name',
        enableHiding: false,
        render: (_val, s) => <strong>{s.name}</strong>,
      },
      {
        id: 'registrationNumber',
        accessorKey: 'registrationNumber',
        header: 'Register No.',
        render: (_val, s) => (
          <RegistrationNumberButton
            value={s.registrationNumber}
            onClick={() => void handleSelectStudent(s)}
          />
        ),
      },
      {
        id: 'academicYear',
        accessorKey: 'academicYear',
        header: 'Academic Year',
        render: (_val, s) => s.academicYear || '—',
      },
      {
        id: 'mobileNumber',
        accessorKey: 'mobileNumber',
        header: 'Mobile No.',
        render: (_val, s) => (
          <span className="table-mobile">{s.mobileNumber || '—'}</span>
        ),
      },
      {
        id: 'personalEmail',
        accessorKey: 'personalEmail',
        header: 'Personal Email',
        render: (_val, s) => (
          <span className="table-email">{s.personalEmail || '—'}</span>
        ),
      },
      {
        id: 'officialEmail',
        accessorKey: 'officialEmail',
        header: 'Official Email',
        render: (_val, s) => (
          <span className="table-email">{s.officialEmail || s.email || '—'}</span>
        ),
      },
      {
        id: 'degree',
        accessorKey: 'degree',
        header: 'Degree',
        render: (_val, s) => s.degree || '—',
      },
      {
        id: 'program',
        accessorKey: 'program',
        header: 'Program',
        render: (_val, s) => (
          <span className="table-course-badge">{s.program || '—'}</span>
        ),
      },
      {
        id: 'graduationType',
        accessorKey: 'graduationType',
        header: 'Graduation Type',
        render: (_val, s) => (
          <span className={s.graduationType ? (s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug') : 'muted'}>
            {s.graduationType || '—'}
          </span>
        ),
      },
      {
        id: 'id',
        accessorKey: 'id',
        header: 'Student ID',
        render: (_val, s) => <span className="table-reg-num">{s.id}</span>,
      },
      {
        id: 'aadharNumber',
        accessorKey: 'aadharNumber',
        header: 'Aadhaar No.',
        render: (_val, s) => (
          <span className="table-mobile">{s.aadharNumber || '—'}</span>
        ),
      },
      {
        id: 'degreeMode',
        accessorKey: 'degreeMode',
        header: 'Degree Mode',
        render: (_val, s) => (
          <span className={s.degreeMode ? (s.degreeMode === 'In-Person' ? 'table-badge-inperson' : 'table-badge-online') : 'muted'}>
            {s.degreeMode || '—'}
          </span>
        ),
      },
      {
        id: 'convocationName',
        accessorKey: 'convocationName',
        header: 'Convocation Name',
        render: (_val, s) => s.convocationName || '—',
      },
      {
        id: 'convocationDate',
        accessorKey: 'convocationDate',
        header: 'Convocation Date',
        render: (_val, s) => s.convocationDate || '—',
      },
      {
        id: 'venueName',
        accessorKey: 'venueName',
        header: 'Venue Name',
        render: (_val, s) => s.venueName || '—',
      },
      {
        id: 'venueAddress',
        accessorKey: 'venueAddress',
        header: 'Venue Address',
        render: (_val, s) => s.venueAddress || '—',
      },
      {
        id: 'convocationRegistrationNumber',
        accessorKey: 'convocationRegistrationNumber',
        header: 'Convocation Reg. No.',
        render: (_val, s) => (
          <span className="table-reg-num">{s.convocationRegistrationNumber || '—'}</span>
        ),
      },
      {
        id: 'numberOfGuests',
        accessorKey: 'numberOfGuests',
        header: 'Guest Count',
        render: (_val, s) => (
          <span className="table-guest-pill">{Math.min(Math.max(s.numberOfGuests ?? 0, 0), 1)}</span>
        ),
      },
      {
        id: 'seatNumber',
        accessorKey: 'seatNumber',
        header: 'Seat No.',
        render: (_val, s) => (
          <span
            className={`table-seat-pill ${isSeatNotApplicable(s.seatNumber || s.seat) ? 'unallocated' : ''
              }`}
          >
            {formatSeatNumber(s.seatNumber || s.seat)}
          </span>
        ),
      },
      {
        id: 'convocationRegistered',
        accessorKey: 'convocationRegistered',
        header: 'Registered',
        render: (_val, s) => (
          <span className={s.convocationRegistered === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
            {s.convocationRegistered || 'No'}
          </span>
        ),
      },
      {
        id: 'registeredAt',
        accessorKey: 'registeredAt',
        header: 'Registered At',
        render: (_val, s) => s.registeredAt || '—',
      },
      {
        id: 'convocationGownPaid',
        accessorKey: 'convocationGownPaid',
        header: 'Gown Paid',
        render: (_val, s) => (
          <span className={s.convocationGownPaid === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
            {s.convocationGownPaid || 'No'}
          </span>
        ),
      },
      {
        id: 'gownPaidAt',
        accessorKey: 'gownPaidAt',
        header: 'Gown Paid At',
        render: (_val, s) => s.gownPaidAt || '—',
      },
      {
        id: 'tagIssued',
        accessorKey: 'tagIssued',
        header: 'Tag Issued',
        render: (_val, s) => (
          <span className={s.tagIssued === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
            {s.tagIssued || 'No'}
          </span>
        ),
      },
      {
        id: 'tagIssuedAt',
        accessorKey: 'tagIssuedAt',
        header: 'Tag Issued At',
        render: (_val, s) => s.tagIssuedAt || '—',
      },
      {
        id: 'gownReceived',
        accessorKey: 'gownReceived',
        header: 'Gown Received',
        render: (_val, s) => (
          <span className={s.gownReceived === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
            {s.gownReceived || 'No'}
          </span>
        ),
      },
      {
        id: 'gownReceivedAt',
        accessorKey: 'gownReceivedAt',
        header: 'Gown Received At',
        render: (_val, s) => s.gownReceivedAt || '—',
      },
      {
        id: 'gownReturn',
        accessorKey: 'gownReturn',
        header: 'Gown Returned',
        render: (_val, s) => (
          <span
            className={
              s.gownReturn === 'Yes'
                ? 'table-badge-yes'
                : s.gownReturn === 'Pending'
                  ? 'table-badge-pending'
                  : 'table-badge-no'
            }
          >
            {s.gownReturn || 'No'}
          </span>
        ),
      },
      {
        id: 'gownReturnedAt',
        accessorKey: 'gownReturnedAt',
        header: 'Gown Returned At',
        render: (_val, s) => s.gownReturnedAt || '—',
      },
      {
        id: 'refreshmentReceived',
        accessorKey: 'refreshmentReceived',
        header: 'Refreshment Received',
        render: (_val, s) => (
          <span className={s.refreshmentReceived === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
            {s.refreshmentReceived || 'No'}
          </span>
        ),
      },
      {
        id: 'refreshmentReceivedAt',
        accessorKey: 'refreshmentReceivedAt',
        header: 'Refreshment Received At',
        render: (_val, s) => s.refreshmentReceivedAt || '—',
      },
      {
        id: 'tokens',
        accessorKey: 'tokens',
        header: 'Tokens',
        render: (_val, s) => s.tokens || '—',
      },
      {
        id: 'bundleId',
        accessorKey: 'bundleId',
        header: 'Bundle ID',
        render: (_val, s) =>
          s.bundleId ? (
            <span className="table-bundle-pill">
              <Package size={12} /> {s.bundleId}
            </span>
          ) : (
            <span className="muted">—</span>
          ),
      },
      {
        id: 'facultyAssigned',
        accessorKey: 'facultyAssigned',
        header: 'Faculty Name',
        render: (_val, s) => s.facultyAssigned || '—',
      },
      {
        id: 'action',
        header: 'Action',
        enableSorting: false,
        enableHiding: false,
        meta: { type: 'actions', sticky: 'right' },
        width: 76,
        render: (_val, s) => (
          <ActionMenu<Student>
            item={s}
            onView={(student) => void handleSelectStudent(student)}
          />
        ),
      },
    ],
    [handleSelectStudent],
  )

  return (
    <div className="page">
      <section className="welcome">
        <div>
          <h2>Student Registry</h2>
          <p>Directorate of Online Education · BCA, BBA, MCA, MBA Programs</p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" onClick={handleExportCSV} type="button">
            <Download size={15} />
            Export CSV
          </button>
          <button className="primary" onClick={() => setShowImport(true)} type="button">
            <FileUp size={15} />
            Import students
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

      {/* Student Metrics in a Single Row */}
      <section className="student-metrics-single-row">
        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon available">
            <Users size={18} />
          </span>
          <p>
            <small title="Total Students">Total Students</small>
            <strong>{totalCount.toLocaleString()}</strong>
            <em>Total Cohort</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <Award size={18} />
          </span>
          <p>
            <small title="COE - Degree Registration & Payment done">COE Reg. & Paid</small>
            <strong>{registeredCount.toLocaleString()}</strong>
            <em>{percentage(registeredCount)} Degree Done</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon allocated">
            <CircleCheck size={18} />
          </span>
          <p>
            <small title="Convocation Registration">Convocation Registration</small>
            <strong>{registeredCount.toLocaleString()}</strong>
            <em>{percentage(registeredCount)} Confirmed</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <Clock size={18} />
          </span>
          <p>
            <small title="Pending Registration">Pending Registration</small>
            <strong>{registrationPendingCount.toLocaleString()}</strong>
            <em>{percentage(registrationPendingCount)} Pending</em>
          </p>
        </article>

      </section>

      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span className="flex items-center gap-2 font-medium">
            <AlertCircle size={16} />
            {loadError}
          </span>
          <button
            type="button"
            onClick={() => void loadStudents()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            <RefreshCw size={13} />
            Retry
          </button>
        </div>
      )}

      <StandardModuleTable<Student>
        eyebrow="Event Operations"
        title="Student List"
        icon={Users}
        columns={columns}
        data={visible}
        rowKey="id"
        isLoading={isLoading}
        searchPlaceholder="Filter students by name, reg id..."
        searchField={(s) =>
          `${s.name} ${s.id} ${s.registrationNumber || ''} ${s.department} ${s.level || ''} ${s.onlineCourse || ''} ${s.duration || ''} ${s.personalEmail || ''} ${s.officialEmail || ''} ${s.mobileNumber || ''} ${s.bundleId || ''}`
        }
        filterFields={filterFields}
        itemLabel="students"
        emptyMessage={loadError ? 'Unable to load convocation students.' : 'No convocation students found.'}
        pageSizeOptions={[10, 20, 50, 100]}
      />

      {showImport && <ImportModal close={() => setShowImport(false)} />}

      <ConvocationDetailDrawer
        open={Boolean(selectedStudent)}
        onClose={handleCloseDrawer}
        student={selectedStudent}
        isLoading={isLoadingDetail}
        error={detailError}
      />
    </div>
  )
}

export default StudentsPage

