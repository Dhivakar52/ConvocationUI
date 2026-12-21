import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Download,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react'
import { students } from '../../data/mockData'
import { StandardModuleTable, type ModuleFilterField } from '../../../common/StandardModuleTable'
import type { ColumnDef } from '../../../common/Datatable'
import { Status } from '../../../common/Status'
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

  const summary = useMemo(() => ({
    total: activeRows.length,
    present: activeRows.filter((row) => row.status === 'Present').length,
    late: activeRows.filter((row) => row.status === 'Late').length,
    absent: activeRows.filter((row) => row.status === 'Absent').length,
  }), [activeRows])

  const studentColumns = useMemo<ColumnDef<StudentAttendanceRow>[]>(() => [
    { id: 'sno', header: 'S.No.', enableSorting: false, enableHiding: false, width: 68, render: (_val, _row, index) => <span className="table-sno">{index + 1}</span> },
    { id: 'registrationNumber', accessorKey: 'registrationNumber', header: 'Registration No.', render: (_val, row) => <span className="attendance-id">{row.registrationNumber}</span> },
    { id: 'name', accessorKey: 'name', header: 'Student Name', enableHiding: false, render: (_val, row) => <strong className="attendance-name">{row.name}</strong> },
    { id: 'status', accessorKey: 'status', header: 'Attendance', render: (_val, row) => <Status status={row.status} /> },
    { id: 'checkInTime', accessorKey: 'checkInTime', header: 'Check-in Time' },
    { id: 'degree', accessorKey: 'degree', header: 'Degree' },
    { id: 'program', accessorKey: 'program', header: 'Program', render: (_val, row) => <span className="attendance-program">{row.program}</span> },
    { id: 'seat', accessorKey: 'seat', header: 'Seat No.' },
    { id: 'coordinator', accessorKey: 'coordinator', header: 'Faculty / Coordinator' },
  ], [])

  const staffColumns = useMemo<ColumnDef<StaffAttendanceRow>[]>(() => [
    { id: 'sno', header: 'S.No.', enableSorting: false, enableHiding: false, width: 68, render: (_val, _row, index) => <span className="table-sno">{index + 1}</span> },
    { id: 'id', accessorKey: 'id', header: 'Staff ID', render: (_val, row) => <span className="attendance-id">{row.id}</span> },
    { id: 'name', accessorKey: 'name', header: 'Staff Name', enableHiding: false, render: (_val, row) => <strong className="attendance-name">{row.name}</strong> },
    { id: 'status', accessorKey: 'status', header: 'Attendance', render: (_val, row) => <Status status={row.status} /> },
    { id: 'checkInTime', accessorKey: 'checkInTime', header: 'Check-in Time' },
    { id: 'role', accessorKey: 'role', header: 'Role' },
    { id: 'department', accessorKey: 'department', header: 'Department' },
    { id: 'assignedArea', accessorKey: 'assignedArea', header: 'Assigned Area' },
    { id: 'studentsAssigned', accessorKey: 'studentsAssigned', header: 'Students Assigned' },
  ], [])

  const filterFields = useMemo<ModuleFilterField[]>(() => {
    const sourceRows = activeTab === 'students' ? studentRows : staffRows
    const departments = Array.from(new Set(sourceRows.map((row) => row.department).filter(Boolean)))
    return [
      { label: 'Attendance', key: 'status', type: 'select', options: ['Present', 'Late', 'Absent'] },
      { label: 'Department', key: 'department', type: 'select', options: departments },
      { label: 'Gender', key: 'gender', type: 'select', options: ['Male', 'Female'] },
    ]
  }, [activeTab])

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

      {activeTab === 'students' ? (
        <StandardModuleTable<StudentAttendanceRow>
          eyebrow="Convocation Operations"
          title="Student Attendance Report"
          subtitle="Annual Convocation 2026 · Dr. T. P. Ganesan Auditorium"
          icon={Users}
          columns={studentColumns}
          data={filteredStudents}
          rowKey="id"
          searchPlaceholder="Search name, registration or seat..."
          filterFields={filterFields}
          itemLabel="students"
          emptyMessage="No attendance records match the selected filters."
          onExport={handleExport}
        />
      ) : (
        <StandardModuleTable<StaffAttendanceRow>
          eyebrow="Convocation Operations"
          title="Staff Attendance Report"
          subtitle="Annual Convocation 2026 · Dr. T. P. Ganesan Auditorium"
          icon={UserCheck}
          columns={staffColumns}
          data={filteredStaff}
          rowKey="id"
          searchPlaceholder="Search staff, department or area..."
          filterFields={filterFields}
          itemLabel="staff"
          emptyMessage="No attendance records match the selected filters."
          onExport={handleExport}
        />
      )}
    </div>
  )
}

export default AttendancePage
