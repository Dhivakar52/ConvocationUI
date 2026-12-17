import { useCallback, useState, useMemo, useEffect } from 'react'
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
  UserCheck,
  UserRoundCheck,
  Users,
  X,
} from 'lucide-react'
import { students as initialStudents } from '../../data/mockData'
import {
  buildCertificateBundleGroups,
  createCertificateBundleRoster,
  readBundleAssignments,
} from '../../data/bundleAssignments'
import type { Student } from '../../types'
import {
  ConvocationDetailDrawer,
  RegistrationNumberButton,
  ConvocationTablePagination,
  QRScannerCamera,
  QRStudentApprovalCard,
  useConvocationPagination,
  useConvocationStudentTable,
} from '../../components/common'
import { exportToCSV } from '../../utils'

interface CertificateBundlePageProps {
  query: string
  levelFilter: string
  degreeFilterId?: number | null
  courseFilter: string
  durationFilter: string
  statusFilter: string
  onNavigateToVerification?: () => void
}

const DEFAULT_PAGE_SIZE = 10
const certificateBundleStudents = createCertificateBundleRoster(initialStudents, 10)
const certificateBundleGroups = buildCertificateBundleGroups(certificateBundleStudents)
const bundleIdByStudentId = new Map(
  certificateBundleGroups.flatMap((bundle) =>
    bundle.students.map((student) => [student.id, bundle.id] as const),
  ),
)

const certificateFallbackStudents: Student[] = certificateBundleStudents.map((student) => {
  return {
    ...student,
    bundleId: bundleIdByStudentId.get(student.id),
    facultyAssigned: undefined,
    degreeMode: student.degreeMode || 'In-Person',
    convocationRegistered: student.convocationRegistered || 'Yes',
  }
})

