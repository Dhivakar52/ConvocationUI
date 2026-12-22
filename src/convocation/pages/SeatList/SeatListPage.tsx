import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import {
  Armchair,
  Building2,
  Filter,
  MapPin,
  Maximize2,
  Minus,
  Minimize2,
  Plus,
  RotateCcw,
  Search,
  UserRound,
  Users,
  X,
  ZoomIn,
} from 'lucide-react'
import { ConvocationDetailDrawer } from '../../components/common'
import type { Student } from '../../types'
import { exportToCSV } from '../../utils'
import {
  AUDITORIUM_ROWS,
  BALCONY_SEAT_COUNT,
  GROUND_SEAT_COUNT,
  TOTAL_SEAT_COUNT,
  getBlockForSeat,
  parseAuditoriumSeat,
  type AuditoriumBlock,
  type AuditoriumRow,
  type AuditoriumTier,
} from './auditoriumData'
import { CONVO_COORDINATOR_SEATS, CONVO_FACULTY_SEATS, CONVO_STUDENT_SEATS } from './seatingRosterData'

interface SeatListPageProps {
  query: string
  levelFilter: string
  courseFilter: string
  durationFilter: string
  statusFilter: string
}

type AttendeeType = 'student' | 'faculty' | 'staff'
type TierFilter = AuditoriumTier | 'all'

interface SeatAllocation {
  id: string
  type: AttendeeType
  name: string
  registerNumber: string
  row: string
  seat: number
  role: string
  department: string
  program?: string
  email?: string
  mobile?: string
  level?: 'UG' | 'PG'
  duration?: '2 Years' | '3 Years'
  graduationType?: 'Distance Education' | 'Online Education'
  attendanceMode?: 'In-Person' | 'Online'
  academicYear?: string
  assignedFaculty?: string
  gate?: string
  registered?: boolean
  gownPaid?: boolean
  assignedRows?: string[]
  assignedStudentCount?: number
  studentCapacity?: number
  student?: Student
}

interface SelectedSeat {
  row: AuditoriumRow
  seat: number
  block: AuditoriumBlock
  allocation?: SeatAllocation
  occupied: boolean
}

function FullscreenPortal({ active, children }: { active: boolean; children: ReactNode }) {
  return active ? createPortal(children, document.body) : children
}

const FACULTY_ALLOCATIONS: SeatAllocation[] = CONVO_FACULTY_SEATS.filter((faculty) => !faculty.id.startsWith('staff-')).map((faculty) => ({
  id: faculty.id,
  type: 'faculty',
  name: faculty.name,
  registerNumber: faculty.employeeId,
  row: faculty.row,
  seat: faculty.seat,
  role: faculty.role,
  department: faculty.department,
  program: faculty.program,
  email: faculty.email,
  mobile: faculty.mobile,
  assignedRows: faculty.assignedRows,
  assignedStudentCount: 13,
  studentCapacity: 13,
  registered: true,
  gownPaid: true,
}))

const STAFF_ALLOCATIONS: SeatAllocation[] = CONVO_COORDINATOR_SEATS.map((staff) => ({
  id: staff.id,
  type: 'staff',
  name: staff.name,
  registerNumber: staff.employeeId,
  row: staff.row,
  seat: staff.seat,
  role: staff.role,
  department: staff.department,
  program: staff.program,
  email: staff.email,
  mobile: staff.mobile,
  assignedRows: staff.assignedRows,
  assignedStudentCount: 10,
  studentCapacity: 10,
  registered: true,
  gownPaid: true,
}))

