import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  PackageCheck,
  RotateCcw,
  Search,
  UserRoundCheck,
  Users,
} from 'lucide-react'
import { students } from '../../data/mockData'
import {
  BUNDLE_STAFF_OPTIONS,
  buildCertificateBundleGroups,
  createCertificateBundleRoster,
  readBundleAssignments,
  saveBundleAssignments,
} from '../../data/bundleAssignments'

const bundleStudents = createCertificateBundleRoster(students, 10)
const bundleGroups = buildCertificateBundleGroups(bundleStudents)

interface SearchableOption {
  value: string
  label: string
  disabled?: boolean
  meta?: string
}

interface SearchableSelectProps {
  value: string
  options: SearchableOption[]
  placeholder: string
  onChange: (value: string) => void
  inputRef?: RefObject<HTMLInputElement | null>
}

function SearchableSelect({ value, options, placeholder, onChange, inputRef }: SearchableSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const rootRef = useRef<HTMLDivElement | null>(null)
  const localInputRef = useRef<HTMLInputElement | null>(null)
  const selectedOption = options.find((option) => option.value === value)
  const normalizedSearch = search.trim().toLowerCase()
  const filteredOptions = options.filter((option) =>
    !normalizedSearch || `${option.label} ${option.meta || ''}`.toLowerCase().includes(normalizedSearch),
  )
  const firstEnabledOption = filteredOptions.find((option) => !option.disabled)

  useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('pointerdown', handleOutsideClick)
    return () => document.removeEventListener('pointerdown', handleOutsideClick)
  }, [])

  const assignInputRef = (node: HTMLInputElement | null) => {
    localInputRef.current = node
    if (inputRef) inputRef.current = node
  }

  const selectOption = (option: SearchableOption) => {
    if (option.disabled) return
    onChange(option.value)
    setOpen(false)
    setSearch('')
  }

  return (
    <div className={`searchable-select ${open ? 'open' : ''}`} ref={rootRef}>
      <Search className="searchable-select-search" size={17} aria-hidden="true" />
      <input
        ref={assignInputRef}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        value={open ? search : selectedOption?.label || ''}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true)
          setSearch('')
        }}
        onClick={() => setOpen(true)}
        onChange={(event) => {
          setSearch(event.target.value)
          setOpen(true)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && firstEnabledOption) {
            event.preventDefault()
            selectOption(firstEnabledOption)
          } else if (event.key === 'Escape') {
            setOpen(false)
            setSearch('')
            localInputRef.current?.blur()
          }
        }}
      />
      <button
        type="button"
        className="searchable-select-toggle"
        aria-label={open ? 'Close options' : 'Open options'}
        onClick={() => {
          setOpen((current) => !current)
          localInputRef.current?.focus()
        }}
      >
        <ChevronDown size={18} />
      </button>
      {open && (
        <div className="searchable-select-menu" role="listbox">
          {filteredOptions.length > 0 ? filteredOptions.map((option) => (
            <button
              type="button"
              role="option"
              aria-selected={option.value === value}
              disabled={option.disabled}
              className={option.value === value ? 'selected' : ''}
              key={option.value}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectOption(option)}
            >
              <span>{option.label}</span>
              {option.meta && <small>{option.meta}</small>}
            </button>
          )) : <p>No matching options</p>}
        </div>
      )}
    </div>
  )
}

