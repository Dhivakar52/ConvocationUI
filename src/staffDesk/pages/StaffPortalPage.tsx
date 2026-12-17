import { useState, useMemo } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import JSZip from 'jszip'
import { Icon } from '../components/ui/Icon'
import { DEFAULT_STAFF, INITIAL_ROSTER, type StaffMember, type StudentRosterRecord } from '../config/staff'
import { DEFAULT_FACULTY } from '../config/faculty'
import campusLogo from '../assets/campus-trust-logo.png'
import type { FacultyMember } from '../types/faculty'
import studentPortraitGrid from '../assets/indian-student-portraits-grid.jpg'
import { SeatingLayout, type SeatAllocation } from '../components/seating/SeatingLayout'
import { StaffInstructionsPage } from './StaffInstructionsPage'
import type { CertificateStatus, CertificateStatusMap } from '../types/certificate'

export type StaffTab = 'counter' | 'seating' | 'roster' | 'instructions'

interface StaffPortalPageProps {
  staff?: StaffMember
  faculty?: FacultyMember
  initialTab?: StaffTab
  onLogout: () => void
  guestEnabled?: boolean
  certificateStatuses?: CertificateStatusMap
  onCertificateStatusChange?: (registerNumber: string, status: CertificateStatus) => void
}

const getKitIssuedCount = (student: StudentRosterRecord) =>
  Number(Boolean(student.attendanceRecorded)) +
  Number(Boolean(student.gownIssued)) +
  Number(Boolean(student.breakfastTokenIssued)) +
  Number(Boolean(student.lunchTokenIssued))

function StudentPortrait({ student, className = '' }: { student: StudentRosterRecord; className?: string }) {
  const column = student.photoIndex % 7
  const row = Math.floor(student.photoIndex / 7)

  return (
    <span
      className={`student-portrait-sprite ${className}`.trim()}
      role="img"
      aria-label={`${student.name} profile photo`}
      style={{
        backgroundImage: `url(${studentPortraitGrid})`,
        backgroundPosition: `${(column / 6) * 100}% ${(row / 5) * 100}%`,
      }}
    />
  )
}

const escapeExcelXml = (value: string | number) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&apos;')

const excelColumnName = (index: number) => {
  let value = index + 1
  let name = ''
  while (value > 0) {
    value -= 1
    name = String.fromCharCode(65 + (value % 26)) + name
    value = Math.floor(value / 26)
  }
  return name
}