export function CertificateBundlePage({
  query,
  levelFilter,
  degreeFilterId = null,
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
  const {
    students,
    setStudents,
    isLoading: isLoadingStudents,
    loadError: studentLoadError,
  } = useConvocationStudentTable(certificateFallbackStudents, query, degreeFilterId)

  const [notification, setNotification] = useState<string | null>(null)
  const [scannerOpen, setScannerOpen] = useState(false)
  const [hasQrDetected, setHasQrDetected] = useState(false)

  useEffect(() => {
    const applyBundleAssignments = () => {
      const savedAssignments = readBundleAssignments()
      setStudents((currentStudents) => {
        let changed = false
        const restoredStudents = currentStudents.map((student) => {
          const savedFaculty = student.bundleId ? savedAssignments[student.bundleId] : undefined
          if (savedFaculty === student.facultyAssigned) return student
          changed = true
          return { ...student, facultyAssigned: savedFaculty }
        })
        return changed ? restoredStudents : currentStudents
      })

      setSelectedStudent((currentStudent) => {
        if (!currentStudent) return currentStudent
        const savedFaculty = currentStudent.bundleId
          ? savedAssignments[currentStudent.bundleId]
          : undefined
        return savedFaculty === currentStudent.facultyAssigned
          ? currentStudent
          : { ...currentStudent, facultyAssigned: savedFaculty }
      })
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'convocation-certificate-bundle-assignments-v2') {
        applyBundleAssignments()
      }
    }

    applyBundleAssignments()
    window.addEventListener('convocation-bundle-assignments-updated', applyBundleAssignments)
    window.addEventListener('storage', handleStorage)

    return () => {
      window.removeEventListener('convocation-bundle-assignments-updated', applyBundleAssignments)
      window.removeEventListener('storage', handleStorage)
    }
  }, [setStudents])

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

      const levelMatch =
        levelFilter === 'All' || s.degree === levelFilter || s.level === levelFilter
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

  const {
    currentPage,
    pageSize,
    paginatedItems: paginatedStudents,
    setCurrentPage,
    setPageSize,
  } = useConvocationPagination(
      filteredStudents,
      DEFAULT_PAGE_SIZE,
      [query, levelFilter, courseFilter, durationFilter, statusFilter].join('|'),
    )

  const approveHandover = (id: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s
        setNotification(`Certificate bundle ${s.bundleId} handed over successfully to ${s.name}.`)
        return { ...s, bundleStatus: 'Handed Over' }
      })
    )
  }

  // Export CSV matching user spreadsheet columns
  const handleExportCSV = useCallback(() => {
    const headers = [
      'S.No.',
      'Degree',
      'Program',
      'Registration Number',
      'Name',
      'Bundle ID',
      'Faculty Assigned',
    ]

    const rows = filteredStudents.map((s, idx) => [
      idx + 1,
      s.degree || s.level || '—',
      s.program || s.department,
      s.registrationNumber || s.id,
      s.name,
      s.bundleId || 'BND-001',
      s.facultyAssigned || 'Dr. Faculty',
    ])

    exportToCSV(`srm_certificate_bundles_${Date.now()}`, headers, rows)
  }, [filteredStudents])

  useEffect(() => {
    const onExport = () => handleExportCSV()
    window.addEventListener('admin-convocation-export', onExport)
    return () => window.removeEventListener('admin-convocation-export', onExport)
  }, [handleExportCSV])

  // Key KPI Metrics
  const totalStudents = certificateFallbackStudents.length
  const inPersonAttendees = certificateFallbackStudents.filter(
    (s) => s.degreeMode === 'In-Person',
  ).length
  const uniqueBundles = new Set(
    certificateFallbackStudents.map((s) => s.bundleId).filter(Boolean),
  ).size
  const uniqueFaculties = new Set(students.map((s) => s.facultyAssigned).filter(Boolean)).size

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
              setHasQrDetected(false)
              setScannerOpen(true)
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
            <em>{uniqueFaculties > 0 ? 'Assigned for Handover' : 'Not Assigned'}</em>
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
            <span className="live-count-pill">
              {isLoadingStudents ? 'Loading students…' : `${filteredStudents.length} Students Listed`}
            </span>
            {studentLoadError && (
              <span className="filter-active-indicator" title={studentLoadError}>
                Live data unavailable · showing mock students
              </span>
            )}
            {(query ||
              (levelFilter && levelFilter !== 'All') ||
              (courseFilter && courseFilter !== 'All') ||
              (durationFilter && durationFilter !== 'All') ||
              (statusFilter && statusFilter !== 'All')) && (
              <span className="filter-active-indicator">
                Filters active: {[
                  query ? `Search: "${query}"` : null,
                  levelFilter && levelFilter !== 'All' ? `Degree: ${levelFilter}` : null,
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
          <table className="convocation-sticky-table convocation-workflow-table certificate-bundle-table">
            <thead>
              <tr>
                <th className="sno-th">S.No.</th>
                {/* Columns exactly matching user uploaded screenshot */}
                <th className="degree-th">Degree</th>
                <th>Program</th>
                <th>Registration Numer</th>
                <th>Name</th>
                <th>Bundle ID</th>
                <th>Faculty assigned</th>
                <th className="action-th">Action</th>
              </tr>
            </thead>
            <tbody>
              {paginatedStudents.map((s, idx) => {
                return (
                  <tr key={s.id}>
                    {/* S.No */}
                    <td className="sno-td">
                      <span className="table-sno">{(currentPage - 1) * pageSize + idx + 1}</span>
                    </td>

                    {/* 1. Degree */}
                    <td>
                      <span className={s.level === 'PG' ? 'table-badge-pg' : 'table-badge-ug'}>
                        {s.degree || s.level || '—'}
                      </span>
                    </td>

                    {/* 2. Program */}
                    <td>
                      <span className="table-course-badge">{s.program || s.department}</span>
                    </td>

                    {/* 3. Registration Numer */}
                    <td>
                      <RegistrationNumberButton value={s.registrationNumber || s.id} onClick={() => setSelectedStudent(s)} />
                    </td>

                    {/* 4. Name */}
                    <td>
                      <strong className="table-student-name">{s.name}</strong>
                    </td>

                    {/* 5. Bundle ID */}
                    <td>
                      {s.bundleId ? (
                        <span className="table-bundle-pill">
                          <Package size={12} /> {s.bundleId}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>

                    {/* 6. Faculty assigned */}
                    <td>
                      <div className={`bundle-faculty-display ${s.facultyAssigned ? 'assigned' : 'unassigned'}`}>
                        <UserRoundCheck size={15} aria-hidden="true" />
                        <span>{s.facultyAssigned || 'Not assigned'}</span>
                      </div>
                    </td>

                    {/* 7. Action */}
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
        <ConvocationTablePagination
          currentPage={currentPage}
          totalItems={filteredStudents.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={setPageSize}
        />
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
              <QRScannerCamera onDetected={() => setHasQrDetected(true)} />
              {hasQrDetected && certificateFallbackStudents[0] && (
                <QRStudentApprovalCard
                  student={certificateFallbackStudents[0]}
                  actionDescription="Approve this student to verify and hand over the assigned certificate bundle."
                  onApprove={() => {
                    approveHandover(certificateFallbackStudents[0].id)
                    setScannerOpen(false)
                  }}
                />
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
