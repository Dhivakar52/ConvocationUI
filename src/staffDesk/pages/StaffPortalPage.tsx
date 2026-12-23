import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import JSZip from 'jszip'
import { Select, Tag } from 'antd'
import { Users } from 'lucide-react'
import { Icon } from '../components/ui/Icon'
import type { StudentRosterRecord } from '../config/staff'
import { staffPages } from '../navigation'
import type { FacultyMember } from '../types/faculty'
import studentPortraitGrid from '../assets/indian-student-portraits-grid.jpg'
import { SeatingLayout, type SeatAllocation } from '../components/seating/SeatingLayout'
import { StaffInstructionsPage } from './StaffInstructionsPage'
import type { CertificateStatus, CertificateStatusMap } from '../types/certificate'
import { DataTable, type ColumnDef, type VisibilityState } from '../../common/Datatable'
import { Pagination } from '../../common/Pagination'
import { TableToolbarActions } from '../../common/TableToolbarActions'
import { ActionMenu } from '../../common/ActionMenu'
import { FilterGrid } from '../../common/FilterGrid'
import { COLOR } from '../../utils/colors'
import {
  extractApiErrorMessage,
  fetchConvocationStaffGraduateDetail,
  fetchConvocationStaffGraduateList,
  fetchConvocationStaffKitStatus,
  fetchConvocationStaffSeatMap,
  mapApiRecordToRosterRecord,
  mergeRosterDetails,
  parsePositiveInt,
  submitStaffCertificateIssue,
  type StaffRosterRecord,
} from '../../convocation/api/convocationStaff'

