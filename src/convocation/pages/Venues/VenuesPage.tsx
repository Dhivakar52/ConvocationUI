import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  Armchair,
  Building2,
  Check,
  CircleCheck,
  DoorOpen,
  Download,
  LockKeyhole,
  Minus,
  Plus,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react'
import { Badge } from '../../components/common'
import { hallOptions, seededAllocations, students } from '../../data/mockData'
import { exportToCSV } from '../../utils'

// --- VENUE MANAGEMENT PAGE ---

type VenueBuilding = {
  id: string
  code: string
  name: string
  departments: string[]
  hallsCount: number
  capacity: number
  active: boolean
}

type VenueHall = {
  id: string
  building: string
  floor: string
  code: string
  name: string
  capacity: number
  allocated: number
  accessible: number
  status: 'Active' | 'Maintenance'
}

const initialBuildings: VenueBuilding[] = [
  { id: 'b-ub', code: 'UB', name: 'University Building', departments: ['Computer Science', 'Information Technology'], hallsCount: 3, capacity: 1420, active: true },
  { id: 'b-tp', code: 'TP', name: 'Tech Park', departments: ['Computer Science', 'Electronics & Communication'], hallsCount: 4, capacity: 1680, active: true },
  { id: 'b-mb', code: 'MB', name: 'Main Block', departments: ['Electronics & Communication'], hallsCount: 2, capacity: 840, active: true },
  { id: 'b-mg', code: 'MG', name: 'Mechanical Block', departments: ['Mechanical Engineering'], hallsCount: 2, capacity: 720, active: true },
  { id: 'b-cb', code: 'CB', name: 'Civil Block', departments: ['Civil Engineering'], hallsCount: 2, capacity: 340, active: true },
  { id: 'b-bs', code: 'BS', name: 'Bio Sciences Block', departments: ['Biotechnology'], hallsCount: 1, capacity: 280, active: true },
]

const initialHalls: VenueHall[] = [
  { id: 'h-201', building: 'University Building', floor: 'Floor 2', code: 'H-201', name: 'Dr. T.P. Ganesan Main Auditorium', capacity: 96, allocated: 82, accessible: 12, status: 'Active' },
  { id: 'h-401', building: 'University Building', floor: 'Floor 4', code: 'H-401', name: 'T.S. Santhanam Hall', capacity: 96, allocated: 74, accessible: 8, status: 'Active' },
  { id: 'h-310', building: 'Tech Park', floor: 'Floor 3', code: 'H-310', name: 'Tech Park Mini Auditorium 1', capacity: 96, allocated: 68, accessible: 8, status: 'Active' },
  { id: 'h-212', building: 'Tech Park', floor: 'Floor 2', code: 'H-212', name: 'Tech Seminar Hall A', capacity: 96, allocated: 59, accessible: 6, status: 'Active' },
  { id: 'h-105-mb', building: 'Main Block', floor: 'Floor 1', code: 'H-105', name: 'Kamarajar Auditorium', capacity: 96, allocated: 62, accessible: 10, status: 'Active' },
  { id: 'h-105-mg', building: 'Mechanical Block', floor: 'Floor 1', code: 'H-105', name: 'Sir Visvesvaraya Hall', capacity: 96, allocated: 54, accessible: 8, status: 'Active' },
  { id: 'h-204', building: 'Civil Block', floor: 'Floor 2', code: 'H-204', name: 'Concrete Tech Hall', capacity: 96, allocated: 48, accessible: 6, status: 'Active' },
  { id: 'h-102', building: 'Bio Sciences Block', floor: 'Floor 1', code: 'H-102', name: 'Genomics Research Auditorium', capacity: 96, allocated: 38, accessible: 6, status: 'Active' },
]

