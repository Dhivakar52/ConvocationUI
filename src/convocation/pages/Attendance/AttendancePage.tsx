import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Download,
  Search,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { students } from '../../data/mockData'
import {
  ConvocationTablePagination,
  useConvocationPagination,
} from '../../components/common'
import { exportToExcel, formatSeatNumber } from '../../utils'

type AttendanceStatus = 'Present' | 'Late' | 'Absent'
type AttendanceTab = 'students' | 'staff'

interface StudentAttendanceRow {
  id: string
  registrationNumber: string
  name: string
  department: string
  gender: 'Male' | 'Female'
  degree: string
  program: string
  seat: string
  coordinator: string
  status: AttendanceStatus
  checkInTime: string
}

interface StaffAttendanceRow {
  id: string
  name: string
  role: string
  department: string
  gender: 'Male' | 'Female'
  assignedArea: string
  studentsAssigned: number
  status: AttendanceStatus
  checkInTime: string
}

const STAFF_ROSTER: Omit<StaffAttendanceRow, 'studentsAssigned'>[] = [
  { id: 'STF-2026-001', name: 'Dr. G. Venkataraman', role: 'Ceremony Coordinator', department: 'Management Studies', gender: 'Male', assignedArea: 'Block A · Rows A–C', status: 'Present', checkInTime: '07:42 AM' },
  { id: 'STF-2026-002', name: 'Dr. Anitha Selvan', role: 'Student Coordinator', department: 'Computer Applications', gender: 'Female', assignedArea: 'Block A · Rows D–F', status: 'Present', checkInTime: '07:48 AM' },
  { id: 'STF-2026-003', name: 'Dr. C. Kavitha', role: 'Faculty Marshal', department: 'Commerce', gender: 'Female', assignedArea: 'Block B · Rows A–C', status: 'Late', checkInTime: '08:07 AM' },
  { id: 'STF-2026-004', name: 'Prof. Preethi Sundar', role: 'Row Coordinator', department: 'Computer Applications', gender: 'Female', assignedArea: 'Block B · Rows D–F', status: 'Present', checkInTime: '07:51 AM' },
  { id: 'STF-2026-005', name: 'Prof. Deepa Nair', role: 'Row Coordinator', department: 'Business Administration', gender: 'Female', assignedArea: 'Block C · Rows A–C', status: 'Present', checkInTime: '07:55 AM' },
  { id: 'STF-2026-006', name: 'Prof. Rajesh V.', role: 'Entry Gate Coordinator', department: 'Management Studies', gender: 'Male', assignedArea: 'Gate 1', status: 'Present', checkInTime: '07:36 AM' },
  { id: 'STF-2026-007', name: 'Dr. Ramesh Kumar', role: 'Student Coordinator', department: 'Computer Applications', gender: 'Male', assignedArea: 'Block C · Rows D–F', status: 'Present', checkInTime: '07:59 AM' },
  { id: 'STF-2026-008', name: 'Prof. S. Meenakshi', role: 'Help Desk Coordinator', department: 'Online Education', gender: 'Female', assignedArea: 'Registration Desk', status: 'Late', checkInTime: '08:11 AM' },
  { id: 'STF-2026-009', name: 'Dr. R. Kingsly', role: 'Faculty Marshal', department: 'Engineering', gender: 'Male', assignedArea: 'Center Aisle', status: 'Present', checkInTime: '07:45 AM' },
  { id: 'STF-2026-010', name: 'Dr. C. Lakshmi', role: 'Exit Coordinator', department: 'Computer Science', gender: 'Female', assignedArea: 'Gate 2', status: 'Absent', checkInTime: '—' },
]

const getStatusForStudent = (index: number): AttendanceStatus => {
  if (index % 10 === 8) return 'Absent'
  if (index % 7 === 5) return 'Late'
  return 'Present'
}

const studentRows: StudentAttendanceRow[] = students.map((student, index) => {
  const status = getStatusForStudent(index)
  const minutes = 18 + ((index * 4) % 42)
  return {
    id: student.id,
    registrationNumber: student.registrationNumber || student.id,
    name: student.name,
    department: student.department,
    gender: index % 2 === 0 ? 'Male' : 'Female',
    degree: student.degree || student.department,
    program: student.program || student.onlineCourse || student.department,
    seat: formatSeatNumber(student.seatNumber || student.seat),
    coordinator: student.facultyAssigned || 'Convocation Desk',
    status,
    checkInTime: status === 'Absent' ? '—' : `${status === 'Late' ? '08' : '07'}:${String(minutes).padStart(2, '0')} AM`,
  }
})

