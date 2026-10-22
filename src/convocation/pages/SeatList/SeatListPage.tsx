import { useState, useMemo, useEffect } from 'react'
import {
  CheckCircle2,
  Filter,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  X,
  ZoomIn,
} from 'lucide-react'
import { students as mockStudents } from '../../data/mockData'
import { ConvocationDetailDrawer } from '../../components/common'
import type { Student } from '../../types'
import { exportToCSV } from '../../utils'

interface SeatListPageProps {
  query: string
  levelFilter: string
  courseFilter: string
  durationFilter: string
  statusFilter: string
}

export interface TheaterSeat {
  id: string
  row: string
  col: number
  section: 'Left' | 'Center' | 'Right'
  department: 'MBA' | 'MCA' | 'BCA' | 'BBA'
  level: 'UG' | 'PG'
  duration: '3 Years' | '2 Years'
  isAvailable: boolean
  isBlocked: boolean
  student?: {
    name: string
    regNo: string
    email: string
    mobile: string
    degreeMode: 'In-Person' | 'Online'
    gownPaid: 'Yes' | 'No'
    guests: number
  }
}

const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L']

// Deterministic seat generator for the 360-seat auditorium
function generateAuditoriumSeats(): TheaterSeat[] {
  const seats: TheaterSeat[] = []

  const sampleNames = [
    'Karthik Raman', 'Ananya Sharma', 'Priya Nair', 'Arjun Mehta',
    'Divya Krishnan', 'Rahul Verma', 'Sneha Patel', 'Meera Iyer',
    'Vikram Rao', 'Aarav Shah', 'Ishita Das', 'Neha Roy',
    'Rohan Paul', 'Zoya Khan', 'Aditya Nair', 'Sara Ali',
    'Dev Patel', 'Kiran Kumar', 'Nisha Bose', 'Tara Menon',
    'Kabir Singh', 'Riya Jain', 'Arnav Gupta', 'Maya Joshi',
    'Deepak Reddy', 'Harini Sundar', 'Siddharth Sen', 'Pooja Hegde',
    'Gautam Gambhir', 'Lavanya S.', 'Manish Pandey', 'Shreya Ghoshal'
  ]

  ROWS.forEach((row, rowIdx) => {
    // Assign departments by rows: A-C MBA, D-F MCA, G-I BCA, J-L BBA
    let dept: 'MBA' | 'MCA' | 'BCA' | 'BBA' = 'MBA'
    let lvl: 'UG' | 'PG' = 'PG'
    let dur: '3 Years' | '2 Years' = '2 Years'

    if (rowIdx < 3) {
      dept = 'MBA'
      lvl = 'PG'
      dur = '2 Years'
    } else if (rowIdx < 6) {
      dept = 'MCA'
      lvl = 'PG'
      dur = '2 Years'
    } else if (rowIdx < 9) {
      dept = 'BCA'
      lvl = 'UG'
      dur = '3 Years'
    } else {
      dept = 'BBA'
      lvl = 'UG'
      dur = '3 Years'
    }

    for (let col = 1; col <= 30; col++) {
      const section: 'Left' | 'Center' | 'Right' =
        col <= 10 ? 'Left' : col <= 20 ? 'Center' : 'Right'
      const id = `${row}${col}`

      // Block a few VIP or accessibility seats
      const isBlocked = (row === 'A' && (col === 1 || col === 30)) || (row === 'L' && (col === 10 || col === 21))
      // Random deterministic availability (~10% available)
      const isAvailable = !isBlocked && (col === 7 || col === 17 || col === 27) && rowIdx % 2 === 1

      let student = undefined
      if (!isBlocked && !isAvailable) {
        // Map from mockStudents if exists or deterministic
        const existingStudent = mockStudents.find((s) => s.seatNumber?.includes(id))
        const nameIdx = (rowIdx * 30 + col) % sampleNames.length
        const name = existingStudent ? existingStudent.name : sampleNames[nameIdx]
        const regNo = existingStudent
          ? existingStudent.registrationNumber || existingStudent.id
          : `RA2211003010${(100 + (rowIdx * 30 + col)).toString()}`

        student = {
          name,
          regNo,
          email: `${name.toLowerCase().replace(/[^a-z]/g, '.')}@srmist.edu.in`,
          mobile: `+91 9840${(10000 + (rowIdx * 30 + col)).toString().slice(0, 5)}`,
          degreeMode: col % 8 === 0 ? ('Online' as const) : ('In-Person' as const),
          gownPaid: col % 5 === 0 ? ('No' as const) : ('Yes' as const),
          guests: (col % 3) + 1,
        }
      }

      seats.push({
        id,
        row,
        col,
        section,
        department: dept,
        level: lvl,
        duration: dur,
        isAvailable,
        isBlocked,
        student,
      })
    }
  })

  return seats
}