const CONVO_STUDENT_ALLOCATIONS: SeatAllocation[] = CONVO_STUDENT_SEATS.map((student) => ({
  id: student.id,
  type: 'student',
  name: student.name,
  registerNumber: student.registerNumber,
  row: student.row,
  seat: student.seat,
  role: 'Graduate Attendee',
  department: student.degree,
  program: student.program,
  email: student.officialEmail,
  mobile: student.mobile,
  level: student.level,
  duration: student.duration,
  graduationType: student.graduationType,
  attendanceMode: student.attendanceMode,
  academicYear: student.academicYear,
  assignedFaculty: student.assignedFaculty,
  gate: student.gate,
  registered: Number(student.id.split('-').pop()) % 6 !== 0,
  gownPaid: Number(student.id.split('-').pop()) % 4 !== 0,
  student: {
    id: student.id,
    name: student.name,
    department: student.department,
    email: student.officialEmail,
    payment: 'Paid',
    registration: 'Complete',
    verification: 'Verified',
    seat: `${student.row}-${student.seat}`,
    tag: 'Issued',
    avatar: student.name.split(' ').map((part) => part[0]).join('').slice(0, 2),
    degree: student.degree,
    level: student.level,
    duration: student.duration,
    program: student.program,
    registrationNumber: student.registerNumber,
    officialEmail: student.officialEmail,
    mobileNumber: student.mobile,
    academicYear: student.academicYear,
    graduationType: student.graduationType,
    degreeMode: student.attendanceMode,
    convocationName: 'Annual Convocation 2026',
    convocationDate: '29 November 2026',
    venueName: 'Dr. T. P. Ganesan Auditorium',
    venueAddress: 'SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203',
    seatNumber: `${student.row}-${student.seat}`,
    facultyAssigned: student.assignedFaculty,
    source: 'mock',
    degreeRegistered: Number(student.id.split('-').pop()) % 6 !== 0 ? 'Yes' : 'No',
    convocationGownPaid: Number(student.id.split('-').pop()) % 4 !== 0 ? 'Yes' : 'No',
  },
}))

const STUDENT_ALLOCATIONS = CONVO_STUDENT_ALLOCATIONS
const ALLOCATIONS = [...FACULTY_ALLOCATIONS, ...STAFF_ALLOCATIONS, ...STUDENT_ALLOCATIONS]
const ALLOCATION_BY_SEAT = new Map(ALLOCATIONS.map((item) => [`${item.row}-${item.seat}`, item]))

function seatHash(row: string, seat: number) {
  return [...`${row}-${seat}`].reduce((value, character) => value * 31 + character.charCodeAt(0), 7)
}

function isOccupied(row: string, seat: number) {
  return Math.abs(seatHash(row, seat)) % 100 < 72
}

function attendeeMatches(allocation: SeatAllocation, search: string) {
  if (!search) return true
  const value = search.toLowerCase()
  return [allocation.name, allocation.registerNumber, allocation.department, allocation.program, allocation.graduationType, allocation.assignedFaculty, `${allocation.row}-${allocation.seat}`]
    .some((field) => field?.toLowerCase().includes(value))
}

function normalizeFilterValue(value: string | undefined) {
  return (value || '').toLowerCase().replace(/[^a-z0-9]/g, '')
}

