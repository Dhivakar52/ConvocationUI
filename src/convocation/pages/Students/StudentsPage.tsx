import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Award,
  CircleCheck,
  Clock,
  Download,
  FileUp,
  MoreHorizontal,
  Package,
  ScanFace,
  Users,
} from 'lucide-react'
import type { Student } from '../../types'
import {
  ConvocationDetailDrawer,
  RegistrationNumberButton,
  ConvocationTablePagination,
  useConvocationPagination,
} from '../../components/common'
import { ImportModal } from './ImportModal'
import { exportToCSV, formatSeatNumber, isSeatNotApplicable } from '../../utils'
import { students as mockStudents } from '../../data/mockData'

export interface StudentsPageProps {
  query?: string
  levelFilter?: string
  degreeFilterId?: number | null
  courseFilter?: string
  durationFilter?: string
  statusFilter?: string
  onNavigateToVerification?: () => void
}

const DEFAULT_PAGE_SIZE = 10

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
  const students = mockStudents
  const navigate = useNavigate()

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

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedStudents,
    setCurrentPage,
    setPageSize,
  } = useConvocationPagination(
      visible,
      DEFAULT_PAGE_SIZE,
      [query, levelFilter, courseFilter, durationFilter, statusFilter].join('|'),
    )

  const totalCount = students.length
  const registeredCount = students.filter(
    (student) => student.convocationRegistered === 'Yes',
  ).length
  const registrationPendingCount =
    Math.max(totalCount - registeredCount, 0)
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

      <section className="panel table-panel">
        <div className="table-header-bar">
          <div className="table-header-info">
            <span className="live-count-pill">
              {visible.length} Students Listed
            </span>
            {(query || (levelFilter && levelFilter !== 'All') || (courseFilter && courseFilter !== 'All') || (durationFilter && durationFilter !== 'All') || (statusFilter && statusFilter !== 'All')) && (
              <span className="filter-active-indicator">
                Filters active in header: {[
                  query ? `Search: "${query}"` : null,
                  levelFilter && levelFilter !== 'All' ? `Degree: ${levelFilter}` : null,
                  courseFilter && courseFilter !== 'All' ? `Program: ${courseFilter}` : null,
                  durationFilter && durationFilter !== 'All' ? `Duration: ${durationFilter}` : null,
                  statusFilter && statusFilter !== 'All' ? `Status: ${statusFilter}` : null,
                ].filter(Boolean).join(' · ')}
              </span>
            )}
          </div>
        </div>

        <div className="table-scroll">
          <table className="convocation-sticky-table students-data-table">
            <thead>
              <tr>
                <th className="sno-th">S.No.</th>
                <th>Student ID</th>
                <th>Student Name</th>
                <th>Registration Numer</th>
                <th>Academic Year</th>
                <th>Aadhaar No.</th>
                <th>Mobile No.</th>
                <th>Official Email</th>
                <th>Personal Email</th>
                <th>Degree</th>
                <th>Program</th>
                <th>Graduation Type</th>
                <th>Degree Mode</th>
                <th>Convocation Name</th>
                <th>Convocation Date</th>
                <th>Venue Name</th>
                <th>Venue Address</th>
                <th>Convocation Reg. No.</th>
                <th>Guest Count</th>
                <th>Seat No.</th>
                <th>Registered</th>
                <th>Registered At</th>
                <th>Gown Paid</th>
                <th>Gown Paid At</th>
                <th>Tag Issued</th>
                <th>Tag Issued At</th>
                <th>Gown Received</th>
                <th>Gown Received At</th>
                <th>Gown Returned</th>
                <th>Gown Returned At</th>
                <th>Refreshment Received</th>
                <th>Refreshment Received At</th>
                <th>Tokens</th>
                <th>Bundle ID</th>
                <th>Faculty Name</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={36} className="muted" style={{ textAlign: 'center', padding: '28px' }}>
                    No convocation students found.
                  </td>
                </tr>
              ) : paginatedStudents.map((s, idx) => (
                <tr key={s.id}>
                  <td className="sno-td">
                    <span className="table-sno">{(currentPage - 1) * pageSize + idx + 1}</span>
                  </td>
                  <td>
                    <span className="table-reg-num">{s.id}</span>
                  </td>
                  <td>
                    <strong>{s.name}</strong>
                  </td>
                  <td>
                    <RegistrationNumberButton value={s.registrationNumber} onClick={() => setSelectedStudent(s)} />
                  </td>
                  <td>
                    {s.academicYear || '—'}
                  </td>
                  <td>
                    <span className="table-mobile">{s.aadharNumber || '—'}</span>
                  </td>
                  <td>
                    <span className="table-mobile">{s.mobileNumber || '—'}</span>
                  </td>
                  <td>
                    <span className="table-email">{s.officialEmail || s.email || '—'}</span>
                  </td>
                  <td>
                    <span className="table-email">
                      {s.personalEmail || '—'}
                    </span>
                  </td>
                  <td>
                    {s.degree || '—'}
                  </td>
                  <td>
                    <span className="table-course-badge">{s.program || '—'}</span>
                  </td>
                  <td>
                    <span className={s.graduationType ? (s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug') : 'muted'}>
                      {s.graduationType || '—'}
                    </span>
                  </td>
                  <td>
                    <span className={s.degreeMode ? (s.degreeMode === 'In-Person' ? 'table-badge-inperson' : 'table-badge-online') : 'muted'}>
                      {s.degreeMode || '—'}
                    </span>
                  </td>
                  <td>
                    {s.convocationName || '—'}
                  </td>
                  <td>
                    {s.convocationDate || '—'}
                  </td>
                  <td>
                    {s.venueName || '—'}
                  </td>
                  <td>
                    {s.venueAddress || '—'}
                  </td>
                  <td>
                    <span className="table-reg-num">{s.convocationRegistrationNumber || '—'}</span>
                  </td>
                  <td>
                    <span className="table-guest-pill">{Math.min(Math.max(s.numberOfGuests ?? 0, 0), 1)}</span>
                  </td>
                  <td>
                    <span
                      className={`table-seat-pill ${
                        isSeatNotApplicable(s.seatNumber || s.seat) ? 'unallocated' : ''
                      }`}
                    >
                      {formatSeatNumber(s.seatNumber || s.seat)}
                    </span>
                  </td>
                  <td>
                    <span className={s.convocationRegistered === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
                      {s.convocationRegistered || 'No'}
                    </span>
                  </td>
                  <td>
                    {s.registeredAt || '—'}
                  </td>
                  <td>
                    <span className={s.convocationGownPaid === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
                      {s.convocationGownPaid || 'No'}
                    </span>
                  </td>
                  <td>
                    {s.gownPaidAt || '—'}
                  </td>
                  <td>
                    <span className={s.tagIssued === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
                      {s.tagIssued || 'No'}
                    </span>
                  </td>
                  <td>
                    {s.tagIssuedAt || '—'}
                  </td>
                  <td>
                    <span className={s.gownReceived === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
                      {s.gownReceived || 'No'}
                    </span>
                  </td>
                  <td>
                    {s.gownReceivedAt || '—'}
                  </td>
                  <td>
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
                  </td>
                  <td>{s.gownReturnedAt || '—'}</td>
                  <td>
                    <span className={s.refreshmentReceived === 'Yes' ? 'table-badge-yes' : 'table-badge-no'}>
                      {s.refreshmentReceived || 'No'}
                    </span>
                  </td>
                  <td>{s.refreshmentReceivedAt || '—'}</td>
                  <td>{s.tokens || '—'}</td>
                  <td>
                    {s.bundleId ? (
                      <span className="table-bundle-pill">
                        <Package size={12} /> {s.bundleId}
                      </span>
                    ) : (
                      <span className="muted">—</span>
                    )}
                  </td>
                  <td>{s.facultyAssigned || '—'}</td>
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
              ))}
            </tbody>
          </table>
        </div>

        <ConvocationTablePagination
          currentPage={currentPage}
          totalItems={visible.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
      </section>

      {showImport && <ImportModal close={() => setShowImport(false)} />}

      <ConvocationDetailDrawer
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        student={selectedStudent}
      />
    </div>
  )
}

export default StudentsPage