export function VenuesPage() {
  const [tab, setTab] = useState<'buildings' | 'halls' | 'grid'>('buildings')
  const [buildings, setBuildings] = useState<VenueBuilding[]>(initialBuildings)
  const [halls, setHalls] = useState<VenueHall[]>(initialHalls)
  const [search, setSearch] = useState('')
  const [buildingFilter, setBuildingFilter] = useState('All')
  
  // Interactive Seating Map state
  const [selectedBuilding, setSelectedBuilding] = useState('University Building')
  const [selectedHall, setSelectedHall] = useState('H-201 · Floor 2')
  const [selectedSeatId, setSelectedSeatId] = useState<string>('A3')
  const [zoom, setZoom] = useState(100)
  const [activeRows, setActiveRows] = useState<string[]>(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'])
  const [accessibleSeats, setAccessibleSeats] = useState<Set<string>>(
    new Set(['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'B6', 'B7'])
  )
  const [blockedSeatsState, setBlockedSeatsState] = useState<Set<string>>(new Set(['A1', 'A12', 'D6', 'D7', 'H1', 'H12']))
  const [allocatedSeatsMap, setAllocatedSeatsMap] = useState<Record<string, string>>(seededAllocations)
  
  // Modal states
  const [showAddBuildingModal, setShowAddBuildingModal] = useState(false)
  const [showAddHallModal, setShowAddHallModal] = useState(false)
  const [notice, setNotice] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null)

  // Form states for Add Building
  const [newBCode, setNewBCode] = useState('')
  const [newBName, setNewBName] = useState('')
  const [newBDepts, setNewBDepts] = useState<string[]>([])

  // Form states for Add Hall
  const [newHBuilding, setNewHBuilding] = useState('University Building')
  const [newHCode, setNewHCode] = useState('')
  const [newHName, setNewHName] = useState('')
  const [newHFloor, setNewHFloor] = useState('Floor 1')
  const [newHRows, setNewHRows] = useState(8)
  const [newHSeatsPerRow, setNewHSeatsPerRow] = useState(12)

  const handleToggleAccessible = (seatId: string) => {
    setAccessibleSeats(prev => {
      const next = new Set(prev)
      if (next.has(seatId)) {
        next.delete(seatId)
        setNotice({ message: `Seat ${seatId} designation changed to Standard Seating.`, type: 'info' })
      } else {
        next.add(seatId)
        setNotice({ message: `Seat ${seatId} marked as Wheelchair / Priority Accessible.`, type: 'success' })
      }
      return next
    })
  }

  const handleToggleBlocked = (seatId: string) => {
    setBlockedSeatsState(prev => {
      const next = new Set(prev)
      if (next.has(seatId)) {
        next.delete(seatId)
        setNotice({ message: `Seat ${seatId} unblocked and made available.`, type: 'info' })
      } else {
        next.add(seatId)
        setNotice({ message: `Seat ${seatId} reserved / blocked from general allocation.`, type: 'warning' })
      }
      return next
    })
  }

  const handleAddRow = () => {
    const nextCharCode = 65 + activeRows.length
    if (nextCharCode > 78) { // max row N
      setNotice({ message: 'Maximum hall row depth reached for this auditorium.', type: 'warning' })
      return
    }
    const nextRow = String.fromCharCode(nextCharCode)
    setActiveRows(prev => [...prev, nextRow])
    setNotice({ message: `Row ${nextRow} (12 seats) successfully generated for ${selectedHall}.`, type: 'success' })
  }

  const handleCreateBuilding = () => {
    if (!newBCode.trim() || !newBName.trim()) return
    const newBuilding: VenueBuilding = {
      id: `b-${newBCode.toLowerCase()}`,
      code: newBCode.toUpperCase(),
      name: newBName,
      departments: newBDepts.length > 0 ? newBDepts : ['General Convocation'],
      hallsCount: 0,
      capacity: 0,
      active: true,
    }
    setBuildings(prev => [...prev, newBuilding])
    setShowAddBuildingModal(false)
    setNewBCode('')
    setNewBName('')
    setNewBDepts([])
    setNotice({ message: `Building ${newBuilding.code} (${newBuilding.name}) created successfully.`, type: 'success' })
  }

  const handleCreateHall = () => {
    if (!newHCode.trim() || !newHName.trim()) return
    const generatedCapacity = newHRows * newHSeatsPerRow
    const newHall: VenueHall = {
      id: `h-${newHCode.toLowerCase()}-${Date.now()}`,
      building: newHBuilding,
      floor: newHFloor,
      code: newHCode.toUpperCase(),
      name: newHName,
      capacity: generatedCapacity,
      allocated: 0,
      accessible: newHSeatsPerRow, // Row A accessible
      status: 'Active',
    }
    setHalls(prev => [...prev, newHall])
    setBuildings(prev => prev.map(b => b.name === newHBuilding ? { ...b, hallsCount: b.hallsCount + 1, capacity: b.capacity + generatedCapacity } : b))
    setShowAddHallModal(false)
    setNewHCode('')
    setNewHName('')
    setNotice({ message: `Hall ${newHall.code} (${newHall.name}) created with ${generatedCapacity} seats auto-generated.`, type: 'success' })
  }

  const filteredBuildings = useMemo(() => {
    return buildings.filter(b => `${b.code} ${b.name} ${b.departments.join(' ')}`.toLowerCase().includes(search.toLowerCase()))
  }, [buildings, search])

  const filteredHalls = useMemo(() => {
    return halls.filter(h => {
      const matchesSearch = `${h.code} ${h.name} ${h.building} ${h.floor}`.toLowerCase().includes(search.toLowerCase())
      const matchesBuilding = buildingFilter === 'All' || h.building === buildingFilter
      return matchesSearch && matchesBuilding
    })
  }, [halls, search, buildingFilter])

  const selectedStudentInfo = useMemo(() => {
    if (!selectedSeatId) return null
    const studentName = allocatedSeatsMap[selectedSeatId]
    if (!studentName) return null
    return students.find(s => s.name === studentName) || { name: studentName, id: 'RA2211003010198', department: 'Assigned Student', avatar: 'ST' }
  }, [selectedSeatId, allocatedSeatsMap])

  const handleExportCSV = () => {
    if (tab === 'buildings') {
      const headers = [
        'S.No.',
        'Building Code',
        'Building Name',
        'Associated Departments',
        'Halls Count',
        'Total Seating Capacity',
        'Status',
      ]
      const rows = filteredBuildings.map((b, idx) => [
        idx + 1,
        b.code,
        b.name,
        b.departments.join('; '),
        b.hallsCount,
        b.capacity,
        b.active ? 'Active' : 'Inactive',
      ])
      exportToCSV(`srm_venue_buildings_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else if (tab === 'halls') {
      const headers = [
        'S.No.',
        'Hall Code',
        'Hall Name',
        'Building',
        'Floor',
        'Total Capacity',
        'Allocated Seats',
        'Accessible Seats',
        'Status',
      ]
      const rows = filteredHalls.map((h, idx) => [
        idx + 1,
        h.code,
        h.name,
        h.building,
        h.floor,
        h.capacity,
        h.allocated,
        h.accessible,
        h.status,
      ])
      exportToCSV(`srm_venue_halls_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    } else {
      const headers = [
        'S.No.',
        'Seat ID',
        'Row',
        'Seat Number',
        'Venue Hall',
        'Building',
        'Accessibility Type',
        'Allocation Status',
        'Assigned Student',
      ]
      const rows: (string | number)[][] = []
      let sNo = 1
      activeRows.forEach(row => {
        for (let col = 1; col <= 12; col++) {
          const seatId = `${row}${col}`
          const isAcc = accessibleSeats.has(seatId)
          const isBlk = blockedSeatsState.has(seatId)
          const assignedName = allocatedSeatsMap[seatId]
          const status = isBlk ? 'Blocked' : assignedName ? 'Allocated' : 'Available'
          rows.push([
            sNo++,
            seatId,
            `Row ${row}`,
            col,
            selectedHall,
            selectedBuilding,
            isAcc ? 'Wheelchair / Accessible' : 'Standard',
            status,
            assignedName || '—',
          ])
        }
      })
      exportToCSV(`srm_seating_layout_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
    }
  }

  return (
    <div className="page venue-page">
      <section className="welcome">
        <div>
          <span className="section-kicker">CAMPUS TRUST · VENUE & FACILITIES</span>
          <h2>Venue & Auditorium Management</h2>
          <p>Configure department buildings, convocation halls, seating capacity, and accessibility compliance.</p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" onClick={() => setShowAddBuildingModal(true)}>
            <Building2 size={16} /> Add Building
          </button>
          <button className="primary" onClick={() => setShowAddHallModal(true)}>
            <DoorOpen size={16} /> Create Hall
          </button>
        </div>
      </section>

      {/* METRIC CARDS */}
      <section className="venue-metrics">
        <article>
          <span className="metric-icon purple"><Building2 size={22} /></span>
          <p>
            <small>Campus Buildings</small>
            <strong>{buildings.length}</strong>
            <em>All 6 blocks operational</em>
          </p>
        </article>
        <article>
          <span className="metric-icon allocated"><DoorOpen size={22} /></span>
          <p>
            <small>Convocation Halls</small>
            <strong>{halls.length}</strong>
            <em>Auditoriums & seminar halls</em>
          </p>
        </article>
        <article>
          <span className="metric-icon available"><Armchair size={22} /></span>
          <p>
            <small>Total Seating Capacity</small>
            <strong>5,280</strong>
            <em>3,986 allocated (79.7%)</em>
          </p>
        </article>
        <article>
          <span className="metric-icon warning-box"><Sparkles size={22} /></span>
          <p>
            <small>Accessible Seating</small>
            <strong>142</strong>
            <em>Wheelchair & front-row access</em>
          </p>
        </article>
      </section>

      {/* NOTICES */}
      {notice && (
        <div className={`venue-notice ${notice.type}`}>
          {notice.type === 'success' ? <CircleCheck size={18} /> : notice.type === 'warning' ? <AlertTriangle size={18} /> : <CircleCheck size={18} />}
          <span>{notice.message}</span>
          <button onClick={() => setNotice(null)}><X size={15} /></button>
        </div>
      )}

      {/* WORKSPACE PANEL */}
      <section className="venue-workspace panel">
        <div className="venue-tabbar">
          <div className="tab-group">
            <button
              className={`tab-btn ${tab === 'buildings' ? 'active' : ''}`}
              onClick={() => setTab('buildings')}
            >
              <Building2 size={16} /> Buildings & Departments ({buildings.length})
            </button>
            <button
              className={`tab-btn ${tab === 'halls' ? 'active' : ''}`}
              onClick={() => setTab('halls')}
            >
              <DoorOpen size={16} /> Halls & Capacity ({halls.length})
            </button>
            <button
              className={`tab-btn ${tab === 'grid' ? 'active' : ''}`}
              onClick={() => setTab('grid')}
            >
              <Armchair size={16} /> Seating Layout & Inspector
            </button>
          </div>
          <button className="secondary export-btn" onClick={handleExportCSV} type="button">
            <Download size={14} /> Export Venue Directory
          </button>
        </div>

        {/* TAB 1: BUILDINGS */}
        {tab === 'buildings' && (
          <div className="tab-content buildings-content">
            <div className="venue-toolbar">
              <label className="venue-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search buildings by name, code or department..."
                />
              </label>
              <div className="venue-actions-right">
                <button className="primary" onClick={() => setShowAddBuildingModal(true)}>
                  <Plus size={16} /> Add Building
                </button>
              </div>
            </div>

            <div className="buildings-grid">
              {filteredBuildings.map(b => (
                <article key={b.id} className="building-card">
                  <div className="building-head">
                    <div className="building-title-row">
                      <span className="building-badge">{b.code}</span>
                      <div>
                        <h3>{b.name}</h3>
                        <small>SRM Main Campus · Kattankulathur</small>
                      </div>
                    </div>
                    <Badge tone={b.active ? 'success' : 'neutral'}>{b.active ? 'Active' : 'Inactive'}</Badge>
                  </div>

                  <div className="building-depts">
                    <span className="depts-label">Associated Departments</span>
                    <div className="dept-tags">
                      {b.departments.map(dept => (
                        <span key={dept} className="dept-chip">{dept}</span>
                      ))}
                    </div>
                  </div>

                  <div className="building-metrics-row">
                    <div>
                      <small>Convocation Halls</small>
                      <strong>{b.hallsCount} Halls</strong>
                    </div>
                    <div>
                      <small>Seating Capacity</small>
                      <strong>{b.capacity.toLocaleString()} Seats</strong>
                    </div>
                  </div>

                  <div className="building-actions">
                    <button
                      className="secondary"
                      onClick={() => {
                        setBuildingFilter(b.name)
                        setTab('halls')
                      }}
                    >
                      <DoorOpen size={14} /> View Halls
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        setSelectedBuilding(b.name)
                        setTab('grid')
                      }}
                    >
                      <Armchair size={14} /> Inspect Layout
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: HALLS */}
        {tab === 'halls' && (
          <div className="tab-content halls-content">
            <div className="venue-toolbar">
              <label className="venue-search">
                <Search size={16} />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search halls by code, name, or building..."
                />
              </label>
              <div className="hall-filters">
                <select value={buildingFilter} onChange={e => setBuildingFilter(e.target.value)}>
                  <option value="All">All Buildings</option>
                  {buildings.map(b => (
                    <option key={b.id} value={b.name}>{b.name}</option>
                  ))}
                </select>
                <button className="primary" onClick={() => setShowAddHallModal(true)}>
                  <Plus size={16} /> Add Hall
                </button>
              </div>
            </div>

            <div className="venue-table-scroll">
              <table className="hall-table">
                <thead>
                  <tr>
                    <th className="sno-th">S.No.</th>
                    <th>Hall / Auditorium</th>
                    <th>Building & Floor</th>
                    <th>Total Capacity</th>
                    <th>Allocation Progress</th>
                    <th>Accessible Seats</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHalls.map((h, idx) => {
                    const pct = Math.round((h.allocated / h.capacity) * 100)
                    return (
                      <tr key={h.id}>
                        <td className="sno-td">
                          <span className="table-sno">{idx + 1}</span>
                        </td>
                        <td>
                          <div className="hall-cell">
                            <span className="hall-avatar">{h.code}</span>
                            <div>
                              <strong>{h.name}</strong>
                              <small>Code: {h.code}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="building-floor-text">
                            <strong>{h.building}</strong>
                            <small>{h.floor}</small>
                          </span>
                        </td>
                        <td>
                          <span className="capacity-badge">{h.capacity} seats</span>
                        </td>
                        <td>
                          <div className="allocation-progress-cell">
                            <div className="progress-bar-wrap">
                              <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                            <small>{h.allocated} / {h.capacity} ({pct}%)</small>
                          </div>
                        </td>
                        <td>
                          <span className="accessible-chip">
                            <Sparkles size={12} /> {h.accessible} seats
                          </span>
                        </td>
                        <td>
                          <Badge tone="success">{h.status}</Badge>
                        </td>
                        <td>
                          <button
                            className="secondary inspect-btn"
                            onClick={() => {
                              setSelectedBuilding(h.building)
                              setSelectedHall(`${h.code} · ${h.floor}`)
                              setTab('grid')
                            }}
                          >
                            <Armchair size={13} /> View Layout
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SEATING LAYOUT & INSPECTOR */}
        {tab === 'grid' && (
          <div className="tab-content grid-content">
            <div className="seat-toolbar">
              <div className="venue-select">
                <label>
                  Building
                  <select
                    value={selectedBuilding}
                    onChange={e => {
                      setSelectedBuilding(e.target.value)
                      const matched = hallOptions[e.target.value]?.[0] || 'Hall 105 · Floor 1'
                      setSelectedHall(matched)
                    }}
                  >
                    {buildings.map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Hall & Floor
                  <select
                    value={selectedHall}
                    onChange={e => setSelectedHall(e.target.value)}
                  >
                    {(hallOptions[selectedBuilding] || ['Hall 105 · Floor 1']).map((h: string) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="zoom-tools">
                <span><ZoomIn size={15} /> {zoom}%</span>
                <button onClick={() => setZoom(z => Math.max(75, z - 10))}><Minus size={14} /></button>
                <button onClick={() => setZoom(z => Math.min(130, z + 10))}><Plus size={14} /></button>
                <button onClick={() => setZoom(100)}><RotateCcw size={14} /></button>
              </div>

              <div className="grid-fast-actions">
                <button className="secondary" onClick={handleAddRow}>
                  <PlusCircle size={15} /> Add Row ({String.fromCharCode(65 + activeRows.length)})
                </button>
              </div>
            </div>

            <div className="venue-seat-layout">
              <div className="seat-map-wrap">
                <div className="seat-map" style={{ transform: `scale(${zoom / 100})` }}>
                  <div className="stage">
                    <span>STAGE & PODIUM</span>
                  </div>
                  <div className="stage-glow" />

                  <div className="seat-column-numbers">
                    <i />
                    {Array.from({ length: 12 }, (_, i) => (
                      <span key={i}>{i + 1}</span>
                    ))}
                  </div>

                  {activeRows.map(row => (
                    <div className="seat-row" key={row}>
                      <b>{row}</b>
                      {Array.from({ length: 12 }, (_, i) => {
                        const id = `${row}${i + 1}`
                        const isBlocked = blockedSeatsState.has(id)
                        const owner = allocatedSeatsMap[id]
                        const isAccessible = accessibleSeats.has(id)
                        const isSelected = selectedSeatId === id

                        let stateClass = 'available'
                        if (isBlocked) stateClass = 'blocked'
                        else if (owner) stateClass = 'allocated'
                        if (isSelected) stateClass += ' selected'
                        if (isAccessible) stateClass += ' accessible-seat'

                        return (
                          <button
                            key={id}
                            className={`seat ${stateClass} ${i === 5 ? 'aisle-left' : ''}`}
                            onClick={() => setSelectedSeatId(id)}
                            title={`${id} · ${owner ? `Allocated: ${owner}` : isBlocked ? 'Blocked' : isAccessible ? 'Accessible' : 'Available'}`}
                          >
                            <Armchair />
                            {isAccessible && <span className="wheelchair-dot" />}
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>

                <div className="seat-legend">
                  <span><i className="available" /> Available</span>
                  <span><i className="selected" /> Selected</span>
                  <span><i className="allocated" /> Allocated</span>
                  <span><i className="blocked" /> Reserved / Blocked</span>
                  <span><i className="accessible-legend" /> Wheelchair Accessible</span>
                </div>
              </div>

              {/* SEAT INSPECTOR ASIDE */}
              <aside className="allocation-panel seat-inspector-aside">
                <div className="allocation-title">
                  <span><Armchair size={18} /></span>
                  <div>
                    <h3>Seat Inspector</h3>
                    <p>Live physical seat metadata and controls</p>
                  </div>
                </div>

                <div className={`selected-seat ${selectedSeatId ? 'active' : ''}`}>
                  <small>SELECTED SEAT POSITION</small>
                  {selectedSeatId ? (
                    <>
                      <strong>{selectedSeatId}</strong>
                      <span>{selectedBuilding} · {selectedHall}</span>
                      {accessibleSeats.has(selectedSeatId) && (
                        <span className="badge info mt-1"><Sparkles size={11} /> Wheelchair Designated</span>
                      )}
                    </>
                  ) : (
                    <>
                      <Armchair size={24} />
                      <span>Click any seat to inspect</span>
                    </>
                  )}
                </div>

                {selectedSeatId && (
                  <div className="inspector-actions">
                    <button
                      className={`secondary inspector-btn ${accessibleSeats.has(selectedSeatId) ? 'active-accessible' : ''}`}
                      onClick={() => handleToggleAccessible(selectedSeatId)}
                    >
                      <Sparkles size={14} />
                      {accessibleSeats.has(selectedSeatId) ? 'Remove Accessible Designation' : 'Mark Wheelchair Accessible'}
                    </button>

                    <button
                      className={`secondary inspector-btn ${blockedSeatsState.has(selectedSeatId) ? 'active-blocked' : ''}`}
                      onClick={() => handleToggleBlocked(selectedSeatId)}
                    >
                      <LockKeyhole size={14} />
                      {blockedSeatsState.has(selectedSeatId) ? 'Unblock Seat' : 'Reserve / Block Seat'}
                    </button>
                  </div>
                )}

                {/* ALLOCATION PROFILE IF ASSIGNED */}
                {selectedStudentInfo && (
                  <div className="inspector-student-card">
                    <small className="section-label">ALLOCATED CANDIDATE</small>
                    <div className="student-preview">
                      <span>{selectedStudentInfo.avatar}</span>
                      <div>
                        <strong>{selectedStudentInfo.name}</strong>
                        <small>{selectedStudentInfo.id}</small>
                        <em><Check size={10} /> Verified & Tag Issued</em>
                      </div>
                    </div>
                    <button
                      className="secondary deallocate-btn"
                      onClick={() => {
                        setAllocatedSeatsMap(prev => {
                          const next = { ...prev }
                          delete next[selectedSeatId]
                          return next
                        })
                        setNotice({ message: `Student assignment removed from seat ${selectedSeatId}.`, type: 'info' })
                      }}
                    >
                      <RotateCcw size={12} /> Deallocate Seat
                    </button>
                  </div>
                )}

                {/* HALL CAPACITY SUMMARY */}
                <div className="allocation-summary">
                  <div>
                    <span>Hall Seating Capacity</span>
                    <b>{activeRows.length * 12} Seats</b>
                  </div>
                  <div>
                    <span>Accessible Priority Seats</span>
                    <b className="text-blue">{accessibleSeats.size} Seats</b>
                  </div>
                  <div>
                    <span>Allocated Students</span>
                    <b className="text-green">{Object.keys(allocatedSeatsMap).length} Assigned</b>
                  </div>
                  <div>
                    <span>Reserved / Blocked</span>
                    <b>{blockedSeatsState.size} Blocked</b>
                  </div>
                </div>

                <div className="accessibility-compliance-note">
                  <Sparkles size={14} />
                  <span>Complies with UGC / ADA Convocation accessibility mandates (ground floor barrier-free egress).</span>
                </div>
              </aside>
            </div>
          </div>
        )}
      </section>

      {/* MODAL 1: ADD BUILDING */}
      {showAddBuildingModal && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <span className="modal-icon"><Building2 size={20} /></span>
                <div>
                  <h2>Add Campus Building</h2>
                  <p>Register a facility or academic block for convocation venues.</p>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setShowAddBuildingModal(false)}><X size={18} /></button>
            </div>

            <div className="refund-modal-body">
              <div className="form-field">
                <label>Building Code (e.g. EB, SB, MB)</label>
                <input
                  value={newBCode}
                  onChange={e => setNewBCode(e.target.value.toUpperCase())}
                  placeholder="e.g. EB"
                  maxLength={10}
                />
              </div>

              <div className="form-field">
                <label>Building Full Name</label>
                <input
                  value={newBName}
                  onChange={e => setNewBName(e.target.value)}
                  placeholder="e.g. Electrical Sciences Block"
                />
              </div>

              <div className="form-field">
                <label>Assign Departments</label>
                <div className="dept-checkbox-grid">
                  {['Computer Science', 'Electronics & Communication', 'Mechanical Engineering', 'Information Technology', 'Civil Engineering', 'Biotechnology'].map(d => {
                    const checked = newBDepts.includes(d)
                    return (
                      <label key={d} className="dept-check-label">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={e => {
                            if (e.target.checked) setNewBDepts(prev => [...prev, d])
                            else setNewBDepts(prev => prev.filter(x => x !== d))
                          }}
                        />
                        <span>{d}</span>
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setShowAddBuildingModal(false)}>Cancel</button>
              <button
                className="primary"
                onClick={handleCreateBuilding}
                disabled={!newBCode.trim() || !newBName.trim()}
              >
                <Check size={16} /> Create Building
              </button>
            </div>
          </section>
        </div>
      )}

      {/* MODAL 2: ADD HALL */}
      {showAddHallModal && (
        <div className="modal-backdrop">
          <section className="modal" role="dialog" aria-modal="true">
            <div className="modal-head">
              <div>
                <span className="modal-icon"><DoorOpen size={20} /></span>
                <div>
                  <h2>Create Convocation Hall</h2>
                  <p>Configure auditorium dimensions and generate seating rows.</p>
                </div>
              </div>
              <button className="icon-btn" onClick={() => setShowAddHallModal(false)}><X size={18} /></button>
            </div>

            <div className="refund-modal-body">
              <div className="form-field">
                <label>Parent Building</label>
                <select value={newHBuilding} onChange={e => setNewHBuilding(e.target.value)}>
                  {buildings.map(b => (
                    <option key={b.id} value={b.name}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label>Hall Code</label>
                  <input
                    value={newHCode}
                    onChange={e => setNewHCode(e.target.value.toUpperCase())}
                    placeholder="e.g. H-501"
                  />
                </div>
                <div className="form-field">
                  <label>Floor Label</label>
                  <select value={newHFloor} onChange={e => setNewHFloor(e.target.value)}>
                    <option>Ground Floor</option>
                    <option>Floor 1</option>
                    <option>Floor 2</option>
                    <option>Floor 3</option>
                    <option>Floor 4</option>
                    <option>Floor 5</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label>Hall / Auditorium Name</label>
                <input
                  value={newHName}
                  onChange={e => setNewHName(e.target.value)}
                  placeholder="e.g. APJ Abdul Kalam Auditorium"
                />
              </div>

              <div className="form-row-2">
                <div className="form-field">
                  <label>Initial Seating Rows (Rows A–{String.fromCharCode(64 + newHRows)})</label>
                  <input
                    type="number"
                    min="1"
                    max="14"
                    value={newHRows}
                    onChange={e => setNewHRows(Number(e.target.value))}
                  />
                </div>
                <div className="form-field">
                  <label>Seats Per Row</label>
                  <input
                    type="number"
                    min="4"
                    max="24"
                    value={newHSeatsPerRow}
                    onChange={e => setNewHSeatsPerRow(Number(e.target.value))}
                  />
                </div>
              </div>

              <div className="hall-calc-pill">
                <span>Calculated Initial Capacity:</span>
                <strong>{newHRows * newHSeatsPerRow} Seats</strong>
                <small>(Row A automatically marked accessible)</small>
              </div>
            </div>

            <div className="modal-actions">
              <button className="secondary" onClick={() => setShowAddHallModal(false)}>Cancel</button>
              <button
                className="primary"
                onClick={handleCreateHall}
                disabled={!newHCode.trim() || !newHName.trim()}
              >
                <Check size={16} /> Create Hall & Generate Grid
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

export default VenuesPage