export function BundleAssignmentPage() {
  const [bundleId, setBundleId] = useState('')
  const [staffName, setStaffName] = useState('')
  const [assignments, setAssignments] = useState<Record<string, string>>(
    () => readBundleAssignments(),
  )
  const [notification, setNotification] = useState('')
  const assignmentFormRef = useRef<HTMLElement | null>(null)
  const staffSelectRef = useRef<HTMLInputElement | null>(null)

  const selectedBundle = bundleGroups.find((bundle) => bundle.id === bundleId)
  const assignedCount = bundleGroups.filter((bundle) => assignments[bundle.id]).length

  const bundleOptions = useMemo<SearchableOption[]>(() => bundleGroups.map((bundle) => {
    const assignedStaff = assignments[bundle.id]
    return {
      value: bundle.id,
      label: bundle.id,
      meta: assignedStaff
        ? `Assigned to ${assignedStaff}`
        : `${bundle.students.length} students`,
      disabled: Boolean(assignedStaff),
    }
  }), [assignments])

  const staffOptions = useMemo<SearchableOption[]>(() =>
    BUNDLE_STAFF_OPTIONS.map((staff) => ({ value: staff, label: staff })),
  [])

  const staffBundleCounts = useMemo(() => {
    return Object.values(assignments).reduce<Record<string, number>>((counts, staff) => {
      counts[staff] = (counts[staff] || 0) + 1
      return counts
    }, {})
  }, [assignments])

  const handleAssign = () => {
    if (!bundleId || !staffName) return
    if (assignments[bundleId]) {
      setNotification(`${bundleId} is already assigned. Unassign it before selecting it again.`)
      return
    }
    const nextAssignments = { ...assignments, [bundleId]: staffName }
    setAssignments(nextAssignments)
    saveBundleAssignments(nextAssignments)
    setNotification(`${bundleId} assigned to ${staffName}.`)
    setBundleId('')
  }

  const handleUnassign = (id: string) => {
    const nextAssignments = { ...assignments }
    delete nextAssignments[id]
    setAssignments(nextAssignments)
    saveBundleAssignments(nextAssignments)
    setNotification(`${id} is now unassigned.`)
  }

  const handlePrepareAssignment = (id: string) => {
    setBundleId(id)
    setNotification('')
    window.requestAnimationFrame(() => {
      assignmentFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      staffSelectRef.current?.focus({ preventScroll: true })
    })
  }

  return (
    <div className="page bundle-assignment-page">
      <header className="welcome">
        <div>
          <p className="bundle-assignment-eyebrow">CONVOCATION OPERATIONS</p>
          <h2>Assign Bundle ID</h2>
          <p>Assign certificate bundles of 10–13 students to responsible faculty or staff.</p>
        </div>
      </header>

      <section className="bundle-assignment-metrics">
        <article><span><PackageCheck /></span><div><small>Total Bundles</small><strong>{bundleGroups.length}</strong></div></article>
        <article><span><Users /></span><div><small>Students Bundled</small><strong>{bundleStudents.length}</strong></div></article>
        <article><span><UserRoundCheck /></span><div><small>Bundles Assigned</small><strong>{assignedCount}</strong></div></article>
      </section>

      {notification && (
        <div className="bundle-assignment-notice">
          <CheckCircle2 size={17} />
          <span>{notification}</span>
          <button type="button" onClick={() => setNotification('')}>Dismiss</button>
        </div>
      )}

      <section className="panel bundle-assignment-form-panel" ref={assignmentFormRef}>
        <div className="bundle-assignment-form-heading">
          <h3>Bundle Assignment</h3>
          <p>The same staff member can be responsible for more than one Bundle ID.</p>
        </div>
        <div className="bundle-assignment-form">
          <label>
            <span>Bundle ID</span>
            <SearchableSelect value={bundleId} options={bundleOptions} placeholder="Type to search Bundle ID" onChange={setBundleId} />
          </label>
          <label>
            <span>Assign to Staff</span>
            <SearchableSelect inputRef={staffSelectRef} value={staffName} options={staffOptions} placeholder="Type to search staff / faculty" onChange={setStaffName} />
          </label>
          <button type="button" className="primary" disabled={!bundleId || !staffName || Boolean(assignments[bundleId])} onClick={handleAssign}>
            <UserRoundCheck size={17} /> Assign Bundle
          </button>
        </div>
        {selectedBundle && (
          <div className="bundle-selection-preview">
            <PackageCheck size={18} />
            <div>
              <strong>{selectedBundle.id}</strong>
              <span>{selectedBundle.students.length} students · {selectedBundle.students[0]?.name} to {selectedBundle.students.at(-1)?.name}</span>
            </div>
          </div>
        )}
      </section>

      <section className="panel table-panel bundle-assignment-table-panel">
        <div className="bundle-assignment-table-heading">
          <div><h3>Bundle Allocation</h3><p>Each bundle contains between 10 and 13 students.</p></div>
          <strong>{bundleGroups.length} bundles</strong>
        </div>
        <div className="table-scroll">
          <table className="bundle-allocation-table">
            <thead><tr><th>S.No.</th><th>Bundle ID</th><th>Assigned Staff</th><th>Student Count</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {bundleGroups.map((bundle, index) => {
                const assignedStaff = assignments[bundle.id]
                const staffBundleCount = assignedStaff ? staffBundleCounts[assignedStaff] : 0
                return (
                  <tr key={bundle.id}>
                    <td data-label="S.No.">{index + 1}</td>
                    <td data-label="Bundle ID"><span className="bundle-assignment-id"><PackageCheck size={14} />{bundle.id}</span></td>
                    <td data-label="Assigned Staff">
                      {assignedStaff ? (
                        <div className="bundle-assigned-staff"><strong>{assignedStaff}</strong>{staffBundleCount > 1 && <small>{staffBundleCount} bundles assigned</small>}</div>
                      ) : <span className="muted">Not assigned</span>}
                    </td>
                    <td data-label="Student Count"><strong>{bundle.students.length}</strong></td>
                    <td data-label="Status"><span className={assignedStaff ? 'bundle-status assigned' : 'bundle-status unassigned'}>{assignedStaff ? 'Assigned' : 'Unassigned'}</span></td>
                    <td data-label="Action">{assignedStaff ? <button type="button" className="bundle-unassign-button" onClick={() => handleUnassign(bundle.id)}><RotateCcw size={14} /> Unassign</button> : <button type="button" className="bundle-assign-row-button" onClick={() => handlePrepareAssignment(bundle.id)}>Assign</button>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default BundleAssignmentPage
