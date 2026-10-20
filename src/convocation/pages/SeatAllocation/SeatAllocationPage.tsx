import { useState } from 'react'
import {
  AlertTriangle,
  Armchair,
  Check,
  CircleCheck,
  Download,
  LockKeyhole,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  TicketCheck,
  X,
  ZoomIn,
} from 'lucide-react'
import {
  blockedSeats,
  buildingOptions,
  hallOptions,
  seatRows,
  seededAllocations,
  students,
} from '../../data/mockData'
import { exportToCSV } from '../../utils'

export function SeatAllocationPage() {
  const [department, setDepartment] = useState('Computer Science')
  const [building, setBuilding] = useState('University Building')
  const [hall, setHall] = useState('Hall 201 · Floor 2')
  const [selected, setSelected] = useState<string | null>(null)
  const [zoom, setZoom] = useState(100)
  const [student, setStudent] = useState('')
  const [allocated, setAllocated] = useState<Record<string, string>>(seededAllocations)
  const [notice, setNotice] = useState('')

  const changeDepartment = (value: string) => {
    setDepartment(value)
    const next = buildingOptions[value][0]
    setBuilding(next)
    setHall(hallOptions[next][0])
    setSelected(null)
    setNotice('')
  }

  const changeBuilding = (value: string) => {
    setBuilding(value)
    setHall(hallOptions[value][0])
    setSelected(null)
    setNotice('')
  }

  const available = 96 - blockedSeats.size - Object.keys(allocated).length

  const confirm = () => {
    if (!selected || !student) return
    const existing = Object.entries(allocated).find(([, owner]) => owner === student)
    if (existing) {
      setNotice(`${student} is already assigned to seat ${existing[0]}.`)
      return
    }
    if (allocated[selected]) {
      setNotice(`Seat ${selected} was just allocated. Choose another seat.`)
      setSelected(null)
      return
    }
    setAllocated((current) => ({ ...current, [selected]: student }))
    setNotice(`${student} successfully allocated to ${selected}, ${hall}.`)
    setStudent('')
    setSelected(null)
  }

  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Seat ID',
      'Row',
      'Seat Number',
      'Department',
      'Building',
      'Hall',
      'Status',
      'Allocated Student',
    ]
    const rows: (string | number)[][] = []
    let sNo = 1
    seatRows.forEach(row => {
      for (let col = 1; col <= 12; col++) {
        const seatId = `${row}${col}`
        const isBlocked = blockedSeats.has(seatId)
        const studentName = allocated[seatId]
        const status = isBlocked ? 'Blocked' : studentName ? 'Allocated' : 'Available'
        rows.push([
          sNo++,
          seatId,
          `Row ${row}`,
          col,
          department,
          building,
          hall,
          status,
          studentName || '—',
        ])
      }
    })
    exportToCSV(`srm_seat_allocations_${department.toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows)
  }

  return (
    <div className="page seat-page">
      <section className="welcome">
        <div>
          <span className="section-kicker">CAMPUS TRUST · CONVOCATION 2026</span>
          <h2>Seat Allocation</h2>
          <p>Allocate eligible students without duplicating a seat or assignment.</p>
        </div>
        <div className="welcome-actions">
          <button className="secondary export-btn" type="button" onClick={handleExportCSV}>
            <Download size={16} />
            Export CSV
          </button>
          <button className="primary" type="button">
            <TicketCheck />
            Auto allocate seats
          </button>
        </div>
      </section>

      <section className="seat-metrics">
        <article>
          <span className="metric-icon allocated">
            <TicketCheck />
          </span>
          <p>
            <small>Allocated</small>
            <strong>3,986</strong>
            <em>79.7% of students</em>
          </p>
        </article>
        <article>
          <span className="metric-icon available">
            <Armchair />
          </span>
          <p>
            <small>Available in this hall</small>
            <strong>{available}</strong>
            <em>of 96 total seats</em>
          </p>
        </article>
        <article>
          <span className="metric-icon blocked">
            <LockKeyhole />
          </span>
          <p>
            <small>Blocked seats</small>
            <strong>{blockedSeats.size}</strong>
            <em>Accessibility & reserved</em>
          </p>
        </article>
      </section>

      <section className="seat-workspace panel">
        <div className="seat-toolbar">
          <div className="venue-select">
            <label>
              Department
              <select value={department} onChange={(e) => changeDepartment(e.target.value)}>
                {Object.keys(buildingOptions).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </label>
            <label>
              Building
              <select value={building} onChange={(e) => changeBuilding(e.target.value)}>
                {buildingOptions[department].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              Hall & floor
              <select
                value={hall}
                onChange={(e) => {
                  setHall(e.target.value)
                  setSelected(null)
                }}
              >
                {hallOptions[building].map((h) => (
                  <option key={h}>{h}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="zoom-tools">
            <span>
              <ZoomIn /> {zoom}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.max(75, z - 10))}
              type="button"
              aria-label="Zoom out"
            >
              <Minus />
            </button>
            <button
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              type="button"
              aria-label="Zoom in"
            >
              <Plus />
            </button>
            <button onClick={() => setZoom(100)} type="button" aria-label="Reset zoom">
              <RotateCcw />
            </button>
          </div>
        </div>

        {notice && (
          <div className={`allocation-notice ${notice.includes('successfully') ? 'success' : 'error'}`}>
            {notice.includes('successfully') ? <CircleCheck /> : <AlertTriangle />}
            <span>{notice}</span>
            <button onClick={() => setNotice('')} aria-label="Dismiss notice" type="button">
              <X />
            </button>
          </div>
        )}

        <div className="seat-layout">
          <div className="seat-map-wrap">
            <div className="seat-map" style={{ transform: `scale(${zoom / 100})` }}>
              <div className="stage">
                <span>STAGE</span>
              </div>
              <div className="stage-glow" />
              <div className="seat-column-numbers">
                <i />
                {Array.from({ length: 12 }, (_, i) => (
                  <span key={i}>{i + 1}</span>
                ))}
              </div>
              {seatRows.map((row) => (
                <div className="seat-row" key={row}>
                  <b>{row}</b>
                  {Array.from({ length: 12 }, (_, i) => {
                    const id = `${row}${i + 1}`
                    const isBlocked = blockedSeats.has(id)
                    const owner = allocated[id]
                    const isSelected = selected === id
                    const state = isBlocked
                      ? 'blocked'
                      : owner
                      ? 'allocated'
                      : isSelected
                      ? 'selected'
                      : 'available'
                    return (
                      <button
                        key={id}
                        className={`seat ${state} ${i === 5 ? 'aisle-left' : ''}`}
                        disabled={isBlocked || !!owner}
                        onClick={() => {
                          setSelected((current) => (current === id ? null : id))
                          setNotice('')
                        }}
                        title={owner ? `${id} · ${owner}` : isBlocked ? `${id} · Blocked` : id}
                        type="button"
                      >
                        <Armchair />
                        <span>{i + 1}</span>
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
            <div className="seat-legend">
              <span>
                <i className="available" />
                Available
              </span>
              <span>
                <i className="selected" />
                Selected
              </span>
              <span>
                <i className="allocated" />
                Allocated
              </span>
              <span>
                <i className="blocked" />
                Blocked
              </span>
            </div>
          </div>

          <aside className="allocation-panel">
            <div className="allocation-title">
              <span>
                <MapPin />
              </span>
              <div>
                <h3>Assign a seat</h3>
                <p>Select an available seat from the layout.</p>
              </div>
            </div>

            <div className={`selected-seat ${selected ? 'active' : ''}`}>
              <small>SELECTED SEAT</small>
              {selected ? (
                <>
                  <strong>{selected}</strong>
                  <span>
                    {building} · {hall}
                  </span>
                </>
              ) : (
                <>
                  <Armchair />
                  <span>No seat selected</span>
                </>
              )}
            </div>

            <label className="student-select">
              Eligible student
              <select
                value={student}
                onChange={(e) => {
                  setStudent(e.target.value)
                  setNotice('')
                }}
              >
                <option value="">Choose a student</option>
                {students
                  .filter((s) => s.payment === 'Paid' && s.verification === 'Verified')
                  .map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name} · {s.id}
                    </option>
                  ))}
              </select>
            </label>

            {student && (
              <div className="student-preview">
                <span>{students.find((s) => s.name === student)?.avatar}</span>
                <div>
                  <strong>{student}</strong>
                  <small>{students.find((s) => s.name === student)?.id}</small>
                  <em>
                    <Check />
                    Eligible
                  </em>
                </div>
              </div>
            )}

            <div className="allocation-summary">
              <div>
                <span>Department</span>
                <b>{department}</b>
              </div>
              <div>
                <span>Building</span>
                <b>{building}</b>
              </div>
              <div>
                <span>Hall / floor</span>
                <b>{hall}</b>
              </div>
            </div>

            <button
              className="primary confirm-seat"
              disabled={!selected || !student}
              onClick={confirm}
              type="button"
            >
              <Check />
              Confirm allocation
            </button>
            <p className="duplicate-note">
              <LockKeyhole />
              A student and seat can each be allocated only once.
            </p>
          </aside>
        </div>
      </section>
    </div>
  )
}

export default SeatAllocationPage
