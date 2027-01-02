import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Icon } from '../components/ui/Icon'
import type { StudentRosterRecord } from '../config/staff'
import { staffPages } from '../navigation'
import type { FacultyMember } from '../types/faculty'
import studentPortraitGrid from '../assets/indian-student-portraits-grid.jpg'
import { SeatingLayout, type SeatAllocation } from '../components/seating/SeatingLayout'
import { StaffInstructionsPage } from './StaffInstructionsPage'
import { GraduateRosterSection } from '../components/GraduateRosterSection'
import {
  STAFF_KIT_COUNTER_MOCK,
  STAFF_SEAT_ALLOCATION_MOCK,
} from '../config/staffDeskMock'
import type { CertificateStatus, CertificateStatusMap } from '../types/certificate'
import {
  extractApiErrorMessage,
  fetchConvocationStaffGraduateDetail,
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

const USE_STAFF_DESK_MOCK = true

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
  const [searchQuery, setSearchQuery] = useState('')

  const [facultySuccessToast, setFacultySuccessToast] = useState('')
  const showToast = useCallback((message: string) => {
    setFacultySuccessToast(message)
    window.setTimeout(() => setFacultySuccessToast(''), 4000)
  }, [])

  // Fetch Kit Status (GET /api/convocationstaffkitstatus)
  const loadKitStatus = useCallback(async () => {
    if (USE_STAFF_DESK_MOCK) {
      setKitError(null)
      setIsLoadingKit(false)
      setKitRoster((current) =>
        current.length > 0 ? current : STAFF_KIT_COUNTER_MOCK,
      )
      setSelectedStudentId(
        (current) => current || STAFF_KIT_COUNTER_MOCK[0]?.id || '',
      )
      return
    }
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
    if (USE_STAFF_DESK_MOCK) {
      setSeatMapError(null)
      setIsLoadingSeatMap(false)
      setSeatAllocations(STAFF_SEAT_ALLOCATION_MOCK)
      setSelectedSeatAllocationId(
        (current) => current || STAFF_SEAT_ALLOCATION_MOCK[2]?.id || STAFF_SEAT_ALLOCATION_MOCK[0]?.id || '',
      )
      return
    }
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
      if (USE_STAFF_DESK_MOCK) {
        setDetailError(null)
        setIsLoadingDetail(false)
        setSelectedStudentDetail(baseStudent)
        return
      }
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
    if (activeTab === 'counter') {
      void loadKitStatus()
    } else if (activeTab === 'seating') {
      void loadSeatMap()
    }
  }, [activeTab, loadKitStatus, loadSeatMap])

  const activeSelectedBase = useMemo(
    () => kitRoster.find((s) => s.id === selectedStudentId) || kitRoster[0] || null,
    [kitRoster, selectedStudentId],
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
    if (USE_STAFF_DESK_MOCK) {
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

      const updatedStudent: StaffRosterRecord = isCoeHandover
        ? {
          ...student,
          certificateAcknowledged: true,
          certificateAcknowledgedAt: timestamp,
        }
        : issued
          ? {
            ...student,
            degreeDistributed: true,
            degreeDistributedAt: timestamp,
          }
          : {
            ...student,
            degreeDistributed: false,
            degreeDistributedAt: undefined,
            certificateReceived: false,
            certificateReceivedAt: undefined,
            certificateAcknowledged: false,
            certificateAcknowledgedAt: undefined,
          }

      setKitRoster((prev) =>
        prev.map((item) => (item.id === student.id ? updatedStudent : item)),
      )
      setSelectedStudentDetail(updatedStudent)
      onCertificateStatusChange?.(student.registerNumber, nextStatus)
      showToast(
        isCoeHandover
          ? 'Certificate handover acknowledgement saved successfully.'
          : issued
            ? 'Certificate marked as issued successfully.'
            : 'Certificate issuance status updated to pending.',
      )
      return
    }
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

  const selectedStudent: StaffRosterRecord | null =
    selectedStudentDetail && activeSelectedBase && selectedStudentDetail.id === activeSelectedBase.id
      ? selectedStudentDetail
      : activeSelectedBase

  const seatingAllocations: SeatAllocation[] = useMemo(() => {
    if (!USE_STAFF_DESK_MOCK) return seatAllocations
    const kitById = new Map(kitRoster.map((item) => [item.id, item]))
    return seatAllocations.map((allocation) => {
      const matched = kitById.get(allocation.id)
      if (!matched) return allocation
      return {
        ...allocation,
        degreeDistributed: Boolean(matched.degreeDistributed),
      }
    })
  }, [kitRoster, seatAllocations])

  const filteredCounterRoster = useMemo(() => {
    const q = searchQuery.toLowerCase().trim()
    if (!q) return kitRoster
    return kitRoster.filter((s) =>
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
      s.department.toLowerCase().includes(q),
    )
  }, [kitRoster, searchQuery])

  // Keep every incomplete student at the top; fully issued students move to the bottom.
  const counterQueueRoster = useMemo(() => {
    return [...filteredCounterRoster].sort((a, b) => {
      const aFullyIssued = getKitIssuedCount(a) === 4
      const bFullyIssued = getKitIssuedCount(b) === 4

      if (aFullyIssued !== bFullyIssued) return aFullyIssued ? 1 : -1
      return 0
    })
  }, [filteredCounterRoster])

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
              <span className="badge-count">{filteredCounterRoster.length} students</span>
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
                      <span>{student.registerNumber} ·
                        {/* {student.block}-{student.seat} */}
                      </span>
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
                      {/* <span className="student-reg-tag">{selectedStudent.registrationId}</span> */}
                    </div>
                    <p className="student-program">{selectedStudent.degree} · {selectedStudent.department}</p>

                    <div className="student-seat-chips">
                      {/* <span className="seat-chip"><strong>BLOCK</strong> {selectedStudent.block}</span> */}
                      {/* <span className="seat-chip"><strong>ROW</strong> {selectedStudent.row}</span> */}
                      <span className="seat-chip"><strong>SEAT</strong> {selectedStudent.seat}</span>
                      {/* <span className="seat-chip"><strong>GATE</strong> {selectedStudent.gate}</span> */}
                      {/* <span className="seat-chip success"><strong>COE</strong> Approved Presentee</span> */}
                    </div>
                  </div>


                  <div className="clearance-header-actions">
                    <button
                      type="button"
                      className="btn-go-seat"
                      onClick={() => {
                        const targetPool = USE_STAFF_DESK_MOCK ? STAFF_SEAT_ALLOCATION_MOCK : seatAllocations
                        const hasOwnSeat = targetPool.some((s) => s.id === selectedStudent.id)
                        setSelectedSeatAllocationId(
                          hasOwnSeat
                            ? selectedStudent.id
                            : (selectedStudent.assignedFacultyId || targetPool[0]?.id || ''),
                        )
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

                <div className="certificate-handover-section">
                  <div className="checklist-kicker">
                    <h4>Degree Certificate Handover</h4>
                    {/* {(selectedStudent.certificateAcknowledged ||
                      selectedStudent.certificateReceived ||
                      selectedStudent.degreeDistributed) && (
                      <span className={`overall-status-pill ${selectedStudent.certificateAcknowledged ? 'success' : 'info'}`}>
                        {selectedStudent.certificateAcknowledged
                          ? 'Handover Completed'
                          : selectedStudent.certificateReceived
                            ? 'Student Confirmed · Acknowledge Required'
                            : 'Awaiting Student Receipt'}
                      </span>
                    )} */}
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
                                : 'Pending'}
                        </span>
                      </div>
                      {/* <p>
                        {selectedStudent.certificateAcknowledged
                          ? 'The student confirmation has been acknowledged. Certificate handover is complete.'
                          : selectedStudent.certificateReceived
                            ? 'The student confirmed receipt in the student portal. Please acknowledge the confirmation.'
                            : selectedStudent.degreeDistributed
                              ? 'Certificate issuance recorded. Waiting for the graduate to confirm receipt.'
                              : 'Mark issued only after the certificate is handed directly to the selected graduate.'}
                      </p> */}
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
                              ? 'Completed'
                              : 'Awaiting Staff Issuance'}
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
                        {/* <p>Campus entrance facial recognition check · No paper registration needed</p> */}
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
                        {/* <p>Academic regalia gown (Size 40 / L) for ceremony procession</p> */}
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
                        {/* <p>Token #BF-10245 · Valid for student & guests at Food Court 02</p> */}
                      </div>
                    </div>

                    {/* Item 3: Breakfast Token */}
                    <div className={`staff-kit-card ${selectedStudent.breakfastTokenIssued ? 'issued' : 'pending'}`}>
                      <div className="kit-card-icon">
                        <Icon name={selectedStudent.breakfastTokenIssued ? 'check' : 'clock'} size={18} />
                      </div>
                      <div className="kit-card-content">
                        <div className="kit-card-top">
                          <strong>Insert Auditorium</strong>
                          <span className={`kit-pill ${selectedStudent.breakfastTokenIssued ? 'success' : 'pending'}`}>
                            {selectedStudent.breakfastTokenIssued ? 'Token Issued' : 'Pending'}
                          </span>
                        </div>
                        {/* <p>Token #BF-10245 · Valid for student & guests at Food Court 02</p> */}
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
                        {/* <p>Token #LN-10245 · Valid post-ceremony & photo session at Food Court 02</p> */}
                      </div>
                    </div>

                  </div>


                </div>
              </>
            )}

          </section>
        </div>
      )}

      {facultySuccessToast && <div className="faculty-toast" role="status">{facultySuccessToast}</div>}

      {/* TAB 3: COE-APPROVED GRADUATE LIST */}
      {activeTab === 'roster' && (
        <div className="staff-roster-view">
          <GraduateRosterSection />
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
