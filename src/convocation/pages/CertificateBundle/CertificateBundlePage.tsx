import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Award,
  CheckCircle2,
  Download,
  GraduationCap,
  MoreHorizontal,
  Package,
  QrCode,
  ScanFace,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import type { Student } from '../../types'
import { ConvocationDetailDrawer } from '../../components/common'
import { exportToCSV, formatSeatNumber } from '../../utils'

interface CertificateBundlePageProps {
  query: string
  levelFilter: string
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

// Sample faculty coordinators by program
const facultyMap: Record<string, string[]> = {
  BCA: ['Dr. Ramesh Kumar (HOD BCA)', 'Prof. S. Meenakshi', 'Dr. P. Suresh'],
  BBA: ['Dr. K. Balaji (Dean Mgmt)', 'Prof. Preethi Sundar', 'Dr. M. Mohan'],
  MCA: ['Dr. Anitha Selvan (HOD MCA)', 'Prof. Rajesh V.', 'Dr. C. Kavitha'],
  MBA: ['Dr. G. Venkataraman (Dean MBA)', 'Prof. Deepa Nair', 'Dr. S. Alok'],
}

export function CertificateBundlePage({
  query,
  levelFilter,
  courseFilter,
  durationFilter,
  statusFilter,
  onNavigateToVerification,
}: CertificateBundlePageProps) {
  const navigate = useNavigate()

  const handleFaceVerification = () => {
    if (onNavigateToVerification) {
      onNavigateToVerification()
      return
    }
    try {
      navigate('/admin/dashboard/convocation/verification')
    } catch {
      window.location.href = '/admin/dashboard/convocation/verification'
    }
  }

  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null)
  // Enhanced students with bundleId and facultyAssigned
  const [students, setStudents] = useState<Student[]>(() => {
    return initialStudents.map((s, idx) => {
      const prog = s.program || s.department || 'BCA'
      const facultyList = facultyMap[prog] || facultyMap.BCA
      const faculty = facultyList[idx % facultyList.length]
      const bundleNum = String(Math.floor(idx / 5) + 1).padStart(3, '0')
      const bId = `BND-${prog}-${bundleNum}`

      return {
        ...s,
        bundleId: s.bundleId || bId,
        facultyAssigned: s.facultyAssigned || faculty,
        degreeMode: s.degreeMode || 'In-Person',
        convocationRegistered: s.convocationRegistered || 'Yes',
      }
    })
  })

  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [scanQuery, setScanQuery] = useState('')

  // Filter students based on header controls
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const q = query.trim().toLowerCase()
      const searchMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        (s.registrationNumber || s.id).toLowerCase().includes(q) ||
        (s.program || s.department).toLowerCase().includes(q) ||
        (s.bundleId || '').toLowerCase().includes(q) ||
        (s.facultyAssigned || '').toLowerCase().includes(q) ||
        (s.seatNumber || s.seat).toLowerCase().includes(q)

      const levelMatch = levelFilter === 'All' || s.level === levelFilter
      const courseMatch =
        courseFilter === 'All' ||
        (s.onlineCourse || s.department) === courseFilter ||
        (s.program || s.department) === courseFilter

      const durationMatch = durationFilter === 'All' || s.duration === durationFilter

      let statusMatch = true
      if (statusFilter === 'In-Person') {
        statusMatch = s.degreeMode === 'In-Person'
      } else if (statusFilter === 'Online') {
        statusMatch = s.degreeMode === 'Online'
      } else if (statusFilter === 'DegreeRegistered') {
        statusMatch = s.degreeRegistered === 'Yes'
      } else if (statusFilter === 'DegreePending') {
        statusMatch = s.degreeRegistered === 'No'
      } else if (statusFilter === 'GownPaid') {
        statusMatch = s.convocationGownPaid === 'Yes'
      } else if (statusFilter === 'GownPending') {
        statusMatch = s.convocationGownPaid === 'No'
      }