interface StaffPortalPageProps {
  faculty: FacultyMember
  empId?: number
  updatedBy?: number
  token?: string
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
  faculty,
  empId,
  updatedBy = 0,
  token,
  guestEnabled = true,
  certificateStatuses = {},
  onCertificateStatusChange,
}: StaffPortalPageProps) {
  const { view } = useParams()
  const navigate = useNavigate()
  const activeTab = staffPages.find(page => page.id === view)?.id ?? 'instructions'
  const [roster, setRoster] = useState<StaffRosterRecord[]>([])
  const [isLoadingRoster, setIsLoadingRoster] = useState(false)
  const [rosterError, setRosterError] = useState<string | null>(null)
  const [kitRoster, setKitRoster] = useState<StaffRosterRecord[]>([])
  const [isLoadingKit, setIsLoadingKit] = useState(false)
  const [kitError, setKitError] = useState<string | null>(null)
  const [seatAllocations, setSeatAllocations] = useState<SeatAllocation[]>([])
  const [isLoadingSeatMap, setIsLoadingSeatMap] = useState(false)
  const [seatMapError, setSeatMapError] = useState<string | null>(null)
  const [selectedStudentId, setSelectedStudentId] = useState<string>('')
  const [selectedStudentDetail, setSelectedStudentDetail] = useState<StaffRosterRecord | null>(null)
  const [isLoadingDetail, setIsLoadingDetail] = useState(false)
  const [detailError, setDetailError] = useState<string | null>(null)
  const [isSubmittingCertificate, setIsSubmittingCertificate] = useState(false)
  const certificateSubmitLockRef = useRef(false)
  const detailRequestIdRef = useRef(0)
  const [selectedSeatAllocationId, setSelectedSeatAllocationId] = useState<string>('')
  const [drawerStudentId, setDrawerStudentId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [rosterPage, setRosterPage] = useState(1)
  const [rosterPageSize, setRosterPageSize] = useState(10)
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({})
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [draftFilters, setDraftFilters] = useState({
    degree: '',
    program: '',
    graduationType: '',
    academicYear: '',
  })
  const [appliedFilters, setAppliedFilters] = useState({
    degree: '',
    program: '',
    graduationType: '',
    academicYear: '',
  })

  const [facultySuccessToast, setFacultySuccessToast] = useState('')
  const showToast = useCallback((message: string) => {
    setFacultySuccessToast(message)
    window.setTimeout(() => setFacultySuccessToast(''), 4000)
  }, [])

  // Fetch Graduate List (GET /api/convocationstaffgraduatelist)
  const loadGraduateRoster = useCallback(async () => {
    setIsLoadingRoster(true)
    setRosterError(null)
    try {
      const result = await fetchConvocationStaffGraduateList(
        {
          searchText: '',
          pageNo: 0,
          recordCount: 0,
          ...(empId ? { empID: empId } : {}),
        },
        token,
      )
      const mapped = result.items.map((item, idx) =>
        mapApiRecordToRosterRecord(item, faculty.name, idx),
      )
      setRoster(mapped)
      setSelectedStudentId((current) => current || mapped[0]?.id || '')
    } catch (err) {
      setRoster([])
      setRosterError(extractApiErrorMessage(err, 'Unable to load graduate list.'))
    } finally {
      setIsLoadingRoster(false)
    }
  }, [empId, faculty.name, token])

  // Fetch Kit Status (GET /api/convocationstaffkitstatus)
  const loadKitStatus = useCallback(async () => {
    setIsLoadingKit(true)
    setKitError(null)
    try {
      const result = await fetchConvocationStaffKitStatus(
        {
          searchText: '',
          pageNo: 0,
          recordCount: 0,
          ...(empId ? { empID: empId } : {}),
        },
        token,
      )
      const mapped = result.items.map((item, idx) =>
        mapApiRecordToRosterRecord(item, faculty.name, idx),
      )
      setKitRoster(mapped)
      setSelectedStudentId((current) =>
        current && mapped.some((s) => s.id === current) ? current : (mapped[0]?.id || ''),
      )
    } catch (err) {
      setKitRoster([])
      setKitError(extractApiErrorMessage(err, 'Unable to load kit status list.'))
    } finally {
      setIsLoadingKit(false)
    }
  }, [empId, faculty.name, token])

  // Fetch Seat Map (GET /api/convocationstaffseatmap)
  const loadSeatMap = useCallback(async () => {
    setIsLoadingSeatMap(true)
    setSeatMapError(null)
    try {
      const result = await fetchConvocationStaffSeatMap(
        { ...(empId ? { empID: empId } : {}) },
        token,
      )
      setSeatAllocations(result.items)
      setSelectedSeatAllocationId((current) =>
        current && result.items.some((s) => s.id === current) ? current : (result.items[0]?.id || ''),
      )
    } catch (err) {
      setSeatAllocations([])
      setSeatMapError(extractApiErrorMessage(err, 'Unable to load staff seat map.'))
    } finally {
      setIsLoadingSeatMap(false)
    }
  }, [empId, token])

  // Fetch Graduate Detail (GET /api/convocationstaffgraduate/{studentid})
  const loadStudentDetail = useCallback(
    async (baseStudent: StaffRosterRecord) => {
      const numericId = parsePositiveInt(baseStudent.studentId ?? baseStudent.id)
      setDetailError(null)
      setSelectedStudentDetail(baseStudent)
      if (!numericId) {
        setIsLoadingDetail(false)
        return
      }
      const reqId = ++detailRequestIdRef.current
      setIsLoadingDetail(true)
      try {
        const record = await fetchConvocationStaffGraduateDetail(numericId, token)
        if (detailRequestIdRef.current !== reqId) return
        if (record) {
          const detail = mapApiRecordToRosterRecord(record, faculty.name)
          setSelectedStudentDetail((current) =>
            current && current.id === baseStudent.id
              ? mergeRosterDetails(current, detail)
              : mergeRosterDetails(baseStudent, detail),
          )
        }
      } catch (err) {
        if (detailRequestIdRef.current !== reqId) return
        setDetailError(extractApiErrorMessage(err, 'Unable to fetch student details.'))
      } finally {
        if (detailRequestIdRef.current === reqId) {
          setIsLoadingDetail(false)
        }
      }
    },
    [faculty.name, token],
  )

  useEffect(() => {
    if (activeTab === 'roster') {
      void loadGraduateRoster()
    } else if (activeTab === 'counter') {
      void loadKitStatus()
    } else if (activeTab === 'seating') {
      void loadSeatMap()
    }
  }, [activeTab, loadGraduateRoster, loadKitStatus, loadSeatMap])

  const activeDataSource = activeTab === 'counter' ? kitRoster : roster
  const activeSelectedBase = useMemo(
    () => activeDataSource.find((s) => s.id === selectedStudentId) || activeDataSource[0] || null,
    [activeDataSource, selectedStudentId],
  )

  useEffect(() => {
    if (activeTab === 'counter' && activeSelectedBase) {
      void loadStudentDetail(activeSelectedBase)
    }
  }, [activeTab, activeSelectedBase?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // POST /api/savestaffcertificateissue
  const handleCertificateSubmission = async (
    student: StaffRosterRecord,
    issued: boolean,
    isCoeHandover: boolean,
    certificateIssueStatus: number,
    eventType: number,
  ) => {
    if (certificateSubmitLockRef.current) return
    const numericId = parsePositiveInt(student.studentId ?? student.id)
    if (!numericId) {
      showToast('Missing valid numeric student ID for certificate submission.')
      return
    }

    certificateSubmitLockRef.current = true
    setIsSubmittingCertificate(true)
    try {
      await submitStaffCertificateIssue(
        {
          student_id: numericId,
          is_certificate_issued: issued,
          is_coe_handover: isCoeHandover,
          updated_by: updatedBy || empId || 0,
        },
        {
          certificateissuestatus: certificateIssueStatus,
          eventType,
        },
        token,
      )

      const timestamp = new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
      const existing = certificateStatuses[student.registerNumber]
      const nextStatus: CertificateStatus = isCoeHandover
        ? {
          ...(existing || { issued: true, received: true }),
          staffAcknowledged: true,
          staffAcknowledgedAt: timestamp,
          staffAcknowledgedBy: faculty.name,
        }
        : issued
          ? {
            issued: true,
            issuedAt: timestamp,
            issuedBy: faculty.name,
            received: false,
            staffAcknowledged: false,
          }
          : { issued: false, received: false }

      onCertificateStatusChange?.(student.registerNumber, nextStatus)
      showToast(
        isCoeHandover
          ? 'Certificate handover acknowledgement saved successfully.'
          : issued
            ? 'Certificate marked as issued successfully.'
            : 'Certificate issuance status updated to pending.',
      )
      await loadKitStatus()
      await loadStudentDetail(student)
    } catch (err) {
      showToast(
        extractApiErrorMessage(err, 'Failed to update certificate issuance status.'),
      )
    } finally {
      certificateSubmitLockRef.current = false
      setIsSubmittingCertificate(false)
    }
  }

  const handleDegreeDistributionExport = async () => {
    try {
      await exportDegreeDistributionWorkbook(faculty, roster)
      showToast(`Excel export downloaded for ${faculty.department} (${roster.length} graduates).`)
    } catch {
      showToast('Unable to generate the Excel export. Please try again.')
    }
  }

  const selectedStudent: StaffRosterRecord | null =
    selectedStudentDetail && activeSelectedBase && selectedStudentDetail.id === activeSelectedBase.id
      ? selectedStudentDetail
      : activeSelectedBase

  const drawerStudent: StaffRosterRecord | null = useMemo(() => {
    if (!drawerStudentId) return null
    if (selectedStudentDetail && selectedStudentDetail.id === drawerStudentId) {
      return selectedStudentDetail
    }
    return roster.find((s) => s.id === drawerStudentId) || null
  }, [drawerStudentId, roster, selectedStudentDetail])

  const seatingAllocations: SeatAllocation[] = seatAllocations

  const filteredRoster = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    return activeDataSource.filter((s) => {
      if (q) {
        const matchesSearch =
          s.name.toLowerCase().includes(q) ||
          s.registerNumber.toLowerCase().includes(q) ||
          s.registrationId.toLowerCase().includes(q) ||
          s.mobileNumber.toLowerCase().includes(q) ||
          s.personalEmail.toLowerCase().includes(q) ||
          s.officialEmail.toLowerCase().includes(q) ||
          s.degree.toLowerCase().includes(q) ||
          s.program.toLowerCase().includes(q) ||
          s.graduationType.toLowerCase().includes(q) ||
          s.academicYear.toLowerCase().includes(q) ||
          s.department.toLowerCase().includes(q)
        if (!matchesSearch) return false
      }
      if (appliedFilters.degree && s.degree !== appliedFilters.degree) return false
      if (appliedFilters.program && s.program !== appliedFilters.program) return false
      if (appliedFilters.graduationType && s.graduationType !== appliedFilters.graduationType) return false
      if (appliedFilters.academicYear && s.academicYear !== appliedFilters.academicYear) return false
      return true
    })
  }, [activeDataSource, searchQuery, appliedFilters])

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

  const handleOpenStudentDrawer = useCallback((student: StaffRosterRecord) => {
    setSelectedStudentId(student.id)
    setDrawerStudentId(student.id)
    void loadStudentDetail(student)
  }, [loadStudentDetail])

  const activeFilterCount = useMemo(
    () => Object.values(appliedFilters).filter((v) => v.trim() !== '').length,
    [appliedFilters],
  )

  const filterOptions = useMemo(() => ({
    degrees: Array.from(new Set(roster.map((s) => s.degree).filter(Boolean))),
    programs: Array.from(new Set(roster.map((s) => s.program).filter(Boolean))),
    graduationTypes: Array.from(new Set(roster.map((s) => s.graduationType).filter(Boolean))),
    academicYears: Array.from(new Set(roster.map((s) => s.academicYear).filter(Boolean))),
  }), [roster])

  const handleApplyFilters = () => {
    setAppliedFilters({ ...draftFilters })
    setRosterPage(1)
    setIsFilterOpen(false)
  }

  const handleClearFilters = () => {
    const empty = { degree: '', program: '', graduationType: '', academicYear: '' }
    setDraftFilters(empty)
    setAppliedFilters(empty)
    setRosterPage(1)
  }

  const handleClearSingleFilter = (key: keyof typeof appliedFilters) => {
    setAppliedFilters((prev) => ({ ...prev, [key]: '' }))
    setDraftFilters((prev) => ({ ...prev, [key]: '' }))
    setRosterPage(1)
  }

  const rosterColumns = useMemo<ColumnDef<StudentRosterRecord>[]>(() => [
    {
      id: 'sno',
      header: 'S.No.',
      enableSorting: false,
      enableHiding: false,
      width: 68,
      render: (_val, _student, index) => (
        <span className="roster-serial">{index + 1}</span>
      ),
    },
    {
      id: 'name',
      accessorKey: 'name',
      header: 'Student Name',
      enableHiding: false,
      render: (_val, student) => (
        <div className="student-cell">
          <strong>{student.name}</strong>
        </div>
      ),
    },
    {
      id: 'registerNumber',
      accessorKey: 'registerNumber',
      header: 'Register No.',
      render: (_val, student) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            handleOpenStudentDrawer(student)
          }}
          className="cursor-pointer font-semibold text-[#00458f] hover:underline bg-transparent border-0 p-0 text-[12.5px]"
        >
          {student.registerNumber}
        </button>
      ),
    },
    {
      id: 'academicYear',
      accessorKey: 'academicYear',
      header: 'Academic Year',
    },
    {
      id: 'mobileNumber',
      accessorKey: 'mobileNumber',
      header: 'Mobile No.',
    },
    {
      id: 'personalEmail',
      accessorKey: 'personalEmail',
      header: 'Personal Email',
    },
    {
      id: 'officialEmail',
      accessorKey: 'officialEmail',
      header: 'Official Email',
    },
    {
      id: 'degree',
      accessorKey: 'degree',
      header: 'Degree',
    },
    {
      id: 'program',
      accessorKey: 'program',
      header: 'Program',
    },
    {
      id: 'graduationType',
      accessorKey: 'graduationType',
      header: 'Graduation Type',
      render: (_val, student) => (
        <span className="roster-pill success">{student.graduationType}</span>
      ),
    },
    {
      id: 'action',
      header: 'Action',
      enableSorting: false,
      enableHiding: false,
      meta: { type: 'actions', sticky: 'right' },
      width: 76,
      render: (_val, student) => (
        <ActionMenu<StudentRosterRecord>
          item={student}
          onView={handleOpenStudentDrawer}
        />
      ),
    },
  ], [handleOpenStudentDrawer])

  const completedStepsCount = selectedStudent
    ? (selectedStudent.attendanceRecorded ? 1 : 0) +
    (selectedStudent.gownIssued ? 1 : 0) +
    (selectedStudent.breakfastTokenIssued ? 1 : 0) +
    (selectedStudent.lunchTokenIssued ? 1 : 0)
    : 0

  return (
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
              {isLoadingKit && (
                <div className="p-4 text-center text-xs text-slate-500">
                  Loading kit status queue…
                </div>
              )}
              {!isLoadingKit && kitError && (
                <div className="m-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <p className="m-0 font-medium">{kitError}</p>
                  <button
                    type="button"
                    onClick={() => void loadKitStatus()}
                    className="mt-2 rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                  >
                    Retry
                  </button>
                </div>
              )}
              {!isLoadingKit && !kitError && counterQueueRoster.length === 0 && (
                <div className="p-4 text-center text-xs text-slate-500">
                  No students found in kit status queue.
                </div>
              )}
              {!isLoadingKit && !kitError && counterQueueRoster.map((student) => {
                const isSelected = selectedStudent?.id === student.id
                const doneCount = getKitIssuedCount(student)
                return (
                  <button
                    key={student.id}
                    type="button"
                    className={`staff-student-row ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      setSelectedStudentId(student.id)
                      void loadStudentDetail(student)
                    }}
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
            {!selectedStudent ? (
              <div className="p-10 text-center text-sm text-slate-500">
                {isLoadingKit
                  ? 'Loading student kit status…'
                  : kitError
                    ? kitError
                    : 'Select a student from the counter queue to inspect kit and certificate status.'}
              </div>
            ) : (
              <>
                {isLoadingDetail && (
                  <div className="mb-3 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 py-2 text-xs font-medium text-[#1d4ed8]">
                    Loading complete student details…
                  </div>
                )}
                {detailError && (
                  <div className="mb-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {detailError}
                  </div>
                )}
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
                        navigate('/staff/seating')
                      }}
                    >
                      <Icon name="location" size={15} />
                      <span>Go to Seat</span>
                    </button>
                    <button
                      type="button"
                      className="btn-reset-kit"
                      disabled={isLoadingKit || isLoadingDetail}
                      onClick={() => {
                        void loadKitStatus()
                        void loadStudentDetail(selectedStudent)
                      }}
                    >
                      <Icon name="check" size={14} />
                      <span>Refresh</span>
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
                        disabled={
                          isSubmittingCertificate ||
                          completedStepsCount !== 4 ||
                          Boolean(selectedStudent.certificateAcknowledged)
                        }
                        onClick={() => {
                          if (selectedStudent.certificateReceived) {
                            void handleCertificateSubmission(selectedStudent, true, true, 2, 2)
                          } else {
                            const nextIssued = !selectedStudent.degreeDistributed
                            void handleCertificateSubmission(
                              selectedStudent,
                              nextIssued,
                              false,
                              nextIssued ? 1 : 0,
                              1,
                            )
                          }
                        }}
                      >
                        <Icon name={selectedStudent.certificateAcknowledged || selectedStudent.certificateReceived ? 'check' : selectedStudent.degreeDistributed ? 'x' : 'award'} size={14} />
                        {isSubmittingCertificate
                          ? 'Submitting…'
                          : selectedStudent.certificateAcknowledged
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
              </>
            )}

          </section>
        </div>
      )}

      {facultySuccessToast && <div className="faculty-toast" role="status">{facultySuccessToast}</div>}

      {/* TAB 3: STUDENT LIST */}
      {activeTab === 'roster' && (
        <div className="staff-roster-view">
          <section className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-slate-100 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-[#bfdbfe]"
                  style={{ backgroundColor: '#eff6ff', color: COLOR.darkBlue }}
                >
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p
                    className="m-0 text-[10.5px] font-semibold uppercase tracking-[0.08em] leading-tight truncate"
                    style={{ color: COLOR.darkBlue }}
                  >
                    EVENT OPERATIONS
                  </p>
                  <h3 className="m-0 text-base sm:text-lg font-bold text-slate-900 leading-tight truncate">
                    Student List
                  </h3>
                </div>
              </div>

              <TableToolbarActions
                columns={rosterColumns}
                columnVisibility={columnVisibility}
                onColumnVisibilityChange={setColumnVisibility}
                searchValue={searchQuery}
                onSearchChange={(val) => {
                  setSearchQuery(val)
                  setRosterPage(1)
                }}
                searchPlaceholder="Filter students by name, reg id..."
                isFilterOpen={isFilterOpen}
                onOpenFilter={() => {
                  setDraftFilters({ ...appliedFilters })
                  setIsFilterOpen(true)
                }}
                onCloseFilter={() => setIsFilterOpen(false)}
                hasActiveFilters={activeFilterCount > 0}
                activeFilterCount={activeFilterCount}
                onClearFilters={handleClearFilters}
                onApplyFilters={handleApplyFilters}
                filterPanelTitle="Filter Students"
                filterPanelWidth={560}
                filterPanelContent={
                  <FilterGrid>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">Degree</label>
                      <Select
                        allowClear
                        placeholder="Select Degree..."
                        value={draftFilters.degree || undefined}
                        onChange={(val) => setDraftFilters((prev) => ({ ...prev, degree: val ?? '' }))}
                        options={filterOptions.degrees.map((d) => ({ label: d, value: d }))}
                        className="w-full"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">Program</label>
                      <Select
                        allowClear
                        placeholder="Select Program..."
                        value={draftFilters.program || undefined}
                        onChange={(val) => setDraftFilters((prev) => ({ ...prev, program: val ?? '' }))}
                        options={filterOptions.programs.map((p) => ({ label: p, value: p }))}
                        className="w-full"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">Graduation Type</label>
                      <Select
                        allowClear
                        placeholder="Select Graduation Type..."
                        value={draftFilters.graduationType || undefined}
                        onChange={(val) => setDraftFilters((prev) => ({ ...prev, graduationType: val ?? '' }))}
                        options={filterOptions.graduationTypes.map((t) => ({ label: t, value: t }))}
                        className="w-full"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">Academic Year</label>
                      <Select
                        allowClear
                        placeholder="Select Academic Year..."
                        value={draftFilters.academicYear || undefined}
                        onChange={(val) => setDraftFilters((prev) => ({ ...prev, academicYear: val ?? '' }))}
                        options={filterOptions.academicYears.map((y) => ({ label: y, value: y }))}
                        className="w-full"
                      />
                    </div>
                  </FilterGrid>
                }
                onExport={handleDegreeDistributionExport}
                exportTitle="Export Distribution"
                showPrintAction={false}
              />
            </div>

            {activeFilterCount > 0 && (
              <div className="px-4 py-2.5 bg-slate-50/70 border-b border-slate-100 flex flex-wrap items-center gap-1.5">
                <span className="text-xs text-slate-500 mr-1 font-medium">Applied:</span>
                {(
                  [
                    ['degree', 'Degree'],
                    ['program', 'Program'],
                    ['graduationType', 'Graduation Type'],
                    ['academicYear', 'Academic Year'],
                  ] as const
                ).map(([key, label]) => {
                  const value = appliedFilters[key]
                  if (!value) return null
                  return (
                    <Tag
                      key={key}
                      closable
                      onClose={(e) => {
                        e.preventDefault()
                        handleClearSingleFilter(key)
                      }}
                      className="!m-0 rounded-full border-[#bfdbfe] bg-[#eff6ff] text-[#00458f] text-xs font-medium"
                    >
                      <span>{label}: </span>
                      <strong className="font-semibold">{value}</strong>
                    </Tag>
                  )
                })}
              </div>
            )}

            {rosterError && (
              <div className="mx-4 mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                <span className="font-medium">{rosterError}</span>
                <button
                  type="button"
                  onClick={() => void loadGraduateRoster()}
                  className="rounded border border-red-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                >
                  Retry
                </button>
              </div>
            )}

            <DataTable<StudentRosterRecord>
              columns={rosterColumns}
              data={paginatedRoster}
              rowKey="id"
              isLoading={isLoadingRoster}
              columnVisibility={columnVisibility}
              rowIndexOffset={rosterPageStart}
              rowClassName={(student) =>
                student.id === selectedStudent?.id ? 'highlighted' : ''
              }
              emptyMessage={rosterError ? 'Unable to load graduate list.' : 'No students found.'}
            />

            {filteredRoster.length > 0 && (
              <div className="px-4 py-3.5 border-t border-slate-100 bg-white">
                <Pagination
                  currentPage={activeRosterPage}
                  pageSize={rosterPageSize}
                  totalRecords={filteredRoster.length}
                  onPageChange={setRosterPage}
                  onPageSizeChange={(nextSize) => {
                    setRosterPageSize(nextSize)
                    setRosterPage(1)
                  }}
                  pageSizeOptions={[10, 20, 50]}
                  itemLabel="students"
                />
              </div>
            )}
          </section>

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

                {isLoadingDetail && (
                  <div className="mx-4 mt-3 rounded-lg border border-[#bfdbfe] bg-[#eff6ff] px-3 py-2 text-xs font-medium text-[#1d4ed8]">
                    Fetching latest graduate details…
                  </div>
                )}
                {detailError && (
                  <div className="mx-4 mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                    {detailError}
                  </div>
                )}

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
          {isLoadingSeatMap && (
            <div className="panel p-8 text-center text-sm text-slate-500">
              Loading seating map from server…
            </div>
          )}
          {!isLoadingSeatMap && seatMapError && (
            <div className="panel flex flex-wrap items-center justify-between gap-3 border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span className="font-medium">{seatMapError}</span>
              <button
                type="button"
                onClick={() => void loadSeatMap()}
                className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                Retry
              </button>
            </div>
          )}
          {!isLoadingSeatMap && !seatMapError && seatingAllocations.length === 0 && (
            <div className="panel p-8 text-center text-sm text-slate-500">
              No seat allocations found for this staff account.
            </div>
          )}
          {!isLoadingSeatMap && !seatMapError && seatingAllocations.length > 0 && (
            <SeatingLayout allocations={seatingAllocations} selectedId={selectedSeatAllocationId} onSelect={setSelectedSeatAllocationId} showRoster isStaffView />
          )}
        </div>
      )}

      {/* TAB 5: INSTRUCTIONS */}
      {activeTab === 'instructions' && (
        <div className="staff-instructions-view">
          <StaffInstructionsPage guestEnabled={guestEnabled} />
        </div>
      )}

    </div>
  )
}