export function SeatListPage({ query, levelFilter, courseFilter, durationFilter, statusFilter }: SeatListPageProps) {
  const [tierFilter, setTierFilter] = useState<TierFilter>('ground')
  const [personFilter, setPersonFilter] = useState('All')
  const [localSearch, setLocalSearch] = useState('')
  const [selectedSeat, setSelectedSeat] = useState<SelectedSeat | null>(null)
  const [drawerStudent, setDrawerStudent] = useState<Student | null>(null)
  const [gate, setGate] = useState<'1' | '2'>('1')
  const [zoom, setZoom] = useState(100)
  const [isFullscreen, setIsFullscreen] = useState(false)

  const search = (localSearch || query).trim()
  const hasValue = (value: string) => Boolean(value && value !== 'All')
  const filterActive =
    Boolean(search) ||
    personFilter !== 'All' ||
    hasValue(levelFilter) ||
    hasValue(courseFilter) ||
    hasValue(durationFilter) ||
    hasValue(statusFilter)

  const visibleRows = useMemo(
    () => AUDITORIUM_ROWS.filter((row) => tierFilter === 'all' || row.tier === tierFilter),
    [tierFilter],
  )

  const filteredAllocations = useMemo(() => ALLOCATIONS.filter((allocation) => {
    const row = AUDITORIUM_ROWS.find((item) => item.row === allocation.row)
    const department = normalizeFilterValue(allocation.department)
    const program = normalizeFilterValue(allocation.program)
    const degreeValue = normalizeFilterValue(levelFilter)
    const programValue = normalizeFilterValue(courseFilter)
    const localValue = normalizeFilterValue(personFilter)
    const tierMatch = tierFilter === 'all' || row?.tier === tierFilter
    const personMatch =
      personFilter === 'All' ||
      (personFilter === 'Students' && allocation.type === 'student') ||
      (personFilter === 'Faculty & Staff' && allocation.type !== 'student') ||
      department === localValue
    const degreeMatch =
      !hasValue(levelFilter) ||
      allocation.level === levelFilter ||
      department === degreeValue ||
      program.includes(degreeValue)
    const programMatch =
      !hasValue(courseFilter) ||
      department === programValue ||
      program === programValue ||
      program.includes(programValue)
    const durationMatch = !hasValue(durationFilter) || allocation.duration === durationFilter
    let statusMatch = true
    if (statusFilter === 'In-Person' || statusFilter === 'Online') {
      statusMatch = allocation.attendanceMode === statusFilter
    } else if (statusFilter === 'DegreeRegistered') {
      statusMatch = allocation.type === 'student' && allocation.registered !== false
    } else if (statusFilter === 'DegreePending') {
      statusMatch = allocation.type === 'student' && allocation.registered === false
    } else if (statusFilter === 'GownPaid') {
      statusMatch = allocation.type === 'student' && allocation.gownPaid === true
    } else if (statusFilter === 'GownPending') {
      statusMatch = allocation.type === 'student' && allocation.gownPaid === false
    }
    return tierMatch && personMatch && degreeMatch && programMatch && durationMatch && statusMatch && attendeeMatches(allocation, search)
  }), [courseFilter, durationFilter, levelFilter, personFilter, search, statusFilter, tierFilter])

  const matchingSeatIds = useMemo(
    () => new Set(filteredAllocations.map((allocation) => `${allocation.row}-${allocation.seat}`)),
    [filteredAllocations],
  )

  const occupiedCount = useMemo(() => AUDITORIUM_ROWS.reduce((total, row) => {
    let rowTotal = 0
    for (let seat = 1; seat <= row.seatCount; seat += 1) {
      if (ALLOCATION_BY_SEAT.has(`${row.row}-${seat}`) || isOccupied(row.row, seat)) rowTotal += 1
    }
    return total + rowTotal
  }, 0), [])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsFullscreen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = isFullscreen ? 'hidden' : ''
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isFullscreen])

  useEffect(() => {
    if (!search) return
    const allocation = ALLOCATIONS.find((item) => attendeeMatches(item, search))
    const parsed = parseAuditoriumSeat(search)
    const target = allocation ? { row: allocation.row, seat: allocation.seat } : parsed
    if (!target) return
    const row = AUDITORIUM_ROWS.find((item) => item.row === target.row)
    if (!row || target.seat > row.seatCount) return
    setTierFilter(row.tier)
    setSelectedSeat({
      row,
      seat: target.seat,
      block: getBlockForSeat(row, target.seat),
      allocation: ALLOCATION_BY_SEAT.get(`${row.row}-${target.seat}`),
      occupied: isOccupied(row.row, target.seat),
    })
  }, [search])

  const handleExportCSV = () => {
    const headers = ['Type', 'Name', 'Registration Numer', 'Tier', 'Block', 'Row', 'Seat', 'Role', 'Department', 'Program', 'Email', 'Mobile']
    const rows = filteredAllocations.map((allocation) => {
      const row = AUDITORIUM_ROWS.find((item) => item.row === allocation.row)!
      return [
        allocation.type,
        allocation.name,
        allocation.registerNumber,
        row.tier === 'ground' ? 'Ground Floor' : 'Balcony Tier',
        getBlockForSeat(row, allocation.seat),
        allocation.row,
        allocation.seat,
        allocation.role,
        allocation.department,
        allocation.program || '—',
        allocation.email || '—',
        allocation.mobile || '—',
      ]
    })
    exportToCSV(`convocation_auditorium_allocations_${Date.now()}`, headers, rows)
  }

  useEffect(() => {
    window.addEventListener('admin-convocation-export', handleExportCSV)
    return () => window.removeEventListener('admin-convocation-export', handleExportCSV)
  }, [filteredAllocations])

  const chooseSeat = (row: AuditoriumRow, seat: number) => {
    const allocation = ALLOCATION_BY_SEAT.get(`${row.row}-${seat}`)
    setSelectedSeat({
      row,
      seat,
      block: getBlockForSeat(row, seat),
      allocation,
      occupied: Boolean(allocation) || isOccupied(row.row, seat),
    })
  }

  const selectedAllocation = selectedSeat?.allocation
  const recommendedGate = selectedSeat && selectedSeat.block === 'Right Block' ? '2' : '1'

  return (
    <div className="page seat-list-page auditorium-admin-page">
      <section className="welcome seat-welcome">
        <div>
          <h2>Seat List</h2>
          <p>Convocation 2026 · Dr. T. P. Ganesan Auditorium · Faculty &amp; Student Seating</p>
        </div>
        <div className="seat-zoom-bar">
          <div className="zoom-controls">
            <button className={zoom === 100 ? 'fit-btn active' : 'fit-btn'} onClick={() => setZoom(100)} type="button">Fit Screen</button>
            <span><ZoomIn size={13} /> {zoom}%</span>
            <button onClick={() => setZoom((value) => Math.max(70, value - 10))} type="button" aria-label="Zoom out"><Minus size={13} /></button>
            <button onClick={() => setZoom((value) => Math.min(150, value + 10))} type="button" aria-label="Zoom in"><Plus size={13} /></button>
            <button onClick={() => setZoom(100)} type="button" aria-label="Reset zoom"><RotateCcw size={13} /></button>
            <button
              className={isFullscreen ? 'fullscreen-toggle active' : 'fullscreen-toggle'}
              onClick={() => setIsFullscreen((value) => !value)}
              type="button"
              aria-label={isFullscreen ? 'Exit seating full screen' : 'Open seating full screen'}
              aria-pressed={isFullscreen}
              title={isFullscreen ? 'Exit full screen (Esc)' : 'Full screen seating'}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            </button>
          </div>
        </div>
      </section>

      <div className="theater-workspace-layout auditorium-workspace">
        <aside className="theater-left-panel auditorium-side-panel">
          <div className="spreadsheet-filter-card">
            <div className="filter-card-header">
              <span className="filter-badge-label"><Filter size={13} /> Seating Filter</span>
              <p className="filter-meta-desc">Attendee type, degree, register number or seat</p>
            </div>
            <div className="dept-filter-chips">
              {['All', 'Students', 'Faculty & Staff', 'MBA', 'MCA', 'M.Com', 'BCA', 'BBA'].map((item) => (
                <button key={item} type="button" className={`dept-chip ${personFilter === item ? 'active' : ''}`} onClick={() => setPersonFilter(item)}>{item}</button>
              ))}
            </div>
            <div className="auditorium-filter-result">
              <span>{filteredAllocations.length} matching attendees</span>
              {(personFilter !== 'All' || localSearch) && (
                <button type="button" onClick={() => { setPersonFilter('All'); setLocalSearch('') }}>Clear local filters</button>
              )}
            </div>
          </div>

          <div className="theater-stats-box auditorium-summary-card">
            <h4>Auditorium Seating Summary</h4>
            <div className="stat-row"><span>Total Capacity</span><strong>{TOTAL_SEAT_COUNT.toLocaleString()}</strong></div>
            <div className="stat-row"><span>Ground Floor</span><strong>{GROUND_SEAT_COUNT.toLocaleString()}</strong></div>
            <div className="stat-row"><span>Balcony Tier</span><strong>{BALCONY_SEAT_COUNT.toLocaleString()}</strong></div>
            <div className="stat-row"><span>Occupied / Allocated</span><strong className="text-allocated">{occupiedCount.toLocaleString()}</strong></div>
            <div className="stat-row"><span>Available Seats</span><strong className="text-available">{(TOTAL_SEAT_COUNT - occupiedCount).toLocaleString()}</strong></div>
            <div className="stat-row highlight-stat"><span>Known Attendees</span><strong>{ALLOCATIONS.length}</strong></div>
            <div className="auditorium-role-counts">
              <span><UserRound size={13} /> Students <b>{STUDENT_ALLOCATIONS.length}</b></span>
              <span><Users size={13} /> Faculty <b>{FACULTY_ALLOCATIONS.filter((item) => item.type === 'faculty').length}</b></span>
              <span><Building2 size={13} /> Staff Coordinators <b>{STAFF_ALLOCATIONS.length}</b></span>
            </div>
          </div>

          <div className="theater-legend-box">
            <h5>Seat Legend</h5>
            <div className="legend-items auditorium-legend-items">
              <div className="legend-item"><span className="legend-swatch admin-seat-available" /> Available</div>
              <div className="legend-item"><span className="legend-swatch admin-seat-occupied" /> Occupied</div>
              <div className="legend-item"><span className="legend-swatch admin-seat-student" /> Student</div>
              <div className="legend-item"><span className="legend-swatch admin-seat-faculty" /> Faculty / Staff</div>
              <div className="legend-item"><span className="legend-swatch admin-seat-selected" /> Selected</div>
            </div>
          </div>
        </aside>

        <FullscreenPortal active={isFullscreen}>
          <section className={`theater-map-panel auditorium-map-panel ${isFullscreen ? 'is-fullscreen' : ''}`}>
            {isFullscreen && (
              <button
                className="auditorium-fullscreen-exit"
                onClick={() => setIsFullscreen(false)}
                type="button"
                aria-label="Exit seating full screen"
                title="Exit full screen (Esc)"
              >
                <Minimize2 size={15} /> Exit Full Screen
              </button>
            )}
            <div className="auditorium-map-heading">
              <div><p>DR. T. P. GANESAN AUDITORIUM</p><h1>Faculty &amp; Student Seating Layout</h1><span>Ground Floor and Balcony Tier · Left, Center and Right Blocks</span></div>
              <div className="auditorium-known-count"><Armchair size={17} /><strong>{TOTAL_SEAT_COUNT.toLocaleString()}</strong><small>Total seats</small></div>
            </div>
            <div className='mb-3'>
              <label className="auditorium-seat-search"><Search size={14} /><input value={localSearch} onChange={(event) => setLocalSearch(event.target.value)} placeholder="Name, ID or seat A25" /></label>
            </div>

            <div className="auditorium-toolbar">
              <div className="auditorium-tier-tabs">
                <button className={tierFilter === 'ground' ? 'active' : ''} onClick={() => setTierFilter('ground')} type="button">Ground Floor <span>Rows A–Z · 1,399</span></button>
                <button className={tierFilter === 'balcony' ? 'active' : ''} onClick={() => setTierFilter('balcony')} type="button">Balcony Tier <span>Rows AA–ZZ · 1,453</span></button>
                <button className={tierFilter === 'all' ? 'active' : ''} onClick={() => setTierFilter('all')} type="button">Entire Auditorium <span>52 Rows · 2,852</span></button>
              </div>

            </div>

            <div className="auditorium-stage">
              <strong>{tierFilter === 'balcony' ? 'STAGE VIEW — BALCONY LEVEL' : 'STAGE — DR. T. P. GANESAN AUDITORIUM'}</strong>
              <span>{tierFilter === 'balcony' ? 'Elevated upper-tier view' : 'Dais · VIP Podium · Faculty Seating Front'}</span>
            </div>

            <div className="auditorium-map-scroll">
              <div className="auditorium-map-canvas" style={{ transform: `scale(${zoom / 100})`, transformOrigin: 'top center' }}>
                <div className="auditorium-block-labels"><span>LEFT BLOCK</span><i>WEST AISLE</i><span>CENTER BLOCK</span><i>EAST AISLE</i><span>RIGHT BLOCK</span></div>
                {visibleRows.map((row) => {
                  const seatNumbers = Array.from({ length: row.seatCount }, (_, index) => index + 1)
                  const left = seatNumbers.slice(0, row.blocks.left)
                  const center = seatNumbers.slice(row.blocks.left, row.blocks.left + row.blocks.center)
                  const right = seatNumbers.slice(row.blocks.left + row.blocks.center)
                  const renderBlock = (seats: number[], block: AuditoriumBlock) => (
                    <div className="auditorium-seat-block" style={{ gridTemplateColumns: `repeat(${seats.length}, 18px)` }}>
                      {seats.map((seat) => {
                        const id = `${row.row}-${seat}`
                        const allocation = ALLOCATION_BY_SEAT.get(id)
                        const selected = selectedSeat?.row.row === row.row && selectedSeat.seat === seat
                        const occupied = Boolean(allocation) || isOccupied(row.row, seat)
                        const matches = matchingSeatIds.has(id)
                        const className = ['auditorium-seat', occupied ? 'occupied' : 'available', allocation?.type === 'student' ? 'student' : '', allocation && allocation.type !== 'student' ? 'faculty' : '', matches && filterActive ? 'matching' : '', filterActive && !matches ? 'filtered-out' : '', selected ? 'selected' : ''].filter(Boolean).join(' ')
                        return <button key={id} className={className} type="button" title={`${id} · ${block} · ${allocation?.name || (occupied ? 'Occupied' : 'Available')}`} onClick={() => chooseSeat(row, seat)}>{seat}</button>
                      })}
                    </div>
                  )
                  return (
                    <div className="auditorium-seat-row" key={row.row}>
                      <b>{row.row}</b>{renderBlock(left, 'Left Block')}<span className="auditorium-aisle" />{renderBlock(center, 'Center Block')}<span className="auditorium-aisle" />{renderBlock(right, 'Right Block')}<b>{row.row}</b>
                    </div>
                  )
                })}
                <div className="auditorium-gates">
                  <button className={gate === '1' ? 'active' : ''} onClick={() => setGate('1')} type="button">Gate 1<small>West Wing · Parking P1</small></button>
                  <button className={gate === '2' ? 'active' : ''} onClick={() => setGate('2')} type="button">Gate 2<small>East Wing · Food Court 02</small></button>
                </div>
              </div>
            </div>

            {selectedSeat && (
              <div className="auditorium-directions">
                <div><MapPin size={16} /><strong>Entrance &amp; wayfinding</strong><span>Selected seat {selectedSeat.row.row}-{selectedSeat.seat}</span></div>
                <ol>
                  <li>Enter through Gate {gate} ({gate === '1' ? 'West Wing beside Parking Zone P1' : 'East Wing beside Food Court 02'}).</li>
                  {selectedSeat.row.tier === 'balcony' && <li>Proceed to the Balcony Level using the designated stairway or lift.</li>}
                  <li>Follow the {selectedSeat.block === 'Right Block' ? 'east' : 'west'} aisle towards Row {selectedSeat.row.row}.</li>
                  <li>Enter the {selectedSeat.block}; the allocated seat is {selectedSeat.row.row}-{selectedSeat.seat}. Recommended entrance: Gate {recommendedGate}.</li>
                </ol>
              </div>
            )}
          </section>
        </FullscreenPortal>

        {selectedSeat && (
          <aside className={`seat-inspector-drawer auditorium-inspector ${isFullscreen ? 'over-fullscreen' : ''}`}>
            <div className="inspector-header">
              <div className="inspector-title-group"><span className="seat-pill-label">Seat {selectedSeat.row.row}-{selectedSeat.seat}</span><h3>{selectedSeat.row.tier === 'ground' ? 'Ground Floor' : 'Balcony Tier'} · {selectedSeat.block}</h3></div>
              <button className="close-inspector-btn" onClick={() => setSelectedSeat(null)} type="button" aria-label="Close"><X size={18} /></button>
            </div>
            <div className="inspector-content">
              {selectedAllocation ? (
                <>
                  <div className={`student-profile-header auditorium-profile ${selectedAllocation.type !== 'student' ? 'faculty' : ''}`}>
                    <div className="student-avatar-box">{selectedAllocation.name.split(' ').filter(Boolean).map((name) => name[0]).join('').slice(0, 2)}</div>
                    <div><small>{selectedAllocation.type === 'student' ? 'STUDENT SEATING' : selectedAllocation.type === 'faculty' ? 'FACULTY SEATING' : 'STAFF SEATING'}</small><h4>{selectedAllocation.name}</h4><p>{selectedAllocation.registerNumber}</p></div>
                  </div>
                  <div className="inspector-grid">
                    <div className="inspector-cell"><small>Role</small><strong>{selectedAllocation.role}</strong></div>
                    <div className="inspector-cell"><small>Department</small><strong>{selectedAllocation.department}</strong></div>
                    <div className="inspector-cell"><small>Tier</small><strong>{selectedSeat.row.tier === 'ground' ? 'Ground Floor' : 'Balcony'}</strong></div>
                    <div className="inspector-cell"><small>Recommended Gate</small><strong>Gate {recommendedGate}</strong></div>
                    {selectedAllocation.level && <div className="inspector-cell"><small>Level / Duration</small><strong>{selectedAllocation.level} · {selectedAllocation.duration}</strong></div>}
                    {selectedAllocation.attendanceMode && <div className="inspector-cell"><small>Attendance Mode</small><strong>{selectedAllocation.attendanceMode}</strong></div>}
                    {selectedAllocation.academicYear && <div className="inspector-cell"><small>Academic Year</small><strong>{selectedAllocation.academicYear}</strong></div>}
                    {selectedAllocation.registered !== undefined && <div className="inspector-cell"><small>Degree Registered</small><strong className={selectedAllocation.registered ? 'text-green' : 'text-red'}>{selectedAllocation.registered ? 'Yes' : 'Pending'}</strong></div>}
                    {selectedAllocation.program && <div className="inspector-cell full-width"><small>Program</small><span>{selectedAllocation.program}</span></div>}
                    {selectedAllocation.assignedFaculty && <div className="inspector-cell full-width"><small>Assigned Staff / Faculty</small><span>{selectedAllocation.assignedFaculty}</span></div>}
                    {selectedAllocation.gate && <div className="inspector-cell full-width"><small>Allocated Entrance</small><span>{selectedAllocation.gate}</span></div>}
                    {selectedAllocation.email && <div className="inspector-cell full-width"><small>Official Email</small><span>{selectedAllocation.email}</span></div>}
                    {selectedAllocation.mobile && <div className="inspector-cell full-width"><small>Mobile</small><span>{selectedAllocation.mobile}</span></div>}
                    {selectedAllocation.assignedRows && <div className="inspector-cell full-width"><small>Assigned Rows / Students</small><span>{selectedAllocation.assignedRows.join(', ')} · {selectedAllocation.assignedStudentCount}/{selectedAllocation.studentCapacity}</span></div>}
                  </div>
                  <div className="inspector-actions">
                    {selectedAllocation.student && <button className="primary" type="button" onClick={() => setDrawerStudent(selectedAllocation.student || null)}>View Full Profile</button>}
                    <button className="secondary" type="button" onClick={() => setSelectedSeat(null)}>Done</button>
                  </div>
                </>
              ) : selectedSeat.occupied ? (
                <div className="empty-seat-state"><Users size={30} /><h4>Occupied Seat</h4><p>This seat is occupied, but its attendee record is not included in the current local roster.</p></div>
              ) : (
                <div className="empty-seat-state"><Armchair size={30} /><h4>Seat Available</h4><p>Seat {selectedSeat.row.row}-{selectedSeat.seat} is available for allocation.</p><button className="primary" type="button">Assign Attendee</button></div>
              )}
            </div>
          </aside>
        )}
      </div>

      <ConvocationDetailDrawer open={Boolean(drawerStudent)} onClose={() => setDrawerStudent(null)} student={drawerStudent} />
    </div>
  )
}

export default SeatListPage