const staffRows: StaffAttendanceRow[] = STAFF_ROSTER.map((staff, index) => {
  const normalizedStaffName = staff.name.toLowerCase().replace(/[^a-z]/g, '')
  const matchedStudents = students.filter((student) => {
    const assigned = (student.facultyAssigned || '').toLowerCase().replace(/[^a-z]/g, '')
    return assigned.includes(normalizedStaffName)
  }).length
  return { ...staff, studentsAssigned: matchedStudents || (index + 1) * 3 }
})

const statusClassName = (status: AttendanceStatus) =>
  `attendance-status attendance-status-${status.toLowerCase()}`

export function AttendancePage() {
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState<AttendanceTab>('students')
  const [query, setQuery] = useState('')
  const departmentFilter = searchParams.get('attendanceDepartment') || 'All'
  const genderFilter = searchParams.get('attendanceGender') || 'All'
  const statusFilter = searchParams.get('attendanceStatus') || 'All'

  const filteredStudents = useMemo(() => {
    const search = query.trim().toLowerCase()
    return studentRows.filter((row) => {
      const searchMatch = !search || Object.values(row).join(' ').toLowerCase().includes(search)
      const departmentMatch = departmentFilter === 'All' || row.department === departmentFilter
      const genderMatch = genderFilter === 'All' || row.gender === genderFilter
      const statusMatch = statusFilter === 'All' || row.status === statusFilter
      return searchMatch && departmentMatch && genderMatch && statusMatch
    })
  }, [departmentFilter, genderFilter, query, statusFilter])

  const filteredStaff = useMemo(() => {
    const search = query.trim().toLowerCase()
    return staffRows.filter((row) => {
      const searchMatch = !search || Object.values(row).join(' ').toLowerCase().includes(search)
      const departmentMatch = departmentFilter === 'All' || row.department === departmentFilter
      const genderMatch = genderFilter === 'All' || row.gender === genderFilter
      const statusMatch = statusFilter === 'All' || row.status === statusFilter
      return searchMatch && departmentMatch && genderMatch && statusMatch
    })
  }, [departmentFilter, genderFilter, query, statusFilter])

  const activeRows: Array<StudentAttendanceRow | StaffAttendanceRow> =
    activeTab === 'students' ? filteredStudents : filteredStaff
  const resetKey = `${activeTab}|${query}|${departmentFilter}|${genderFilter}|${statusFilter}`
  const { currentPage, pageSize, paginatedItems, setCurrentPage, setPageSize } =
    useConvocationPagination(activeRows, 10, resetKey)

  const summary = useMemo(() => ({
    total: activeRows.length,
    present: activeRows.filter((row) => row.status === 'Present').length,
    late: activeRows.filter((row) => row.status === 'Late').length,
    absent: activeRows.filter((row) => row.status === 'Absent').length,
  }), [activeRows])

  const switchTab = (tab: AttendanceTab) => {
    setActiveTab(tab)
    setQuery('')
  }

  const handleExport = () => {
    if (activeTab === 'students') {
      exportToExcel(
        'convocation-student-attendance',
        'Student Attendance',
        ['S.No.', 'Registration No.', 'Student Name', 'Attendance', 'Check-in Time', 'Degree', 'Program', 'Seat No.', 'Faculty / Coordinator'],
        filteredStudents.map((row, index) => [index + 1, row.registrationNumber, row.name, row.status, row.checkInTime, row.degree, row.program, row.seat, row.coordinator]),
      )
      return
    }

    exportToExcel(
      'convocation-staff-attendance',
      'Staff Attendance',
      ['S.No.', 'Staff ID', 'Staff Name', 'Attendance', 'Check-in Time', 'Role', 'Department', 'Assigned Area', 'Students Assigned'],
      filteredStaff.map((row, index) => [index + 1, row.id, row.name, row.status, row.checkInTime, row.role, row.department, row.assignedArea, row.studentsAssigned]),
    )
  }

  return (
    <div className="page attendance-page">
      <header className="welcome attendance-welcome">
        <div>
          <p className="attendance-eyebrow">CONVOCATION OPERATIONS</p>
          <h2>Convocation Attendance</h2>
          <p>Student and staff attendance report for the convocation ceremony</p>
        </div>
        <button type="button" className="primary attendance-export" onClick={handleExport}>
          <Download size={17} /> Export Excel
        </button>
      </header>

      <div className="attendance-tabs" role="tablist" aria-label="Attendance reports">
        <button type="button" role="tab" aria-selected={activeTab === 'students'} className={activeTab === 'students' ? 'active' : ''} onClick={() => switchTab('students')}>
          <Users size={18} />
          <span>Student Attendance</span>
          <strong>{studentRows.length}</strong>
        </button>
        <button type="button" role="tab" aria-selected={activeTab === 'staff'} className={activeTab === 'staff' ? 'active' : ''} onClick={() => switchTab('staff')}>
          <UserCheck size={18} />
          <span>Staff Attendance</span>
          <strong>{staffRows.length}</strong>
        </button>
      </div>

      <section className="attendance-summary" aria-label="Attendance summary">
        <article><span className="attendance-summary-icon total"><CalendarCheck2 /></span><div><small>Total {activeTab === 'students' ? 'Students' : 'Staff'}</small><strong>{summary.total}</strong></div></article>
        <article><span className="attendance-summary-icon present"><CheckCircle2 /></span><div><small>Present</small><strong>{summary.present}</strong></div></article>
        <article><span className="attendance-summary-icon late"><Clock3 /></span><div><small>Late Present</small><strong>{summary.late}</strong></div></article>
        <article><span className="attendance-summary-icon absent"><UserX /></span><div><small>Absent</small><strong>{summary.absent}</strong></div></article>
      </section>

      <section className="panel table-panel attendance-table-panel">
        <div className="attendance-report-head">
          <div>
            <h3>{activeTab === 'students' ? 'Student Attendance Report' : 'Staff Attendance Report'}</h3>
            <p>Annual Convocation 2026 · Dr. T. P. Ganesan Auditorium</p>
          </div>
          <div className="attendance-toolbar">
            <label className="attendance-search">
              <Search size={17} />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={activeTab === 'students' ? 'Search name, registration or seat...' : 'Search staff, department or area...'} />
            </label>
          </div>
        </div>

        <div className="table-scroll attendance-table-scroll">
          {activeTab === 'students' ? (
            <table>
              <thead><tr><th>S.No.</th><th>Registration No.</th><th>Student Name</th><th>Attendance</th><th>Check-in Time</th><th>Degree</th><th>Program</th><th>Seat No.</th><th>Faculty / Coordinator</th></tr></thead>
              <tbody>
                {(paginatedItems as StudentAttendanceRow[]).map((row, index) => (
                  <tr key={row.id}><td>{(currentPage - 1) * pageSize + index + 1}</td><td><span className="attendance-id">{row.registrationNumber}</span></td><td><strong className="attendance-name">{row.name}</strong></td><td><span className={statusClassName(row.status)}>{row.status}</span></td><td>{row.checkInTime}</td><td>{row.degree}</td><td className="attendance-program">{row.program}</td><td>{row.seat}</td><td>{row.coordinator}</td></tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead><tr><th>S.No.</th><th>Staff ID</th><th>Staff Name</th><th>Attendance</th><th>Check-in Time</th><th>Role</th><th>Department</th><th>Assigned Area</th><th>Students Assigned</th></tr></thead>
              <tbody>
                {(paginatedItems as StaffAttendanceRow[]).map((row, index) => (
                  <tr key={row.id}><td>{(currentPage - 1) * pageSize + index + 1}</td><td><span className="attendance-id">{row.id}</span></td><td><strong className="attendance-name">{row.name}</strong></td><td><span className={statusClassName(row.status)}>{row.status}</span></td><td>{row.checkInTime}</td><td>{row.role}</td><td>{row.department}</td><td>{row.assignedArea}</td><td>{row.studentsAssigned}</td></tr>
                ))}
              </tbody>
            </table>
          )}
          {activeRows.length === 0 && <div className="attendance-empty">No attendance records match the selected filters.</div>}
        </div>

        <ConvocationTablePagination currentPage={currentPage} totalItems={activeRows.length} pageSize={pageSize} onPageChange={setCurrentPage} onPageSizeChange={setPageSize} itemLabel={activeTab === 'students' ? 'students' : 'staff'} />
      </section>
    </div>
  )
}

export default AttendancePage