      return searchMatch && levelMatch && courseMatch && durationMatch && statusMatch
    })
  }, [students, query, levelFilter, courseFilter, durationFilter, statusFilter])

  // Toggle Handover Verification
  const toggleHandover = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === id) {
          const next = s.bundleStatus === 'Handed Over' ? 'Pending' : 'Handed Over'
          setNotification(
            next === 'Handed Over'
              ? `Certificate Bundle ${s.bundleId} verified & handed over to ${s.name} by ${s.facultyAssigned}`
              : `Handover status reset to Pending for ${s.name}`
          )
          return {
            ...s,
            bundleStatus: next,
          }
        }
        return s
      })
    )
  }

  // Export CSV matching user spreadsheet columns
  const handleExportCSV = () => {
    const headers = [
      'S.No.',
      'Degree',
      'Program',
      'Registration Number',
      'Name',
      'Degree online / In-Person',
      'Convocation Registered',
      'Bundle ID',
      'Faculty Assigned',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.level || 'UG',
      s.program || s.department,
      s.registrationNumber || s.id,
      s.name,
      s.degreeMode === 'In-Person' ? 'In-Person ( only)' : (s.degreeMode || 'In-Person'),
      s.convocationRegistered || 'Yes',
      s.bundleId || 'BND-001',
      s.facultyAssigned || 'Dr. Faculty',
    ])

    exportToCSV(`srm_certificate_bundles_${Date.now()}`, headers, rows)
  }

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [filteredStudents])

  // Key KPI Metrics
  const totalStudents = students.length
  const inPersonAttendees = students.filter((s) => s.degreeMode === 'In-Person').length
  const uniqueBundles = new Set(students.map((s) => s.bundleId).filter(Boolean)).size
  const uniqueFaculties = new Set(students.map((s) => s.facultyAssigned).filter(Boolean)).size

  // Scanner search filtering
  const scannedStudents = useMemo(() => {
    if (!scanQuery.trim()) return []
    const q = scanQuery.trim().toLowerCase()
    return students.filter(
      (s) =>
        (s.registrationNumber || s.id).toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        (s.bundleId || '').toLowerCase().includes(q)
    )
  }, [students, scanQuery])

  return (
    <div className="page reg-desk-page">
      {/* Welcome & Actions */}
      <section className="welcome">
        <div>
          <h2>Certificate Bundle</h2>
          <p>
            Convocation 2026 Degree Certificates & Robe Bundles · Batch Packaging, Faculty
            Assignment & Hall Handover
          </p>
        </div>
        <div className="welcome-actions">
          <button className="secondary" onClick={handleExportCSV} type="button">
            <Download size={15} />
            Export CSV
          </button>
          <button
            className="primary"
            onClick={() => {
              setScannerOpen(true)
              setScanQuery('')
            }}
            type="button"
          >
            <QrCode size={15} />
            Scan QR / Lookup Bundle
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

      {/* KPI Cards Row */}
      <section className="reg-metrics-grid">
        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon available">
            <GraduationCap size={18} />
          </span>
          <p>
            <small>Total Degree Certificates</small>
            <strong>{totalStudents}</strong>
            <em>Printed & Sealed</em>
          </p>
        </article>

        <article className="student-metric-card single-row blue-card">
          <span className="metric-icon allocated">
            <Users size={18} />
          </span>
          <p>
            <small>In-Person Presentees</small>
            <strong>{inPersonAttendees}</strong>
            <em>Confirmed Attendees</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon purple-box">
            <Package size={18} />
          </span>
          <p>
            <small>Active Bundle Batches</small>
            <strong>{uniqueBundles}</strong>
            <em>Assigned to Desks</em>
          </p>
        </article>

        <article className="student-metric-card single-row peach-card">
          <span className="metric-icon warning-box">
            <UserCheck size={18} />
          </span>
          <p>
            <small>Faculty Coordinators</small>
            <strong>{uniqueFaculties}</strong>
            <em>Assigned for Handover</em>
          </p>
        </article>
      </section>

      {/* Live Toast Notification */}
      {notification && (
        <div className="reg-toast-alert">
          <CheckCircle2 size={16} className="text-green" />
          <span>{notification}</span>
          <button onClick={() => setNotification(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {/* Certificate Bundle Table matching uploaded image */}
      <section className="panel table-panel">
        <div className="table-header-bar">
          <div className="table-header-info">
            <span className="live-count-pill">{filteredStudents.length} Students Listed</span>
            {(query ||
              (levelFilter && levelFilter !== 'All') ||
              (courseFilter && courseFilter !== 'All') ||
              (durationFilter && durationFilter !== 'All') ||
              (statusFilter && statusFilter !== 'All')) && (
              <span className="filter-active-indicator">
                Filters active: {[
                  query ? `Search: "${query}"` : null,
                  levelFilter && levelFilter !== 'All' ? `Level: ${levelFilter}` : null,
                  courseFilter && courseFilter !== 'All' ? `Program: ${courseFilter}` : null,
                  durationFilter && durationFilter !== 'All' ? `Duration: ${durationFilter}` : null,
                  statusFilter && statusFilter !== 'All' ? `Status: ${statusFilter}` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            )}
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th className="sno-th">S.No.</th>
                {/* Columns exactly matching user uploaded screenshot */}
                <th className="degree-th">Degree</th>
                <th>Program</th>
                <th>Registration Numer</th>
                <th>Name</th>
                <th>Degree online / In-Preson</th>
                <th>Convation Registred</th>
                <th>Bundle ID</th>
                <th>Faculty assigned</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s, idx) => {
                return (
                  <tr key={s.id}>
                    {/* S.No */}
                    <td className="sno-td">
                      <span className="table-sno">{idx + 1}</span>
                    </td>

                    {/* 1. Degree */}
                    <td>
                      <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>
                        {s.level || 'UG'}
                      </span>
                    </td>

                    {/* 2. Program */}
                    <td>
                      <span className="table-course-badge">{s.program || s.department}</span>
                    </td>

                    {/* 3. Registration Numer */}
                    <td>
                      <span className="table-reg-num">{s.registrationNumber || s.id}</span>
                    </td>

                    {/* 4. Name */}
                    <td>
                      <strong className="table-student-name">{s.name}</strong>
                    </td>

                    {/* 5. Degree online / In-Preson */}
                    <td>
                      <span
                        className={
                          s.degreeMode === 'In-Person'
                            ? 'table-badge-inperson'
                            : 'table-badge-online'
                        }
                      >
                        {s.degreeMode === 'In-Person'
                          ? 'In-Person ( only)'
                          : s.degreeMode || 'In-Person'}
                      </span>
                    </td>

                    {/* 6. Convation Registred */}
                    <td>
                      <span
                        className={
                          s.convocationRegistered === 'Yes'
                            ? 'table-badge-yes'
                            : 'table-badge-no-text-red'
                        }
                      >
                        {s.convocationRegistered || 'Yes'}
                      </span>
                    </td>

                    {/* 7. Bundle ID */}
                    <td>
                      {s.bundleId ? (
                        <span className="table-bundle-pill">
                          <Package size={12} /> {s.bundleId}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>

                    {/* 8. Faculty assigned */}
                    <td>
                      <span className="table-faculty-cell">{s.facultyAssigned}</span>
                    </td>

                    {/* 9. Action */}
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
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Quick QR / Barcode Scanner Modal */}
      {scannerOpen && (
        <div className="modal-backdrop">
          <div className="reg-scanner-modal">
            <div className="modal-header">
              <div className="modal-title-group">
                <Award size={20} className="text-blue" />
                <h3>Quick Certificate Bundle Lookup</h3>
              </div>
              <button
                className="close-modal-btn"
                onClick={() => setScannerOpen(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="modal-content">
              <div className="scanner-search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Scan barcode or type Registration Number (e.g. RA2211003010198) or Bundle ID..."
                  value={scanQuery}
                  onChange={(e) => setScanQuery(e.target.value)}
                  autoFocus
                />
                {scanQuery && (
                  <button className="clear-scan-btn" onClick={() => setScanQuery('')}>
                    <X size={14} />
                  </button>
                )}
              </div>

              {scanQuery && scannedStudents.length === 0 && (
                <div className="scanner-no-results">
                  <p>No bundle found matching "{scanQuery}"</p>
                </div>
              )}

              {scannedStudents.length > 0 && (
                <div className="scanner-results-list">
                  {scannedStudents.map((s) => {
                    const isHandedOver = s.bundleStatus === 'Handed Over'

                    return (
                      <div key={s.id} className="scanner-card">
                        <div className="scanner-card-left">
                          <h4>{s.name}</h4>
                          <span className="scanner-reg-badge">{s.registrationNumber || s.id}</span>
                          <span className="scanner-dept-badge">{s.program || s.department}</span>
                          <span className="scanner-seat-badge">
                            Seat: {formatSeatNumber(s.seatNumber || s.seat)}
                          </span>
                        </div>

                        <div className="scanner-card-right">
                          <div className="scanner-status-indicators">
                            <span className="pill-indicator active-green">
                              Bundle: {s.bundleId}
                            </span>
                            <span className="pill-indicator">
                              Faculty: {s.facultyAssigned}
                            </span>
                          </div>

                          <div className="scanner-action-buttons">
                            <button
                              className={`modal-action-btn ${isHandedOver ? '' : 'primary'}`}
                              onClick={() => toggleHandover(s.id)}
                            >
                              <Award size={14} />
                              {isHandedOver ? 'Revoke Handover' : 'Mark Handed Over'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConvocationDetailDrawer
        open={Boolean(selectedStudent)}
        onClose={() => setSelectedStudent(null)}
        student={selectedStudent}
      />
    </div>
  )
}

export default CertificateBundlePage