const AUDITORIUM_SEATS = generateAuditoriumSeats()

export function SeatListPage({
  query,
  levelFilter,
  courseFilter,
  durationFilter,
  statusFilter,
}: SeatListPageProps) {
  const [selectedSeat, setSelectedSeat] = useState<TheaterSeat | null>(null)
  const [drawerStudent, setDrawerStudent] = useState<Student | null>(null)
  const [zoom, setZoom] = useState(100)
  const [activeDeptTab, setActiveDeptTab] = useState<string>('All')

  // Combine header courseFilter with local activeDeptTab
  const effectiveCourseFilter = courseFilter !== 'All' ? courseFilter : activeDeptTab

  // Filter matching
  const filteredSeats = useMemo(() => {
    return AUDITORIUM_SEATS.filter((s) => {
      // Search matching
      const q = query.trim().toLowerCase()
      const searchMatch =
        !q ||
        s.id.toLowerCase().includes(q) ||
        s.student?.name.toLowerCase().includes(q) ||
        s.student?.regNo.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q)

      // Degree (level remains supported for existing saved filters)
      const levelMatch =
        levelFilter === 'All' || s.department === levelFilter || s.level === levelFilter

      // Course / Department
      const courseMatch =
        effectiveCourseFilter === 'All' || s.department === effectiveCourseFilter

      // Duration
      const durationMatch = durationFilter === 'All' || s.duration === durationFilter

      // Status
      let statusMatch = true
      if (statusFilter === 'In-Person') {
        statusMatch = s.student?.degreeMode === 'In-Person'
      } else if (statusFilter === 'Online') {
        statusMatch = s.student?.degreeMode === 'Online'
      } else if (statusFilter === 'DegreeRegistered') {
        statusMatch = !!s.student
      } else if (statusFilter === 'DegreePending') {
        statusMatch = s.isAvailable
      } else if (statusFilter === 'GownPaid') {
        statusMatch = s.student?.gownPaid === 'Yes'
      } else if (statusFilter === 'GownPending') {
        statusMatch = s.student?.gownPaid === 'No'
      }

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [query, levelFilter, effectiveCourseFilter, durationFilter, statusFilter])

  const matchingSeatIds = useMemo(() => {
    return new Set(filteredSeats.map((s) => s.id))
  }, [filteredSeats])

  // Count metrics
  const totalSeatsCount = AUDITORIUM_SEATS.length
  const allocatedCount = AUDITORIUM_SEATS.filter((s) => s.student).length
  const availableCount = AUDITORIUM_SEATS.filter((s) => s.isAvailable).length

  const mbaCount = AUDITORIUM_SEATS.filter((s) => s.department === 'MBA' && s.student).length
  const mcaCount = AUDITORIUM_SEATS.filter((s) => s.department === 'MCA' && s.student).length
  const bcaCount = AUDITORIUM_SEATS.filter((s) => s.department === 'BCA' && s.student).length
  const bbaCount = AUDITORIUM_SEATS.filter((s) => s.department === 'BBA' && s.student).length

  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Seat ID',
      'Row',
      'Seat No.',
      'Section',
      'Department',
      'Level',
      'Duration',
      'Status',
      'Registration Number',
      'Name',
      'Degree Mode',
      'Gown Paid',
      'Guests',
    ]

    const rows = filteredSeats.map((s, idx) => [
      idx + 1,
      s.id,
      s.row,
      s.col,
      s.section,
      s.department,
      s.level,
      s.duration,
      s.isBlocked ? 'Blocked' : s.student ? 'Allocated' : 'Available',
      s.student?.regNo || '—',
      s.student?.name || '—',
      s.student?.degreeMode || '—',
      s.student?.gownPaid || '—',
      s.student?.guests ?? 0,
    ])

    exportToCSV(`srm_auditorium_seat_roster_${Date.now()}`, headers, rows)
  }

  useEffect(() => {
    const onExport = () => handleExportCSV();
    window.addEventListener("admin-convocation-export", onExport);
    return () => window.removeEventListener("admin-convocation-export", onExport);
  }, [filteredSeats]);

  return (
    <div className="page seat-list-page">
      {/* Title & Banner */}
      <section className="welcome seat-welcome">
        <div>
          <h2>Seat List</h2>
          <p>Convocation 2026 · Main Auditorium · Multiple Aisles Seating Plan</p>
        </div>
        <div className="seat-zoom-bar">
          <div className="zoom-controls">
            <button
              className={`fit-btn ${zoom === 100 ? 'active' : ''}`}
              onClick={() => setZoom(100)}
              title="Fit to Screen"
              type="button"
            >
              Fit Screen
            </button>
            <span>
              <ZoomIn size={13} /> {zoom}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.max(70, z - 10))}
              aria-label="Zoom out"
              type="button"
            >
              <Minus size={13} />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              aria-label="Zoom in"
              type="button"
            >
              <Plus size={13} />
            </button>
            <button onClick={() => setZoom(100)} aria-label="Reset zoom" title="Reset to 100%" type="button">
              <RotateCcw size={13} />
            </button>
          </div>
        </div>
      </section>

      {/* Main Seating Workspace */}
      <div className="theater-workspace-layout">
        {/* Left Side: Filter & Department info matching user screenshot */}
        <aside className="theater-left-panel">
          <div className="spreadsheet-filter-card">
            <div className="filter-card-header">
              <span className="filter-badge-label">
                <Filter size={13} /> Filter
              </span>
              <p className="filter-meta-desc">Dept, Degree, Program, Registr Number</p>
            </div>

            {/* Department chips with prominent MBA green highlight as in screenshot */}
            <div className="dept-filter-chips">
              <button
                className={`dept-chip all-chip ${effectiveCourseFilter === 'All' ? 'active' : ''}`}
                onClick={() => setActiveDeptTab('All')}
              >
                ALL
              </button>
              <button
                className={`dept-chip mba-highlight ${effectiveCourseFilter === 'MBA' ? 'active' : ''}`}
                onClick={() => setActiveDeptTab('MBA')}
              >
                MBA
              </button>
              <button
                className={`dept-chip bca-chip ${effectiveCourseFilter === 'BCA' ? 'active' : ''}`}
                onClick={() => setActiveDeptTab('BCA')}
              >
                BCA
              </button>
              <button
                className={`dept-chip bba-chip ${effectiveCourseFilter === 'BBA' ? 'active' : ''}`}
                onClick={() => setActiveDeptTab('BBA')}
              >
                BBA
              </button>
              <button
                className={`dept-chip mca-chip ${effectiveCourseFilter === 'MCA' ? 'active' : ''}`}
                onClick={() => setActiveDeptTab('MCA')}
              >
                MCA
              </button>
            </div>
          </div>

          {/* Department Breakdown Stats */}
          <div className="theater-stats-box">
            <h4>Auditorium Seating Summary</h4>
            <div className="stat-row">
              <span>Total Auditorium Seats</span>
              <strong>{totalSeatsCount}</strong>
            </div>
            <div className="stat-row">
              <span>Allocated Students</span>
              <strong className="text-allocated">{allocatedCount}</strong>
            </div>
            <div className="stat-row">
              <span>Available Seats</span>
              <strong className="text-available">{availableCount}</strong>
            </div>
            <div className="stat-row highlight-stat">
              <span>Matching Filtered</span>
              <strong>{matchingSeatIds.size}</strong>
            </div>

            <div className="dept-counts-list">
              <div className="dept-count-item">
                <span className="dot dot-mba" />
                <span>MBA (Rows A–C)</span>
                <em>{mbaCount}</em>
              </div>
              <div className="dept-count-item">
                <span className="dot dot-mca" />
                <span>MCA (Rows D–F)</span>
                <em>{mcaCount}</em>
              </div>
              <div className="dept-count-item">
                <span className="dot dot-bca" />
                <span>BCA (Rows G–I)</span>
                <em>{bcaCount}</em>
              </div>
              <div className="dept-count-item">
                <span className="dot dot-bba" />
                <span>BBA (Rows J–L)</span>
                <em>{bbaCount}</em>
              </div>
            </div>
          </div>

          {/* Seat Legend */}
          <div className="theater-legend-box">
            <h5>Seat Legend</h5>
            <div className="legend-items">
              <div className="legend-item">
                <span className="legend-swatch swatch-gold" />
                <span>Allocated Seat</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-green" />
                <span>Filtered / MBA Active</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-available" />
                <span>Available</span>
              </div>
              <div className="legend-item">
                <span className="legend-swatch swatch-blocked" />
                <span>Blocked / VIP</span>
              </div>
            </div>
          </div>
        </aside>

        {/* Center / Right: Theater Multiple Aisles Seating Layout */}
        <section className="theater-map-panel">
          {/* Prominent Header from User Screenshot */}
          <div className="theater-main-title-wrap">
            <h1 className="theater-big-title">Multiple Aisles Seating</h1>
            <p className="theater-subtitle">
              Left Block (Seats 1–10) · Center Block (Seats 11–20) · Right Block (Seats 21–30)
            </p>
          </div>

          {/* Curved Stage Representation */}
          <div className="stage-podium-container">
            <div className="stage-podium-bar">
              <span>STAGE · MAIN PODIUM</span>
            </div>
            <div className="stage-glow-arc" />
          </div>

          {/* Seating Grid with Zoom wrapper */}
          <div className={`theater-scroll-container ${zoom > 100 ? 'zoomed' : ''}`}>
            <div
              className="theater-canvas"
              style={{
                transform: zoom !== 100 ? `scale(${zoom / 100})` : undefined,
                transformOrigin: 'top center',
              }}
            >
              {/* Aisles Labels Header */}
              <div className="aisle-header-row">
                <div className="block-label left-label">Left Aisle Block</div>
                <div className="aisle-spacer">Aisle 1</div>
                <div className="block-label center-label">Center Aisle Block</div>
                <div className="aisle-spacer">Aisle 2</div>
                <div className="block-label right-label">Right Aisle Block</div>
              </div>

              {/* Rows A to L */}
              {ROWS.map((row) => {
                const rowSeats = AUDITORIUM_SEATS.filter((s) => s.row === row)
                const leftSeats = rowSeats.filter((s) => s.section === 'Left')
                const centerSeats = rowSeats.filter((s) => s.section === 'Center')
                const rightSeats = rowSeats.filter((s) => s.section === 'Right')

                return (
                  <div className="theater-row" key={row}>
                    {/* Row letter indicator left */}
                    <div className="row-letter left-indicator">{row}</div>

                    {/* Left Block (10 seats connected) */}
                    <div className="seat-block left-block">
                      {leftSeats.map((seat, idx) => {
                        const isMatch = matchingSeatIds.has(seat.id)
                        const isSelected = selectedSeat?.id === seat.id
                        const isMBA = seat.department === 'MBA'
                        const isHighlighted = isMatch && (effectiveCourseFilter === 'MBA' || isMBA)

                        return (
                          <div className="seat-pod-wrap" key={seat.id}>
                            <button
                              className={`theater-seat-pod ${seat.isBlocked ? 'blocked' : ''} ${
                                seat.isAvailable ? 'available' : ''
                              } ${isSelected ? 'selected' : ''} ${
                                isHighlighted ? 'highlighted-green' : 'standard-gold'
                              }`}
                              title={`${seat.id}: ${seat.student?.name || 'Available'} (${seat.department})`}
                              onClick={() => setSelectedSeat(seat)}
                              type="button"
                            >
                              <span className="seat-pod-backrest" />
                              <span className="seat-pod-cushion">{seat.col}</span>
                            </button>
                            {/* Connector bar to next seat in block */}
                            {idx < leftSeats.length - 1 && <span className="seat-connector" />}
                          </div>
                        )
                      })}
                    </div>

                    {/* Aisle 1 Gap */}
                    <div className="aisle-gap aisle-gap-1">
                      <span className="walkway-line" />
                    </div>

                    {/* Center Block (10 seats connected) */}
                    <div className="seat-block center-block">
                      {centerSeats.map((seat, idx) => {
                        const isMatch = matchingSeatIds.has(seat.id)
                        const isSelected = selectedSeat?.id === seat.id
                        const isMBA = seat.department === 'MBA'
                        const isHighlighted = isMatch && (effectiveCourseFilter === 'MBA' || isMBA)

                        return (
                          <div className="seat-pod-wrap" key={seat.id}>
                            <button
                              className={`theater-seat-pod ${seat.isBlocked ? 'blocked' : ''} ${
                                seat.isAvailable ? 'available' : ''
                              } ${isSelected ? 'selected' : ''} ${
                                isHighlighted ? 'highlighted-green' : 'standard-gold'
                              }`}
                              title={`${seat.id}: ${seat.student?.name || 'Available'} (${seat.department})`}
                              onClick={() => setSelectedSeat(seat)}
                              type="button"
                            >
                              <span className="seat-pod-backrest" />
                              <span className="seat-pod-cushion">{seat.col}</span>
                            </button>
                            {idx < centerSeats.length - 1 && <span className="seat-connector" />}
                          </div>
                        )
                      })}
                    </div>

                    {/* Aisle 2 Gap */}
                    <div className="aisle-gap aisle-gap-2">
                      <span className="walkway-line" />
                    </div>

                    {/* Right Block (10 seats connected) */}
                    <div className="seat-block right-block">
                      {rightSeats.map((seat, idx) => {
                        const isMatch = matchingSeatIds.has(seat.id)
                        const isSelected = selectedSeat?.id === seat.id
                        const isMBA = seat.department === 'MBA'
                        const isHighlighted = isMatch && (effectiveCourseFilter === 'MBA' || isMBA)

                        return (
                          <div className="seat-pod-wrap" key={seat.id}>
                            <button
                              className={`theater-seat-pod ${seat.isBlocked ? 'blocked' : ''} ${
                                seat.isAvailable ? 'available' : ''
                              } ${isSelected ? 'selected' : ''} ${
                                isHighlighted ? 'highlighted-green' : 'standard-gold'
                              }`}
                              title={`${seat.id}: ${seat.student?.name || 'Available'} (${seat.department})`}
                              onClick={() => setSelectedSeat(seat)}
                              type="button"
                            >
                              <span className="seat-pod-backrest" />
                              <span className="seat-pod-cushion">{seat.col}</span>
                            </button>
                            {idx < rightSeats.length - 1 && <span className="seat-connector" />}
                          </div>
                        )
                      })}
                    </div>

                    {/* Row letter indicator right */}
                    <div className="row-letter right-indicator">{row}</div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        {/* Selected Seat Inspector Modal / Drawer */}
        {selectedSeat && (
          <aside className="seat-inspector-drawer">
            <div className="inspector-header">
              <div className="inspector-title-group">
                <span className="seat-pill-label">Seat {selectedSeat.id}</span>
                <h3>Row {selectedSeat.row} · {selectedSeat.section} Block</h3>
              </div>
              <button
                className="close-inspector-btn"
                onClick={() => setSelectedSeat(null)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="inspector-content">
              {selectedSeat.student ? (
                <>
                  <div className="student-profile-header">
                    <div className="student-avatar-box">
                      {selectedSeat.student.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <div>
                      <h4>{selectedSeat.student.name}</h4>
                      <p>{selectedSeat.student.regNo}</p>
                    </div>
                  </div>

                  <div className="inspector-grid">
                    <div className="inspector-cell">
                      <small>Department</small>
                      <strong className={`badge-dept dept-${selectedSeat.department.toLowerCase()}`}>
                        {selectedSeat.department}
                      </strong>
                    </div>

                    <div className="inspector-cell">
                      <small>Level & Duration</small>
                      <strong>{selectedSeat.level} · {selectedSeat.duration}</strong>
                    </div>

                    <div className="inspector-cell">
                      <small>Attendance Mode</small>
                      <strong className={selectedSeat.student.degreeMode === 'In-Person' ? 'text-green' : 'text-blue'}>
                        {selectedSeat.student.degreeMode}
                      </strong>
                    </div>

                    <div className="inspector-cell">
                      <small>Convocation Gown</small>
                      <strong className={selectedSeat.student.gownPaid === 'Yes' ? 'text-green' : 'text-red'}>
                        {selectedSeat.student.gownPaid === 'Yes' ? 'Paid' : 'Pending'}
                      </strong>
                    </div>

                    <div className="inspector-cell full-width">
                      <small>Official Email</small>
                      <span>{selectedSeat.student.email}</span>
                    </div>

                    <div className="inspector-cell full-width">
                      <small>Mobile Number</small>
                      <span>{selectedSeat.student.mobile}</span>
                    </div>

                    <div className="inspector-cell full-width">
                      <small>Guest Tickets Issued</small>
                      <span>{selectedSeat.student.guests} Guest(s)</span>
                    </div>
                  </div>

                  <div className="inspector-actions">
                    <button
                      className="primary"
                      type="button"
                      onClick={() => {
                        if (!selectedSeat.student) return
                        const full = mockStudents.find(
                          (s) =>
                            s.registrationNumber === selectedSeat.student?.regNo ||
                            s.name === selectedSeat.student?.name
                        ) || {
                          id: selectedSeat.student.regNo,
                          registrationNumber: selectedSeat.student.regNo,
                          name: selectedSeat.student.name,
                          program: `${selectedSeat.level} ${selectedSeat.department}`,
                          branch: selectedSeat.department,
                          yearOfPassing: 2024,
                          degreeStatus: 'Eligible',
                          attendanceMode: selectedSeat.student.degreeMode,
                          gownStatus: selectedSeat.student.gownPaid === 'Yes' ? 'Issued' : 'Pending',
                          certificateStatus: 'Pending',
                          seatNumber: selectedSeat.id,
                          email: selectedSeat.student.email,
                          phone: selectedSeat.student.mobile,
                          guestCount: selectedSeat.student.guests,
                          registeredAt: '2024-10-15 09:30 AM',
                        }
                        setDrawerStudent(full as Student)
                      }}
                    >
                      View Full Profile
                    </button>
                    <button className="secondary" type="button">
                      <Printer size={15} />
                      Print Seat Tag
                    </button>
                    <button className="secondary" type="button" onClick={() => setSelectedSeat(null)}>
                      Done
                    </button>
                  </div>
                </>
              ) : selectedSeat.isBlocked ? (
                <div className="empty-seat-state">
                  <p>This seat is reserved / blocked for VIP dignitaries or accessibility requirements.</p>
                </div>
              ) : (
                <div className="empty-seat-state">
                  <CheckCircle2 size={32} className="text-green" />
                  <h4>Seat is Available</h4>
                  <p>Ready to allocate an eligible registered student to Seat {selectedSeat.id}.</p>
                  <button className="primary" type="button">
                    Assign Student
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      <ConvocationDetailDrawer
        open={Boolean(drawerStudent)}
        onClose={() => setDrawerStudent(null)}
        student={drawerStudent}
      />
    </div>
  )
}

export default SeatListPage