async function exportDegreeDistributionWorkbook(faculty: FacultyMember, students: StudentRosterRecord[]) {
  const headers = [
    'S.No', 'Student Name', 'Register Number', 'Registration ID', 'Degree', 'Program',
    'Department', 'Block', 'Row', 'Seat', 'Faculty', 'Distribution Status',
    'Distributed At', 'Official Email', 'Mobile Number',
  ]
  const rows: Array<Array<string | number>> = [
    headers,
    ...students.map((student, index) => [
      index + 1,
      student.name,
      student.registerNumber,
      student.registrationId,
      student.degree,
      student.program,
      student.department,
      student.block,
      student.row,
      student.seat,
      faculty.name,
      student.degreeDistributed ? 'Distributed' : 'Pending',
      student.degreeDistributedAt || '',
      student.officialEmail,
      student.mobileNumber,
    ]),
  ]
  const lastColumn = excelColumnName(headers.length - 1)
  const sheetRows = rows.map((row, rowIndex) => {
    const cells = row.map((value, columnIndex) => {
      const reference = `${excelColumnName(columnIndex)}${rowIndex + 1}`
      return `<c r="${reference}" t="inlineStr"${rowIndex === 0 ? ' s="1"' : ''}><is><t>${escapeExcelXml(value)}</t></is></c>`
    }).join('')
    return `<row r="${rowIndex + 1}">${cells}</row>`
  }).join('')

  const zip = new JSZip()
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`)
  zip.folder('_rels')?.file('.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`)
  zip.folder('xl')?.file('workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Degree Distribution" sheetId="1" r:id="rId1"/></sheets>
</workbook>`)
  zip.folder('xl')?.folder('_rels')?.file('workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`)
  zip.folder('xl')?.file('styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2"><font><sz val="11"/><name val="DM Sans"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="DM Sans"/></font></fonts>
  <fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF155BC3"/><bgColor indexed="64"/></patternFill></fill></fills>
  <borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs>
</styleSheet>`)
  zip.folder('xl')?.folder('worksheets')?.file('sheet1.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <dimension ref="A1:${lastColumn}${rows.length}"/>
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>${headers.map((header, index) => `<col min="${index + 1}" max="${index + 1}" width="${Math.max(10, Math.min(32, header.length + 6))}" customWidth="1"/>`).join('')}</cols>
  <sheetData>${sheetRows}</sheetData>
  <autoFilter ref="A1:${lastColumn}${rows.length}"/>
</worksheet>`)

  const workbook = await zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
  const url = URL.createObjectURL(workbook)
  const link = document.createElement('a')
  const department = faculty.department.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase()
  link.href = url
  link.download = `${department}-degree-distribution-29-nov-2026.xlsx`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function StaffPortalPage({
  staff = DEFAULT_STAFF,
  faculty = DEFAULT_FACULTY,
  initialTab = 'instructions',
  onLogout,
  guestEnabled = true,
  certificateStatuses = {},
  onCertificateStatusChange,
}: StaffPortalPageProps) {
  const initialFacultyRoster = INITIAL_ROSTER
    .filter((student) => student.assignedFacultyId === faculty.id)
    .map((record) => {
      const student = { ...record, facultyName: staff.name }
      const certificate = certificateStatuses[student.registerNumber]
      return certificate
        ? {
            ...student,
            degreeDistributed: certificate.issued,
            degreeDistributedAt: certificate.issuedAt,
            certificateReceived: certificate.received,
            certificateReceivedAt: certificate.receivedAt,
            certificateAcknowledged: Boolean(certificate.staffAcknowledged),
            certificateAcknowledgedAt: certificate.staffAcknowledgedAt,
          }
        : student
    })
  const initialStudentId = initialFacultyRoster[0]?.id || INITIAL_ROSTER[0].id
  const location = useLocation()
  const navigate = useNavigate()
  const routeTab = location.pathname.split('/')[2]
  const staffTabs: StaffTab[] = ['instructions', 'roster', 'counter', 'seating']
  const activeTab = staffTabs.includes(routeTab as StaffTab) ? routeTab as StaffTab : initialTab
  const setActiveTab = (tab: StaffTab) => navigate(`/staff/${tab}`)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [roster, setRoster] = useState<StudentRosterRecord[]>(initialFacultyRoster)
  const [selectedStudentId, setSelectedStudentId] = useState<string>(initialStudentId)
  const [selectedSeatAllocationId, setSelectedSeatAllocationId] = useState<string>(initialStudentId)
  const [drawerStudentId, setDrawerStudentId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [rosterPage, setRosterPage] = useState(1)
  const [rosterPageSize, setRosterPageSize] = useState(10)

  const [facultySuccessToast, setFacultySuccessToast] = useState('')
  const staffInitials = staff.name
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const STAFF_NAV_ITEMS = [
    { id: 'instructions' as const, label: 'Student Instructions', icon: 'file' as const },
    { id: 'roster' as const, label: 'Graduate List', icon: 'user' as const },
    { id: 'counter' as const, label: 'In-Person Check & Kit Desk', icon: 'tag' as const },
    { id: 'seating' as const, label: 'Seating & Faculty Allocation', icon: 'grid' as const },
  ]

  const TAB_TITLES: Record<StaffTab, string> = {
    counter: 'In-Person Check & Graduation Kit',
    seating: 'Seating & Faculty Allocation',
    roster: 'COE-Approved Graduate List',
    instructions: 'Student Instructions',
  }

  const updateCertificateIssuance = (studentId: string, issued: boolean) => {
    const student = roster.find((item) => item.id === studentId)
    if (!student) return

    const issuedAt = issued
      ? new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
      : undefined
    const nextStatus: CertificateStatus = issued
      ? {
          issued: true,
          issuedAt,
          issuedBy: staff.name,
          received: false,
          staffAcknowledged: false,
        }
      : { issued: false, received: false }

    setRoster((current) => current.map((item) => (
      item.id === studentId
        ? {
            ...item,
            degreeDistributed: issued,
            degreeDistributedAt: issuedAt,
            certificateReceived: false,
            certificateReceivedAt: undefined,
            certificateAcknowledged: false,
            certificateAcknowledgedAt: undefined,
            photoSessionCompleted: issued ? false : item.photoSessionCompleted,
          }
        : item
    )))
    onCertificateStatusChange?.(student.registerNumber, nextStatus)
  }

  const acknowledgeStudentCertificateConfirmation = (studentId: string) => {
    const student = roster.find((item) => item.id === studentId)
    if (!student?.degreeDistributed || !student.certificateReceived || student.certificateAcknowledged) return

    const acknowledgedAt = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    const existing = certificateStatuses[student.registerNumber] || {
      issued: true,
      issuedAt: student.degreeDistributedAt,
      issuedBy: staff.name,
      received: true,
      receivedAt: student.certificateReceivedAt,
      receivedBy: student.name,
    }
    const nextStatus: CertificateStatus = {
      ...existing,
      staffAcknowledged: true,
      staffAcknowledgedAt: acknowledgedAt,
      staffAcknowledgedBy: staff.name,
    }

    setRoster((current) => current.map((item) => item.id === studentId
      ? { ...item, certificateAcknowledged: true, certificateAcknowledgedAt: acknowledgedAt }
      : item))
    onCertificateStatusChange?.(student.registerNumber, nextStatus)
  }

  const handleDegreeDistributionExport = async () => {
    try {
      await exportDegreeDistributionWorkbook(faculty, roster)
      setFacultySuccessToast(`Excel export downloaded for ${faculty.department} (${roster.length} graduates).`)
    } catch {
      setFacultySuccessToast('Unable to generate the Excel export. Please try again.')
    }
    window.setTimeout(() => setFacultySuccessToast(''), 3500)
  }

  const selectedStudent = roster.find((s) => s.id === selectedStudentId) || roster[0]
  const drawerStudent = roster.find((s) => s.id === drawerStudentId)
  const seatingAllocations: SeatAllocation[] = [
    ...roster.map((student) => ({
      id: student.id,
      name: student.name,
      registerNumber: student.registerNumber,
      block: student.block,
      row: student.row,
      seat: student.seat,
      type: 'student' as const,
      department: student.department,
      role: student.degree ? `${student.degree} Graduate` : 'Graduate attendee',
      email: student.officialEmail || student.personalEmail,
      degreeDistributed: Boolean(student.degreeDistributed),
      photoIndex: student.photoIndex,
    })),
    {
      id: faculty.id,
      name: staff.name,
      registerNumber: staff.employeeId,
      block: faculty.assignedBlock,
      row: faculty.assignedRows[1],
      seat: 7,
      type: 'faculty',
      role: faculty.designation,
      department: faculty.department,
      email: faculty.email,
      assignedStudentCount: roster.length,
      studentCapacity: roster.length,
    },
  ]

  const resetStudentKit = (studentId: string) => {
    const resetStudent = roster.find((student) => student.id === studentId)
    setRoster((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              attendanceRecorded: false,
              faceVerifiedAtCheckin: false,
              checkinTime: undefined,
              tagIssuedAt: undefined,
              gownReceivedAt: undefined,
              refreshmentReceivedAt: undefined,
              gownIssued: false,
              robeIssued: false,
              breakfastTokenIssued: false,
              lunchTokenIssued: false,
              tagIssued: false,
              gownReceived: false,
              capIssued: false,
              refreshmentReady: false,
              kitIssued: false,
              gownReturned: false,
              gownReturnTime: undefined,
              degreeDistributed: false,
              degreeDistributedAt: undefined,
              certificateReceived: false,
              certificateReceivedAt: undefined,
              certificateAcknowledged: false,
              certificateAcknowledgedAt: undefined,
              breakfastTokenRedeemed: false,
              breakfastTime: undefined,
              lunchTokenRedeemed: false,
              lunchTime: undefined,
              photoSessionCompleted: false,
              photoSessionAt: undefined,
              admittedAtGate: false,
              auditoriumFaceVerified: false,
              auditoriumEntryTime: undefined,
              admittedTime: undefined,
            }
          : s
      )
    )
    if (resetStudent) onCertificateStatusChange?.(resetStudent.registerNumber, { issued: false, received: false })
  }

  const restoreSampleKit = (studentId: string) => {
    const sample = INITIAL_ROSTER.find(student => student.id === studentId)
    if (!sample) return
    setRoster(current => current.map(student => student.id === studentId
      ? { ...sample, facultyName: staff.name }
      : student))
    onCertificateStatusChange?.(sample.registerNumber, { issued: false, received: false })
  }

  const filteredRoster = roster.filter((s) => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return true
    return (
      s.name.toLowerCase().includes(q) ||
      s.registerNumber.toLowerCase().includes(q) ||
      s.registrationId.toLowerCase().includes(q) ||
      s.mobileNumber.toLowerCase().includes(q) ||
      s.personalEmail.toLowerCase().includes(q) ||
      s.officialEmail.toLowerCase().includes(q) ||
      s.program.toLowerCase().includes(q) ||
      s.department.toLowerCase().includes(q)
    )
  })

  // Keep every incomplete student at the top; fully issued students move to the bottom.
  const counterQueueRoster = useMemo(() => {
    return [...filteredRoster].sort((a, b) => {
      const aFullyIssued = getKitIssuedCount(a) === 4
      const bFullyIssued = getKitIssuedCount(b) === 4

      if (aFullyIssued !== bFullyIssued) return aFullyIssued ? 1 : -1
      return 0
    })
  }, [filteredRoster])

  const rosterPageCount = Math.max(1, Math.ceil(filteredRoster.length / rosterPageSize))
  const activeRosterPage = Math.min(rosterPage, rosterPageCount)
  const rosterPageStart = (activeRosterPage - 1) * rosterPageSize
  const paginatedRoster = filteredRoster.slice(rosterPageStart, rosterPageStart + rosterPageSize)
  const rosterPageEnd = Math.min(rosterPageStart + rosterPageSize, filteredRoster.length)

  const completedStepsCount =
    (selectedStudent.attendanceRecorded ? 1 : 0) +
    (selectedStudent.gownIssued ? 1 : 0) +
    (selectedStudent.breakfastTokenIssued ? 1 : 0) +
    (selectedStudent.lunchTokenIssued ? 1 : 0)

  return (
    <div className="app-shell staff-app-shell">
      {/* Mobile Scrim */}
      <button
        className={`sidebar-scrim ${sidebarOpen ? 'visible' : ''}`}
        aria-label="Close navigation"
        onClick={() => setSidebarOpen(false)}
      />

      {/* Side Menu in Student Flow Style */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''} ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <img src={campusLogo} alt="Campus Trust" />
          </div>
          <div className="brand-copy">
            <strong>Campus<span className="brand-highlight">Trust</span></strong>
            <small className="brand-subtitle">Faculty & Staff Desk</small>
          </div>
        </div>

        <button
          type="button"
          className="sidebar-collapse-button"
          onClick={() => {
            setProfileOpen(false)
            setSidebarCollapsed((collapsed) => !collapsed)
          }}
          aria-label={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
          title={sidebarCollapsed ? 'Expand navigation' : 'Collapse navigation'}
        >
          <Icon name="chevron" size={16} />
        </button>

        <div className="staff-sidebar-station-card">
          <div className="staff-sidebar-station-pill">
            <Icon name="shield" size={13} />
            <span>{staff.counter}</span>
          </div>
          <small>{staff.name} · {faculty.name.split(' ').slice(0, 2).join(' ')}</small>
        </div>

        <nav className="main-nav" aria-label="Staff navigation" tabIndex={0}>
          {STAFF_NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={activeTab === item.id ? 'active' : ''}
              title={sidebarCollapsed ? item.label : undefined}
              onClick={() => {
                setActiveTab(item.id)
                setSidebarOpen(false)
              }}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}

        </nav>

        <div className="sidebar-footer">
          {profileOpen && (
            <div className="profile-popup" role="dialog" aria-label="Operations profile">
              <div className="profile-popup-heading">
                <span>Operations Desk Profile</span>
                <button
                  type="button"
                  onClick={() => setProfileOpen(false)}
                  aria-label="Close profile"
                >
                  <Icon name="x" size={16} />
                </button>
              </div>
              <div className="profile-popup-user">
                <div className="avatar">{staffInitials}</div>
                <div>
                  <strong>{staff.name}</strong>
                  <span>{staff.employeeId} · Operations Staff</span>
                </div>
              </div>
              <div className="profile-popup-detail">
                <span>Assigned Station</span>
                <strong>{staff.counter}</strong>
              </div>
              <div className="profile-popup-detail">
                <span>Faculty Representative</span>
                <strong>{faculty.name} ({faculty.assignedRows.join(', ')})</strong>
              </div>
              <div className="profile-popup-detail">
                <span>Department</span>
                <strong>{faculty.department}</strong>
              </div>
              <button
                type="button"
                className="profile-signout"
                onClick={() => {
                  setProfileOpen(false)
                  onLogout()
                }}
              >
                <Icon name="logout" size={17} />
                <span>Sign out</span>
              </button>
            </div>
          )}

          <button
            type="button"
            className="student-card profile-trigger"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            aria-haspopup="dialog"
          >
            <div className="avatar">{staffInitials}</div>
            <div>
              <strong>{staff.name}</strong>
              <span>{staff.employeeId}</span>
            </div>
            <Icon name="chevron" size={17} />
          </button>
        </div>
      </aside>

      {/* Main Staff Content */}
      <main className={`main-content staff-main-content ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="topbar">
          <button
            className="mobile-menu"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Icon name="menu" />
          </button>
          <div className="topbar-title">{TAB_TITLES[activeTab]}</div>
          <div className="topbar-actions">
            <div className="status-pill"><span /> Convocation 2026</div>
            <button
              type="button"
              className="staff-topbar-signout-btn"
              onClick={onLogout}
              title="Sign out of operations desk"
            >
              <Icon name="logout" size={15} />
              <span>Sign out</span>
            </button>
          </div>
        </header>

        <div className="staff-page-content">
        {/* TAB 1: KIT & GOWN COUNTER */}
        {activeTab === 'counter' && (
          <div className="staff-counter-grid">
            {/* Student Search & Selection Column */}
            <aside className="panel staff-student-search-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">STUDENT LOOKUP</p>
                  <h3>Counter Queue</h3>
                </div>
                <span className="badge-count">{filteredRoster.length} students</span>
              </div>

              <div className="staff-search-input">
                <Icon name="search" size={17} />
                <input
                  type="text"
                  placeholder="Search by Reg ID, Roll No, Name…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">
                    <Icon name="x" size={14} />
                  </button>
                )}
              </div>

              <div className="staff-student-list">
                {counterQueueRoster.map((student) => {
                  const isSelected = student.id === selectedStudent.id
                  const doneCount = getKitIssuedCount(student)
                  return (
                    <button
                      key={student.id}
                      type="button"
                      className={`staff-student-row ${isSelected ? 'active' : ''}`}
                      onClick={() => setSelectedStudentId(student.id)}
                    >
                      <StudentPortrait
                        student={student}
                        className={`student-row-avatar ${student.degreeDistributed ? 'certificate-handed-over' : 'certificate-pending'}`}
                      />
                      <div className="student-row-details">
                        <strong>{student.name}</strong>
                        <span>{student.registerNumber} · {student.block}-{student.seat}</span>
                      </div>
                      <div className="student-row-status">
                        <span className={`roster-pill ${doneCount === 4 ? 'success' : doneCount > 0 ? 'warning' : 'pending'}`}>
                          {doneCount === 4 ? 'Kit Issued' : `${doneCount}/4 Issued`}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>
            </aside>

            {/* Active Student Regalia Clearance Management */}
            <section className="panel staff-clearance-panel">
              <div className="clearance-header-card">
                <div className="student-face-preview">
                  <StudentPortrait student={selectedStudent} className="student-face-photo" />
                  {selectedStudent.faceVerifiedAtCheckin && (
                    <span className="face-verified-pill">
                      <Icon name="check" size={12} /> Verified
                    </span>
                  )}
                </div>

                <div className="student-clearance-info">
                  <div className="student-title-row">
                    <h2>{selectedStudent.name}</h2>
                    <span className="student-reg-tag">{selectedStudent.registrationId}</span>
                  </div>
                  <p className="student-program">{selectedStudent.degree} · {selectedStudent.department}</p>

                  <div className="student-seat-chips">
                    <span className="seat-chip"><strong>BLOCK</strong> {selectedStudent.block}</span>
                    <span className="seat-chip"><strong>ROW</strong> {selectedStudent.row}</span>
                    <span className="seat-chip"><strong>SEAT</strong> {selectedStudent.seat}</span>
                    <span className="seat-chip"><strong>GATE</strong> {selectedStudent.gate}</span>
                    <span className="seat-chip success"><strong>COE</strong> Approved Presentee</span>
                  </div>
                </div>

                <div className="clearance-header-actions">
                  <button
                    type="button"
                    className="btn-go-seat"
                    onClick={() => {
                      setSelectedSeatAllocationId(selectedStudent.id)
                      setActiveTab('seating')
                      setSidebarOpen(false)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    <Icon name="location" size={15} />
                    <span>Go to Seat</span>
                  </button>
                  <button type="button" className="btn-reset-kit" onClick={() => completedStepsCount
                    ? resetStudentKit(selectedStudent.id)
                    : restoreSampleKit(selectedStudent.id)}>
                    <Icon name={completedStepsCount ? 'x' : 'check'} size={14} />
                    <span>{completedStepsCount ? 'Reset' : 'Restore Kit'}</span>
                  </button>
                </div>
              </div>

              {/* Graduation Day Step 8: In-person check and graduation kit */}
              <div className="staff-kit-checklist">
                <div className="checklist-kicker">
                  <h4>Attendance & Graduation Kit Status ({completedStepsCount}/4 Completed)</h4>
                  <span className={`overall-status-pill ${completedStepsCount === 4 ? 'success' : 'pending'}`}>
                    {completedStepsCount === 4 ? 'Clearance Complete' : 'Pending Items'}
                  </span>
                </div>

                <div className="staff-checklist-grid">
                  {/* Item 1: In-Person Check & Face ID */}
                  <div className={`staff-kit-card ${selectedStudent.attendanceRecorded ? 'issued' : 'pending'}`}>
                    <div className="kit-card-icon">
                      <Icon name={selectedStudent.attendanceRecorded ? 'check' : 'shield'} size={18} />
                    </div>
                    <div className="kit-card-content">
                      <div className="kit-card-top">
                        <strong>In-Person Face ID & Attendance</strong>
                        <span className={`kit-pill ${selectedStudent.attendanceRecorded ? 'success' : 'pending'}`}>
                          {selectedStudent.attendanceRecorded ? `Recorded ${selectedStudent.checkinTime || ''}` : 'Pending Arrival'}
                        </span>
                      </div>
                      <p>Campus entrance facial recognition check · No paper registration needed</p>
                    </div>
                  </div>

                  {/* Item 2: Gown */}
                  <div className={`staff-kit-card ${selectedStudent.gownIssued ? 'issued' : 'pending'}`}>
                    <div className="kit-card-icon">
                      <Icon name={selectedStudent.gownIssued ? 'check' : 'cap'} size={18} />
                    </div>
                    <div className="kit-card-content">
                      <div className="kit-card-top">
                        <strong>Academic Gown</strong>
                        <span className={`kit-pill ${selectedStudent.gownIssued ? 'success' : 'pending'}`}>
                          {selectedStudent.gownIssued ? 'Gown Issued' : 'Pending'}
                        </span>
                      </div>
                      <p>Academic regalia gown (Size 40 / L) for ceremony procession</p>
                    </div>
                  </div>

                  {/* Item 3: Breakfast Token */}
                  <div className={`staff-kit-card ${selectedStudent.breakfastTokenIssued ? 'issued' : 'pending'}`}>
                    <div className="kit-card-icon">
                      <Icon name={selectedStudent.breakfastTokenIssued ? 'check' : 'clock'} size={18} />
                    </div>
                    <div className="kit-card-content">
                      <div className="kit-card-top">
                        <strong>Breakfast Token</strong>
                        <span className={`kit-pill ${selectedStudent.breakfastTokenIssued ? 'success' : 'pending'}`}>
                          {selectedStudent.breakfastTokenIssued ? 'Token Issued' : 'Pending'}
                        </span>
                      </div>
                      <p>Token #BF-10245 · Valid for student & guests at Food Court 02</p>
                    </div>
                  </div>

                  {/* Item 4: Lunch Token */}
                  <div className={`staff-kit-card ${selectedStudent.lunchTokenIssued ? 'issued' : 'pending'}`}>
                    <div className="kit-card-icon">
                      <Icon name={selectedStudent.lunchTokenIssued ? 'check' : 'ticket'} size={18} />
                    </div>
                    <div className="kit-card-content">
                      <div className="kit-card-top">
                        <strong>Lunch Token</strong>
                        <span className={`kit-pill ${selectedStudent.lunchTokenIssued ? 'success' : 'pending'}`}>
                          {selectedStudent.lunchTokenIssued ? 'Token Issued' : 'Pending'}
                        </span>
                      </div>
                      <p>Token #LN-10245 · Valid post-ceremony & photo session at Food Court 02</p>
                    </div>
                  </div>

                </div>

                <div className="certificate-handover-section">
                  <div className="checklist-kicker">
                    <h4>Degree Certificate Handover</h4>
                    <span className={`overall-status-pill ${selectedStudent.certificateAcknowledged ? 'success' : selectedStudent.degreeDistributed ? 'info' : 'pending'}`}>
                      {selectedStudent.certificateAcknowledged
                        ? 'Handover Completed'
                        : selectedStudent.certificateReceived
                          ? 'Student Confirmed · Acknowledge Required'
                        : selectedStudent.degreeDistributed
                          ? 'Awaiting Student Receipt'
                          : 'Pending Staff Issuance'}
                    </span>
                  </div>
                  <div className={`staff-kit-card certificate-handover-card ${selectedStudent.degreeDistributed ? 'issued' : 'pending'}`}>
                    <div className="kit-card-icon">
                      <Icon name={selectedStudent.degreeDistributed ? 'check' : 'award'} size={18} />
                    </div>
                    <div className="kit-card-content">
                      <div className="kit-card-top">
                        <strong>Degree Certificate</strong>
                        <span className={`kit-pill ${selectedStudent.certificateAcknowledged ? 'success' : selectedStudent.degreeDistributed ? 'info' : 'pending'}`}>
                          {selectedStudent.certificateAcknowledged
                            ? `Staff Acknowledged ${selectedStudent.certificateAcknowledgedAt || ''}`
                            : selectedStudent.certificateReceived
                              ? `Student Confirmed ${selectedStudent.certificateReceivedAt || ''}`
                            : selectedStudent.degreeDistributed
                              ? `Certificate Issued ${selectedStudent.degreeDistributedAt || ''}`
                              : 'Awaiting Staff Issuance'}
                        </span>
                      </div>
                      <p>
                        {selectedStudent.certificateAcknowledged
                          ? 'The student confirmation has been acknowledged. Certificate handover is complete.'
                          : selectedStudent.certificateReceived
                            ? 'The student confirmed receipt in the student portal. Please acknowledge the confirmation.'
                          : selectedStudent.degreeDistributed
                            ? 'Certificate issuance recorded. Waiting for the graduate to confirm receipt.'
                            : 'Mark issued only after the certificate is handed directly to the selected graduate.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      className={`btn-toggle-step ${selectedStudent.certificateAcknowledged ? 'done' : ''}`}
                      disabled={completedStepsCount !== 4 || Boolean(selectedStudent.certificateAcknowledged)}
                      onClick={() => selectedStudent.certificateReceived
                        ? acknowledgeStudentCertificateConfirmation(selectedStudent.id)
                        : updateCertificateIssuance(selectedStudent.id, !selectedStudent.degreeDistributed)}
                    >
                      <Icon name={selectedStudent.certificateAcknowledged || selectedStudent.certificateReceived ? 'check' : selectedStudent.degreeDistributed ? 'x' : 'award'} size={14} />
                      {selectedStudent.certificateAcknowledged
                        ? 'Student Confirmation Acknowledged'
                        : selectedStudent.certificateReceived
                          ? 'Acknowledge Student Confirmation'
                        : selectedStudent.degreeDistributed
                          ? 'Mark Issuance Pending'
                          : 'Mark Certificate Issued'}
                    </button>
                  </div>
                </div>
              </div>

            </section>
          </div>
        )}

        {facultySuccessToast && <div className="faculty-toast" role="status">{facultySuccessToast}</div>}

        {/* TAB 3: STUDENT LIST */}
        {activeTab === 'roster' && (
          <div className="staff-roster-view">
            <div className="panel roster-table-panel">
              <div className="roster-table-header">
                <div>
                  <p className="eyebrow">EVENT OPERATIONS</p>
                  <h3>Student List</h3>
                </div>
                <div className="roster-header-actions">
                  <button type="button" className="faculty-export-button" onClick={handleDegreeDistributionExport}>
                    <Icon name="download" size={16} />
                    Export Distribution
                  </button>
                  <div className="roster-search">
                    <Icon name="search" size={16} />
                    <input
                      placeholder="Filter students by name, reg id, department…"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setRosterPage(1)
                      }}
                    />
                  </div>
                </div>
              </div>

              <div className="roster-table-wrapper">
                <table className="roster-table">
                  <thead>
                    <tr>
                      <th>S No.</th>
                      <th>Student Name</th>
                      <th>Register No.</th>
                      <th>Academic Year</th>
                      <th>Mobile No.</th>
                      <th>Personal Email</th>
                      <th>Official Email</th>
                      <th>Degree</th>
                      <th>Program</th>
                      <th>Graduation Type</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRoster.map((student, index) => (
                        <tr key={student.id} className={student.id === selectedStudent.id ? 'highlighted' : ''}>
                          <td className="roster-serial">{rosterPageStart + index + 1}</td>
                          <td>
                            <div className="student-cell">
                              <strong>{student.name}</strong>
                            </div>
                          </td>
                          <td data-label="Register No." style={{ cursor: 'pointer' }} onClick={() => {
                                setSelectedStudentId(student.id)
                                setDrawerStudentId(student.id)
                              }}><code>{student.registerNumber}</code></td>
                          <td data-label="Academic Year">{student.academicYear}</td>
                          <td data-label="Mobile No.">{student.mobileNumber}</td>
                          <td data-label="Personal Email">{student.personalEmail}</td>
                          <td data-label="Official Email">{student.officialEmail}</td>
                          <td data-label="Degree">{student.degree}</td>
                          <td data-label="Program">{student.program}</td>
                          <td data-label="Type"><span className="roster-pill success">{student.graduationType}</span></td>
                          <td>
                            <button
                              type="button"
                              className="roster-more-button"
                              aria-label={`View details for ${student.name}`}
                              title="View student details"
                              onClick={() => {
                                setSelectedStudentId(student.id)
                                setDrawerStudentId(student.id)
                              }}
                            ><span /><span /><span /></button>
                          </td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="roster-pagination" aria-label="Student list pagination">
                <div className="roster-page-summary">
                  <span>
                    Showing {filteredRoster.length === 0 ? 0 : rosterPageStart + 1}–{rosterPageEnd} of {filteredRoster.length} students
                  </span>
                  <label>
                    Rows per page
                    <select
                      value={rosterPageSize}
                      onChange={(event) => {
                        setRosterPageSize(Number(event.target.value))
                        setRosterPage(1)
                      }}
                    >
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                    </select>
                  </label>
                </div>
                <div className="roster-page-controls">
                  <button
                    type="button"
                    aria-label="Previous page"
                    disabled={activeRosterPage === 1}
                    onClick={() => setRosterPage((page) => Math.max(1, page - 1))}
                  >
                    ‹
                  </button>
                  {Array.from({ length: rosterPageCount }, (_, index) => index + 1).map((page) => (
                    <button
                      type="button"
                      key={page}
                      className={page === activeRosterPage ? 'active' : ''}
                      aria-label={`Page ${page}`}
                      aria-current={page === activeRosterPage ? 'page' : undefined}
                      onClick={() => setRosterPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    aria-label="Next page"
                    disabled={activeRosterPage === rosterPageCount}
                    onClick={() => setRosterPage((page) => Math.min(rosterPageCount, page + 1))}
                  >
                    ›
                  </button>
                </div>
              </div>
            </div>

            {drawerStudent && (
              <div className="roster-drawer-layer">
                <button type="button" className="roster-drawer-backdrop" onClick={() => setDrawerStudentId(null)} aria-label="Close student details" />
                <aside className="roster-detail-drawer" role="dialog" aria-modal="true" aria-labelledby="roster-drawer-title">
                  <div className="roster-drawer-header">
                    <span className="roster-drawer-header-icon"><Icon name="cap" size={19} /></span>
                    <div>
                      <h2 id="roster-drawer-title">Student Record Details</h2>
                      <span>Registration: <strong>{drawerStudent.registerNumber}</strong></span>
                    </div>
                    <button type="button" onClick={() => setDrawerStudentId(null)} aria-label="Close student details"><Icon name="x" size={18} /></button>
                  </div>

                  <div className="roster-drawer-summary">
                    <div className="cell-avatar">{drawerStudent.name.split(' ').map((part) => part[0]).join('').slice(0, 2)}</div>
                    <div>
                      <div className="roster-drawer-student-name"><strong>{drawerStudent.name}</strong><em>{drawerStudent.degree.startsWith('M') ? 'PG' : 'UG'}</em><b>{drawerStudent.degreeMode}</b></div>
                      <span>{drawerStudent.degree} — {drawerStudent.program}</span>
                      <small><Icon name="mail" size={13} /> {drawerStudent.officialEmail}</small>
                    </div>
                  </div>

                  <section className="roster-drawer-section">
                    <h3><Icon name="user" size={15} /> Academic & Personal Information</h3>
                    <dl>
                      <div><dt>Registration Number</dt><dd>{drawerStudent.registerNumber}</dd></div>
                      <div><dt>Program / Course</dt><dd>{drawerStudent.degree} — {drawerStudent.program}</dd></div>
                      <div><dt>Aadhaar No.</dt><dd>{drawerStudent.aadhaarNumber}</dd></div>
                      <div><dt>Mobile No.</dt><dd>{drawerStudent.mobileNumber}</dd></div>
                      <div><dt>Official Email</dt><dd>{drawerStudent.officialEmail}</dd></div>
                      <div><dt>Personal Email</dt><dd>{drawerStudent.personalEmail}</dd></div>
                      <div><dt>Degree</dt><dd>{drawerStudent.degree}</dd></div>
                      <div><dt>Program</dt><dd>{drawerStudent.program}</dd></div>
                      <div><dt>Graduation Type</dt><dd>{drawerStudent.graduationType}</dd></div>
                      <div><dt>Degree Mode</dt><dd>{drawerStudent.degreeMode}</dd></div>
                      <div><dt>Faculty Name</dt><dd>{drawerStudent.facultyName}</dd></div>
                    </dl>
                  </section>

                  <section className="roster-drawer-section">
                    <h3><Icon name="calendar" size={15} /> Convocation Information</h3>
                    <dl>
                      <div><dt>Convocation Name</dt><dd>{drawerStudent.convocationName}</dd></div>
                      <div><dt>Academic Year</dt><dd>{drawerStudent.academicYear}</dd></div>
                      <div><dt>Convocation Date</dt><dd>{drawerStudent.convocationDate}</dd></div>
                      <div><dt>Convocation Reg. No.</dt><dd>{drawerStudent.registrationId}</dd></div>
                      <div><dt>Venue Name</dt><dd>{drawerStudent.venueName}</dd></div>
                      <div className="drawer-detail-wide"><dt>Venue Address</dt><dd><Icon name="location" size={13} /> {drawerStudent.venueAddress}</dd></div>
                    </dl>
                  </section>

                  <section className="roster-drawer-section">
                    <h3><Icon name="ticket" size={15} /> Convocation Registration & Seating</h3>
                    <dl>
                      <div><dt>Degree Registered</dt><dd><span className={`drawer-status ${drawerStudent.registered ? 'yes' : 'no'}`}>{drawerStudent.registered ? 'Yes' : 'No'}</span></dd></div>
                      <div><dt>Convocation Registered</dt><dd><span className={`drawer-status ${drawerStudent.registered ? 'yes' : 'no'}`}>{drawerStudent.registered ? 'Yes' : 'No'}</span></dd></div>
                      <div><dt>Allocated Seat No.</dt><dd>{drawerStudent.block}-{drawerStudent.row}-{drawerStudent.seat}</dd></div>
                      {guestEnabled && <div><dt>Guest Count</dt><dd>{drawerStudent.guestCount}</dd></div>}
                      <div><dt>Registered At</dt><dd>{drawerStudent.registeredAt || '—'}</dd></div>
                      <div><dt>Bundle ID</dt><dd>{drawerStudent.bundleId}</dd></div>
                    </dl>
                  </section>

                  <section className="roster-drawer-section">
                    <h3><Icon name="check" size={15} /> Event Fulfilment</h3>
                    <dl>
                      <div><dt>Gown Paid</dt><dd>{drawerStudent.paymentStatus === 'Paid' ? 'Yes' : 'No'}</dd></div>
                      <div><dt>Gown Paid At</dt><dd>{drawerStudent.gownPaidAt || '—'}</dd></div>
                      <div><dt>Tag Issued</dt><dd>{drawerStudent.tagIssued ? 'Yes' : 'No'}</dd></div>
                      <div><dt>Tag Issued At</dt><dd>{drawerStudent.tagIssuedAt || '—'}</dd></div>
                      <div><dt>Gown Received</dt><dd>{drawerStudent.gownReceived ? 'Yes' : 'No'}</dd></div>
                      <div><dt>Gown Received At</dt><dd>{drawerStudent.gownReceivedAt || '—'}</dd></div>
                      <div><dt>Gown Returned</dt><dd>{drawerStudent.gownReturned ? 'Yes' : 'No'}</dd></div>
                      <div><dt>Gown Returned At</dt><dd>{drawerStudent.gownReturnTime || '—'}</dd></div>
                      <div><dt>Refreshment Received</dt><dd>{drawerStudent.refreshmentReady ? 'Yes' : 'No'}</dd></div>
                      <div><dt>Refreshment Received At</dt><dd>{drawerStudent.refreshmentReceivedAt || '—'}</dd></div>
                      <div><dt>Tokens</dt><dd>{drawerStudent.tokens}</dd></div>
                    </dl>
                  </section>
                  <div className="roster-drawer-footer"><button type="button" onClick={() => setDrawerStudentId(null)}>Close</button></div>
                </aside>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: SEATING LAYOUT */}
        {activeTab === 'seating' && (
          <div className="staff-seating-view">
            <div className="staff-seating-intro">
              <div><p className="eyebrow">AUDITORIUM ALLOCATION</p><h2>Student & Staff Seating Locator</h2><p>Select an attendee to highlight their exact block, row and seat.</p></div>
              <span><Icon name="location" size={16} /> Dr. T. P. Ganesan Auditorium</span>
            </div>
            <SeatingLayout allocations={seatingAllocations} selectedId={selectedSeatAllocationId} onSelect={setSelectedSeatAllocationId} showRoster isStaffView />
          </div>
        )}

        {/* TAB 5: INSTRUCTIONS */}
        {activeTab === 'instructions' && (
          <div className="staff-instructions-view">
            <StaffInstructionsPage guestEnabled={guestEnabled} />
          </div>
        )}

        </div>
      </main>
    </div>
  )
}
