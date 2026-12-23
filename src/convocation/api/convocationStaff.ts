import axios from 'axios'
import {
  getConvocationStaffGraduateById as apiGetStaffGraduateById,
  getConvocationStaffGraduateList as apiGetStaffGraduateList,
  getConvocationStaffKitStatus as apiGetStaffKitStatus,
  getConvocationStaffNotification as apiGetStaffNotification,
  getConvocationStaffSeatMap as apiGetStaffSeatMap,
  getConvocationStudentList as apiGetStudentList,
  saveStaffCertificateIssue as apiSaveStaffCertificateIssue,
  type CertificateIssueModel,
  type ConvocationStaffListParams,
  type ConvocationStaffNotificationParams,
  type ConvocationStaffSeatMapParams,
  type ConvocationStudentListParams,
  type SaveStaffCertificateIssueParams,
} from '../../services/servicesApi'
import type { GuestInfo, Student } from '../types'
import { getBlockForSeat, parseAuditoriumSeat } from '../pages/SeatList/auditoriumData'
import type { StudentRosterRecord } from '../../staffDesk/config/staff'
import type { SeatAllocation } from '../../staffDesk/components/seating/SeatingLayout'
import type { FacultyConvocationStudent } from '../../faculty_screens/facultyConvocationData'

export type RawApiRecord = Record<string, unknown>

export type StaffRosterRecord = StudentRosterRecord & {
  studentId?: number
  isCoeHandover?: boolean
  certificateIssuedAtRaw?: string
  coeHandoverAtRaw?: string
  source?: 'api'
  raw?: RawApiRecord
}

export type FacultyGraduateRecord = FacultyConvocationStudent & {
  studentId?: number
  isCertificateIssued?: boolean
  isCoeHandover?: boolean
  raw?: RawApiRecord
}

export interface StaffNotificationItem {
  id: string
  notificationId?: number
  title: string
  message: string
  category?: string
  createdAt?: string
  isRead: boolean
  studentId?: number
  raw: RawApiRecord
}

export interface ApiListResult<T> {
  items: T[]
  totalCount: number
  raw: unknown
}

export const parsePositiveInt = (value: unknown): number | null => {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value > 0 ? value : null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return null
    const parsed = Number(trimmed)
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null
  }
  return null
}

const clean = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  const str = String(value).trim()
  return str === 'null' || str === 'undefined' ? '' : str
}

const firstValue = (record: RawApiRecord, keys: string[]): unknown => {
  for (const key of keys) {
    if (key in record && record[key] !== undefined && record[key] !== null) {
      const value = record[key]
      if (typeof value === 'string' && value.trim() === '') continue
      return value
    }
  }
  return undefined
}

const firstText = (record: RawApiRecord, keys: string[]): string =>
  clean(firstValue(record, keys))

const firstNumber = (record: RawApiRecord, keys: string[]): number | undefined => {
  const val = firstValue(record, keys)
  if (val === undefined) return undefined
  const num = Number(val)
  return Number.isFinite(num) ? num : undefined
}

const toBool = (value: unknown): boolean => {
  if (typeof value === 'boolean') return value
  if (typeof value === 'number') return value === 1
  const normalized = clean(value).toLowerCase()
  return ['yes', 'y', 'true', '1', 'issued', 'paid', 'received', 'returned', 'completed', 'complete', 'verified', 'read', 'done', 'present', 'online'].includes(normalized)
}

const toYesNo = (value: unknown): 'Yes' | 'No' => (toBool(value) ? 'Yes' : 'No')

const hasFlag = (record: RawApiRecord, keys: string[]): boolean =>
  keys.some((key) => key in record && record[key] !== undefined && record[key] !== null)

const getInitials = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'ST'

const inferLevel = (record: RawApiRecord): 'UG' | 'PG' => {
  const value = `${firstText(record, ['grad_type', 'gradType', 'graduation_type', 'stud_degree', 'degree', 'stud_program', 'program'])}`.toUpperCase()
  return /\b(PG|MCA|MBA|M\.PHARM|MSC|M\.SC|M\.COM|MCOM|MTECH|M\.TECH|POST\s*GRAD)\b/.test(value) ? 'PG' : 'UG'
}

const parseMaybeJson = (value: unknown): unknown => {
  if (typeof value !== 'string') return value
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const parsed = JSON.parse(trimmed)
    return typeof parsed === 'string' ? parseMaybeJson(parsed) : parsed
  } catch {
    return value
  }
}

export const extractApiArray = (response: unknown): RawApiRecord[] => {
  const parsed = parseMaybeJson(response)
  if (Array.isArray(parsed)) {
    return parsed.filter((item): item is RawApiRecord => Boolean(item) && typeof item === 'object' && !Array.isArray(item))
  }
  if (parsed && typeof parsed === 'object') {
    const body = parsed as RawApiRecord
    const candidateKeys = [
      'data',
      'result',
      'records',
      'items',
      'list',
      'students',
      'graduates',
      'seat_map',
      'seatMap',
      'seats',
      'notifications',
      'notificationList',
      'Table',
      'table',
    ]
    for (const key of candidateKeys) {
      if (key in body) {
        const extracted = extractApiArray(body[key])
        if (extracted.length > 0 || Array.isArray(parseMaybeJson(body[key]))) {
          return extracted
        }
      }
    }
  }
  return []
}

export const extractApiRecord = (response: unknown): RawApiRecord | null => {
  const parsed = parseMaybeJson(response)
  if (!parsed) return null
  if (Array.isArray(parsed)) {
    const first = parsed[0]
    return first && typeof first === 'object' && !Array.isArray(first)
      ? (first as RawApiRecord)
      : null
  }
  if (typeof parsed === 'object') {
    const body = parsed as RawApiRecord
    for (const key of ['data', 'result', 'record', 'student', 'graduate', 'Table']) {
      if (key in body && body[key] !== undefined && body[key] !== null) {
        const nested = extractApiRecord(body[key])
        if (nested) return nested
      }
    }
    if (Object.keys(body).length > 0) return body
  }
  return null
}

export const extractApiTotalCount = (response: unknown, rows: RawApiRecord[]): number => {
  const parsed = parseMaybeJson(response)
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const body = parsed as RawApiRecord
    const topCount = firstNumber(body, ['total_count', 'totalCount', 'TotalCount', 'total', 'totalRecords', 'count'])
    if (topCount !== undefined && topCount >= 0) return topCount
  }
  if (rows.length > 0) {
    const rowCount = firstNumber(rows[0], ['total_count', 'totalCount', 'TotalCount'])
    if (rowCount !== undefined && rowCount >= 0) return rowCount
  }
  return rows.length
}

export const extractApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const data = parseMaybeJson(error.response?.data)
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const msg = firstText(data as RawApiRecord, ['message', 'Message', 'error', 'Error', 'title', 'detail'])
      if (msg) return msg
    }
    if (typeof data === 'string' && data.trim()) {
      return data.trim()
    }
    if (status === 401) return 'Session expired or unauthorized. Please sign in again.'
    if (status === 403) return 'You do not have permission to access this resource.'
    if (status === 404) return 'Requested record was not found.'
    if (status && status >= 500) return `Server error (${status}). Please try again later.`
    if (error.message) return error.message
  }
  if (error instanceof Error && error.message) return error.message
  return fallback
}

const mapGuest = (guest: RawApiRecord): GuestInfo => ({
  name: firstText(guest, ['guest_name', 'guestName', 'name']) || '—',
  relationship: firstText(guest, ['guest_relationship', 'guestRelationship', 'relationship']) || '—',
  mobile: firstText(guest, ['mobile_no', 'mobileNo', 'mobile', 'phone']) || '—',
  aadhar: firstText(guest, ['aadhar_no', 'aadhaar_no', 'aadharNo', 'aadhar']) || '—',
  aadharStatus: firstText(guest, ['aadhar_status', 'aadhaar_status', 'aadharStatus']) || 'Not Submitted',
})

const parseGuests = (record: RawApiRecord): GuestInfo[] => {
  const rawGuests = parseMaybeJson(
    firstValue(record, ['student_guest_details', 'guest_details', 'guestDetails', 'guests']),
  )
  if (!Array.isArray(rawGuests)) return []
  return rawGuests
    .filter((item): item is RawApiRecord => Boolean(item) && typeof item === 'object' && !Array.isArray(item))
    .slice(0, 1)
    .map(mapGuest)
}

const parseRowAndSeat = (record: RawApiRecord): { row: string; seat: number; block: string; seatLabel: string } => {
  const explicitRow = firstText(record, ['row_no', 'rowNo', 'seat_row', 'seatRow', 'row_name', 'rowName', 'row'])
  const explicitSeatNo = firstNumber(record, ['seat_number', 'seatNumber', 'seat_col', 'seatCol'])
  const seatLabel = firstText(record, ['seat_no', 'seatNo', 'seat_label', 'seatLabel', 'seat_name', 'seatName', 'allocated_seat', 'seat'])
  const explicitBlock = firstText(record, ['block_name', 'blockName', 'block', 'wing', 'section'])

  let row = explicitRow.toUpperCase()
  let seat = explicitSeatNo ?? 0

  if ((!row || !seat) && seatLabel) {
    const parsed = parseAuditoriumSeat(seatLabel)
    if (parsed) {
      row = row || parsed.row
      seat = seat || parsed.seat
    } else if (!seat && /^\d+$/.test(seatLabel)) {
      seat = Number(seatLabel)
    }
  }

  const parsedFallback = row && seat > 0 ? parseAuditoriumSeat(`${row}-${seat}`) : null
  const finalRow = parsedFallback?.row || row || ''
  const finalSeat = parsedFallback?.seat || seat || 0
  const derivedBlock = explicitBlock || (finalRow && finalSeat > 0 ? getBlockForSeat(
    { row: finalRow, seatCount: Math.max(finalSeat, 100), tier: finalRow.length > 1 ? 'balcony' : 'ground', blocks: { left: 12, center: 24, right: 12 } },
    finalSeat,
  ) : '')

  const displaySeat = seatLabel || (finalRow && finalSeat > 0 ? `${finalRow}-${finalSeat}` : 'Not applicable')
  return {
    row: finalRow,
    seat: finalSeat,
    block: derivedBlock || 'Main Hall',
    seatLabel: displaySeat,
  }
}

export const mapApiRecordToStudent = (record: RawApiRecord, index = 0): Student => {
  const studentId = parsePositiveInt(firstValue(record, ['student_id', 'studentId', 'stud_id', 'studId', 'id']))
  const regNo = firstText(record, ['stud_reg_no', 'studRegNo', 'register_no', 'registerNumber', 'registration_no', 'reg_no'])
  const name = firstText(record, ['student_name', 'studentName', 'stud_name', 'name', 'full_name', 'fullName']) || (studentId ? `Student ${studentId}` : `Student ${index + 1}`)
  const officialEmail = firstText(record, ['officialmail_id', 'official_email', 'officialEmail', 'email', 'mail_id'])
  const personalEmail = firstText(record, ['personal_email', 'personalEmail', 'personalmail_id'])
  const degree = firstText(record, ['stud_degree', 'studDegree', 'degree', 'degree_name', 'degreeName'])
  const program = firstText(record, ['stud_program', 'studProgram', 'program', 'program_name', 'programName', 'department', 'department_name'])
  const gradType = firstText(record, ['grad_type', 'gradType', 'graduation_type', 'graduationType'])
  const seatInfo = parseRowAndSeat(record)
  const degreeOnlineRaw = firstValue(record, ['is_degree_online', 'isDegreeOnline', 'degree_mode', 'degreeMode', 'mode'])
  const degreeMode = degreeOnlineRaw !== undefined
    ? (toBool(degreeOnlineRaw) ? 'Online' : 'In-Person')
    : undefined

  const registeredFlag = hasFlag(record, ['is_registered', 'isRegistered', 'convocation_registered', 'registered'])
    ? toYesNo(firstValue(record, ['is_registered', 'isRegistered', 'convocation_registered', 'registered']))
    : 'No'
  const gownPaidFlag = hasFlag(record, ['is_gown_paid', 'isGownPaid', 'gown_paid', 'payment_status'])
    ? toYesNo(firstValue(record, ['is_gown_paid', 'isGownPaid', 'gown_paid', 'payment_status']))
    : 'No'
  const tagIssuedFlag = hasFlag(record, ['is_tag_issued', 'isTagIssued', 'tag_issued'])
    ? toYesNo(firstValue(record, ['is_tag_issued', 'isTagIssued', 'tag_issued']))
    : 'No'
  const gownReceivedFlag = hasFlag(record, ['is_gown_received', 'isGownReceived', 'gown_received', 'is_gown_issued'])
    ? toYesNo(firstValue(record, ['is_gown_received', 'isGownReceived', 'gown_received', 'is_gown_issued']))
    : 'No'
  const gownReturnedFlag = hasFlag(record, ['is_gown_returned', 'isGownReturned', 'gown_returned'])
    ? toYesNo(firstValue(record, ['is_gown_returned', 'isGownReturned', 'gown_returned']))
    : 'No'
  const refreshmentReceivedFlag = hasFlag(record, ['is_refreshment_received', 'isRefreshmentReceived', 'refreshment_received'])
    ? toYesNo(firstValue(record, ['is_refreshment_received', 'isRefreshmentReceived', 'refreshment_received']))
    : 'No'
  const certIssuedRaw = firstValue(record, ['is_certificate_issued', 'isCertificateIssued', 'certificate_issued', 'degree_distributed'])
  const coeHandoverRaw = firstValue(record, ['is_coe_handover', 'isCoeHandover', 'coe_handover'])
  const guestCountRaw = firstNumber(record, ['guest_count', 'guestCount', 'no_of_guests']) ?? 0
  const guests = parseGuests(record)

  return {
    id: studentId ? String(studentId) : (regNo || `row-${index + 1}`),
    studentId: studentId ?? undefined,
    empId: parsePositiveInt(firstValue(record, ['emp_id', 'empId', 'faculty_id', 'facultyId'])),
    name,
    department: program || degree || gradType || '—',
    email: officialEmail || personalEmail,
    payment: gownPaidFlag === 'Yes' ? 'Paid' : 'Pending',
    registration: registeredFlag === 'Yes' ? 'Complete' : 'Pending',
    verification: registeredFlag === 'Yes' ? 'Verified' : 'Pending',
    seat: seatInfo.seatLabel,
    tag: tagIssuedFlag === 'Yes' ? 'Issued' : 'Pending',
    avatar: getInitials(name),
    photoUrl: firstText(record, ['photo_url', 'photoUrl', 'profile_photo', 'photo']) || undefined,
    degree,
    level: inferLevel(record),
    onlineCourse: program || degree,
    program: program || degree,
    registrationNumber: regNo || (studentId ? String(studentId) : ''),
    officialEmail,
    personalEmail,
    mobileNumber: firstText(record, ['mobile_no', 'mobileNo', 'stud_mobile_no', 'mobile', 'phone']),
    degreeRegistered: registeredFlag,
    photoReceived: hasFlag(record, ['photo_received', 'is_photo_received'])
      ? toYesNo(firstValue(record, ['photo_received', 'is_photo_received']))
      : 'No',
    degreeMode,
    convocationRegistered: registeredFlag,
    convocationGownPaid: gownPaidFlag,
    numberOfGuests: Math.max(0, guestCountRaw),
    guestCount: Math.max(0, guestCountRaw),
    guests,
    seatNumber: seatInfo.seatLabel,
    gownReceived: gownReceivedFlag,
    gownReturn: gownReturnedFlag,
    tagIssued: tagIssuedFlag,
    refreshmentToken: hasFlag(record, ['is_refreshment_token_issued', 'breakfast_token_issued', 'lunch_token_issued', 'tokens'])
      ? toYesNo(firstValue(record, ['is_refreshment_token_issued', 'breakfast_token_issued', 'lunch_token_issued', 'tokens']))
      : undefined,
    refreshmentReceived: refreshmentReceivedFlag,
    bundleId: firstText(record, ['bundle_id', 'bundleId']),
    facultyAssigned: firstText(record, ['faculty_name', 'facultyName', 'staff_name', 'staffName']),
    totalCount: firstNumber(record, ['total_count', 'totalCount']),
    academicYear: firstText(record, ['academic_year', 'academicYear']),
    aadharNumber: firstText(record, ['aadhar_no', 'aadhaar_no', 'aadharNo', 'aadhar']),
    graduationType: gradType,
    convocationName: firstText(record, ['convocation_name', 'convocationName']),
    convocationDate: firstText(record, ['convocation_date', 'convocationDate']),
    venueName: firstText(record, ['venue_name', 'venueName']),
    venueAddress: firstText(record, ['venue_address', 'venueAddress']),
    convocationRegistrationNumber: firstText(record, ['convoc_reg_no', 'convocRegNo', 'convocation_reg_no']),
    seatId: firstNumber(record, ['seat_id', 'seatId']) ?? null,
    registeredAt: firstText(record, ['registered_at', 'registeredAt']) || null,
    gownPaidAt: firstText(record, ['gown_paid_at', 'gownPaidAt']) || null,
    tagIssuedAt: firstText(record, ['tag_issued_at', 'tagIssuedAt']) || null,
    gownReceivedAt: firstText(record, ['gown_received_at', 'gownReceivedAt']) || null,
    gownReturnedAt: firstText(record, ['gown_returned_at', 'gownReturnedAt']) || null,
    refreshmentReceivedAt: firstText(record, ['refreshment_received_at', 'refreshmentReceivedAt']) || null,
    isCertificateIssued: certIssuedRaw !== undefined ? toYesNo(certIssuedRaw) : undefined,
    certificateIssuedAt: firstText(record, ['certificate_issued_at', 'certificateIssuedAt', 'degree_distributed_at']) || null,
    isCoeHandover: coeHandoverRaw !== undefined ? toYesNo(coeHandoverRaw) : undefined,
    coeHandoverAt: firstText(record, ['coe_handover_at', 'coeHandoverAt']) || null,
    tokens: firstText(record, ['tokens', 'token_no', 'tokenNo']),
    source: 'api',
  }
}

export const mergeStudentDetails = (base: Student, detail: Student): Student => {
  const pick = <T,>(detailVal: T | undefined | null, baseVal: T | undefined | null): T | undefined => {
    if (detailVal === undefined || detailVal === null) return baseVal ?? undefined
    if (typeof detailVal === 'string' && !detailVal.trim()) return baseVal ?? undefined
    return detailVal
  }
  return {
    ...base,
    ...detail,
    id: base.id,
    studentId: pick(detail.studentId, base.studentId),
    name: pick(detail.name, base.name) || base.name,
    registrationNumber: pick(detail.registrationNumber, base.registrationNumber),
    officialEmail: pick(detail.officialEmail, base.officialEmail),
    personalEmail: pick(detail.personalEmail, base.personalEmail),
    mobileNumber: pick(detail.mobileNumber, base.mobileNumber),
    degree: pick(detail.degree, base.degree),
    program: pick(detail.program, base.program),
    department: pick(detail.department, base.department) || base.department,
    academicYear: pick(detail.academicYear, base.academicYear),
    aadharNumber: pick(detail.aadharNumber, base.aadharNumber),
    graduationType: pick(detail.graduationType, base.graduationType),
    degreeMode: pick(detail.degreeMode, base.degreeMode),
    convocationName: pick(detail.convocationName, base.convocationName),
    convocationDate: pick(detail.convocationDate, base.convocationDate),
    venueName: pick(detail.venueName, base.venueName),
    venueAddress: pick(detail.venueAddress, base.venueAddress),
    convocationRegistrationNumber: pick(detail.convocationRegistrationNumber, base.convocationRegistrationNumber),
    seatNumber: pick(detail.seatNumber, base.seatNumber),
    seat: pick(detail.seat, base.seat) || base.seat,
    bundleId: pick(detail.bundleId, base.bundleId),
    facultyAssigned: pick(detail.facultyAssigned, base.facultyAssigned),
    guests: detail.guests && detail.guests.length > 0 ? detail.guests : base.guests,
    source: 'api',
  }
}

export const mapApiRecordToRosterRecord = (
  record: RawApiRecord,
  fallbackFacultyName = '',
  index = 0,
): StaffRosterRecord => {
  const studentId = parsePositiveInt(firstValue(record, ['student_id', 'studentId', 'stud_id', 'studId', 'id']))
  const regNo = firstText(record, ['stud_reg_no', 'studRegNo', 'register_no', 'registerNumber', 'registration_no', 'reg_no'])
  const name = firstText(record, ['student_name', 'studentName', 'stud_name', 'name', 'full_name']) || (studentId ? `Student ${studentId}` : `Student ${index + 1}`)
  const degree = firstText(record, ['stud_degree', 'studDegree', 'degree', 'degree_name'])
  const program = firstText(record, ['stud_program', 'studProgram', 'program', 'program_name', 'department'])
  const seatInfo = parseRowAndSeat(record)
  const attendanceRecorded = toBool(firstValue(record, ['is_attendance_marked', 'attendance_recorded', 'is_present', 'is_checkin', 'is_face_verified', 'is_registered']))
  const gownIssued = toBool(firstValue(record, ['is_gown_received', 'is_gown_issued', 'gown_received', 'gown_issued']))
  const tagIssued = toBool(firstValue(record, ['is_tag_issued', 'tag_issued']))
  const breakfastTokenIssued = toBool(firstValue(record, ['is_breakfast_token_issued', 'breakfast_token_issued', 'is_refreshment_received', 'refreshment_received']))
  const lunchTokenIssued = toBool(firstValue(record, ['is_lunch_token_issued', 'lunch_token_issued', 'is_refreshment_received', 'refreshment_received']))
  const gownReturned = toBool(firstValue(record, ['is_gown_returned', 'gown_returned']))
  const degreeDistributed = toBool(firstValue(record, ['is_certificate_issued', 'isCertificateIssued', 'certificate_issued', 'degree_distributed']))
  const isCoeHandover = toBool(firstValue(record, ['is_coe_handover', 'isCoeHandover', 'coe_handover']))
  const certificateIssuedAt = firstText(record, ['certificate_issued_at', 'certificateIssuedAt', 'degree_distributed_at']) || undefined
  const coeHandoverAt = firstText(record, ['coe_handover_at', 'coeHandoverAt']) || undefined
  const degreeOnlineRaw = firstValue(record, ['is_degree_online', 'degree_mode', 'degreeMode'])
  const degreeMode = degreeOnlineRaw !== undefined
    ? (toBool(degreeOnlineRaw) ? 'Online' : 'In-Person')
    : firstText(record, ['degree_mode', 'degreeMode']) || '—'
  const tokenNum = firstNumber(record, ['token_count', 'tokens']) ?? 0
  const gateText = firstText(record, ['gate_name', 'gate', 'entry_gate'])

  return {
    id: studentId ? String(studentId) : (regNo || `roster-${index + 1}`),
    studentId: studentId ?? undefined,
    registrationId: firstText(record, ['convoc_reg_no', 'convocRegNo', 'convocation_reg_no']) || regNo || '—',
    registerNumber: regNo || (studentId ? String(studentId) : '—'),
    name,
    degree: degree || '—',
    program: program || '—',
    academicYear: firstText(record, ['academic_year', 'academicYear']) || '—',
    aadhaarNumber: firstText(record, ['aadhar_no', 'aadhaar_no', 'aadharNo']) || '—',
    mobileNumber: firstText(record, ['mobile_no', 'mobileNo', 'stud_mobile_no', 'mobile']) || '—',
    officialEmail: firstText(record, ['officialmail_id', 'official_email', 'officialEmail', 'email']) || '—',
    personalEmail: firstText(record, ['personal_email', 'personalEmail', 'personalmail_id']) || '—',
    graduationType: firstText(record, ['grad_type', 'gradType', 'graduation_type']) || '—',
    degreeMode,
    convocationName: firstText(record, ['convocation_name', 'convocationName']) || '—',
    convocationDate: firstText(record, ['convocation_date', 'convocationDate']) || '—',
    venueName: firstText(record, ['venue_name', 'venueName']) || '—',
    venueAddress: firstText(record, ['venue_address', 'venueAddress']) || '—',
    guestCount: Math.max(0, firstNumber(record, ['guest_count', 'guestCount']) ?? 0),
    registered: toBool(firstValue(record, ['is_registered', 'isRegistered', 'registered'])),
    registeredAt: firstText(record, ['registered_at', 'registeredAt']) || undefined,
    gownPaidAt: firstText(record, ['gown_paid_at', 'gownPaidAt']) || undefined,
    tagIssuedAt: firstText(record, ['tag_issued_at', 'tagIssuedAt']) || undefined,
    gownReceivedAt: firstText(record, ['gown_received_at', 'gownReceivedAt']) || undefined,
    refreshmentReceivedAt: firstText(record, ['refreshment_received_at', 'refreshmentReceivedAt']) || undefined,
    tokens: tokenNum,
    bundleId: firstText(record, ['bundle_id', 'bundleId']) || '—',
    facultyName: firstText(record, ['faculty_name', 'facultyName', 'staff_name']) || fallbackFacultyName || '—',
    department: program || degree || '—',
    block: seatInfo.block,
    row: seatInfo.row || '—',
    seat: seatInfo.seat,
    gate: gateText || '—',
    paymentStatus: toBool(firstValue(record, ['is_gown_paid', 'gown_paid', 'payment_status'])) ? 'Paid' : 'Pending',
    verificationStatus: attendanceRecorded ? 'Verified' : 'Pending',
    tagIssued,
    gownReceived: gownIssued,
    capIssued: gownIssued,
    refreshmentReady: breakfastTokenIssued || lunchTokenIssued,
    kitIssued: attendanceRecorded && gownIssued && breakfastTokenIssued && lunchTokenIssued,
    gownReturned,
    admittedAtGate: attendanceRecorded,
    checkinTime: firstText(record, ['checkin_time', 'attendance_at', 'registered_at']) || undefined,
    gownReturnTime: firstText(record, ['gown_returned_at', 'gownReturnTime']) || undefined,
    coeApproved: true,
    faceVerifiedAtCheckin: toBool(firstValue(record, ['is_face_verified', 'face_verified'])),
    attendanceRecorded,
    gownIssued,
    robeIssued: gownIssued,
    breakfastTokenIssued,
    lunchTokenIssued,
    degreeDistributed,
    degreeDistributedAt: certificateIssuedAt,
    certificateReceived: toBool(firstValue(record, ['is_student_certificate_received', 'certificate_received'])),
    certificateReceivedAt: firstText(record, ['certificate_received_at', 'student_certificate_received_at']) || undefined,
    certificateAcknowledged: isCoeHandover,
    certificateAcknowledgedAt: coeHandoverAt,
    isCoeHandover,
    certificateIssuedAtRaw: certificateIssuedAt,
    coeHandoverAtRaw: coeHandoverAt,
    photoIndex: index % 30,
    source: 'api',
    raw: record,
  }
}

export const mergeRosterDetails = (base: StaffRosterRecord, detail: StaffRosterRecord): StaffRosterRecord => {
  const pickStr = (d: string | undefined, b: string | undefined) =>
    d && d !== '—' ? d : (b || '—')

  return {
    ...base,
    ...detail,
    id: base.id,
    studentId: detail.studentId ?? base.studentId,
    name: pickStr(detail.name, base.name),
    registerNumber: pickStr(detail.registerNumber, base.registerNumber),
    registrationId: pickStr(detail.registrationId, base.registrationId),
    degree: pickStr(detail.degree, base.degree),
    program: pickStr(detail.program, base.program),
    academicYear: pickStr(detail.academicYear, base.academicYear),
    aadhaarNumber: pickStr(detail.aadhaarNumber, base.aadhaarNumber),
    mobileNumber: pickStr(detail.mobileNumber, base.mobileNumber),
    officialEmail: pickStr(detail.officialEmail, base.officialEmail),
    personalEmail: pickStr(detail.personalEmail, base.personalEmail),
    graduationType: pickStr(detail.graduationType, base.graduationType),
    degreeMode: pickStr(detail.degreeMode, base.degreeMode),
    convocationName: pickStr(detail.convocationName, base.convocationName),
    convocationDate: pickStr(detail.convocationDate, base.convocationDate),
    venueName: pickStr(detail.venueName, base.venueName),
    venueAddress: pickStr(detail.venueAddress, base.venueAddress),
    bundleId: pickStr(detail.bundleId, base.bundleId),
    facultyName: pickStr(detail.facultyName, base.facultyName),
    block: pickStr(detail.block, base.block),
    row: pickStr(detail.row, base.row),
    seat: detail.seat > 0 ? detail.seat : base.seat,
    gate: pickStr(detail.gate, base.gate),
  }
}

export const mapApiRecordToSeatAllocation = (record: RawApiRecord, index = 0): SeatAllocation | null => {
  const seatInfo = parseRowAndSeat(record)
  if (!seatInfo.row || seatInfo.seat <= 0) return null

  const studentId = parsePositiveInt(firstValue(record, ['student_id', 'studentId', 'stud_id', 'studId']))
  const empId = parsePositiveInt(firstValue(record, ['emp_id', 'empId', 'faculty_id', 'facultyId']))
  const typeRaw = firstText(record, ['attendee_type', 'attendeeType', 'person_type', 'personType', 'role_type', 'user_type', 'type']).toLowerCase()
  const isStaff = typeRaw.includes('staff') || typeRaw.includes('coordinator')
  const isFaculty = !isStaff && (typeRaw.includes('faculty') || (Boolean(empId) && !studentId))
  const type: SeatAllocation['type'] = isStaff ? 'staff' : isFaculty ? 'faculty' : 'student'

  const name = firstText(record, ['student_name', 'studentName', 'employee_name', 'emp_name', 'faculty_name', 'name', 'full_name']) || `${type === 'student' ? 'Student' : 'Staff'} ${index + 1}`
  const regNo = firstText(record, ['stud_reg_no', 'register_no', 'registerNumber', 'emp_code', 'employee_id', 'emp_id', 'convoc_reg_no']) || String(studentId ?? empId ?? index + 1)

  return {
    id: firstText(record, ['seat_id', 'seatId']) || `${type}-${studentId ?? empId ?? index}-${seatInfo.row}-${seatInfo.seat}`,
    name,
    registerNumber: regNo,
    block: seatInfo.block,
    row: seatInfo.row,
    seat: seatInfo.seat,
    type,
    role: firstText(record, ['designation', 'role', 'role_name', 'stud_degree']) || (type === 'student' ? 'Graduate Attendee' : 'Faculty'),
    department: firstText(record, ['department', 'department_name', 'stud_program', 'program', 'stud_degree']) || '—',
    email: firstText(record, ['officialmail_id', 'official_email', 'email']) || undefined,
    assignedStudentCount: firstNumber(record, ['assigned_student_count', 'assignedStudentCount']),
    studentCapacity: firstNumber(record, ['student_capacity', 'studentCapacity']),
    degreeDistributed: toBool(firstValue(record, ['is_certificate_issued', 'certificate_issued', 'degree_distributed'])),
  }
}

export const mapApiRecordToNotification = (record: RawApiRecord, index = 0): StaffNotificationItem => {
  const notificationId = parsePositiveInt(firstValue(record, ['notification_id', 'notificationId', 'id']))
  return {
    id: notificationId ? String(notificationId) : `notif-${index + 1}`,
    notificationId: notificationId ?? undefined,
    title: firstText(record, ['title', 'subject', 'notification_title', 'notificationTitle', 'header', 'type']) || 'Notification',
    message: firstText(record, ['message', 'description', 'body', 'notification_message', 'notificationMessage', 'content']) || '—',
    category: firstText(record, ['category', 'notification_type', 'notificationType', 'module']) || undefined,
    createdAt: firstText(record, ['created_at', 'createdAt', 'sent_at', 'sentAt', 'notification_date', 'date']) || undefined,
    isRead: toBool(firstValue(record, ['is_read', 'isRead', 'read_status', 'seen'])),
    studentId: parsePositiveInt(firstValue(record, ['student_id', 'studentId'])) ?? undefined,
    raw: record,
  }
}

export const mapApiRecordToFacultyStudent = (
  record: RawApiRecord,
  index = 0,
): FacultyGraduateRecord => {
  const studentId = parsePositiveInt(firstValue(record, ['student_id', 'studentId', 'stud_id', 'studId', 'id']))
  const regNo = firstText(record, ['stud_reg_no', 'studRegNo', 'register_no', 'registerNumber', 'registration_no'])
  const seatInfo = parseRowAndSeat(record)
  const degreeOnlineRaw = firstValue(record, ['is_degree_online', 'degree_mode', 'degreeMode'])
  const degreeMode = degreeOnlineRaw !== undefined
    ? (toBool(degreeOnlineRaw) ? 'Online' : 'In-Person')
    : '—'

  return {
    id: studentId ? String(studentId) : (regNo || `fac-student-${index + 1}`),
    studentId: studentId ?? undefined,
    name: firstText(record, ['student_name', 'studentName', 'name']) || (studentId ? `Student ${studentId}` : `Student ${index + 1}`),
    registerNumber: regNo || (studentId ? String(studentId) : '—'),
    academicYear: firstText(record, ['academic_year', 'academicYear']) || '—',
    mobileNumber: firstText(record, ['mobile_no', 'mobileNo', 'stud_mobile_no', 'mobile']) || '—',
    personalEmail: firstText(record, ['personal_email', 'personalEmail', 'personalmail_id']) || '—',
    officialEmail: firstText(record, ['officialmail_id', 'official_email', 'officialEmail', 'email']) || '—',
    degree: firstText(record, ['stud_degree', 'studDegree', 'degree']) || '—',
    program: firstText(record, ['stud_program', 'studProgram', 'program', 'department']) || '—',
    graduationType: firstText(record, ['grad_type', 'gradType', 'graduation_type']) || '—',
    degreeMode,
    aadhaarNumber: firstText(record, ['aadhar_no', 'aadhaar_no', 'aadharNo']) || '—',
    facultyName: firstText(record, ['faculty_name', 'facultyName', 'staff_name']) || '—',
    registrationId: firstText(record, ['convoc_reg_no', 'convocRegNo', 'convocation_reg_no']) || '—',
    convocationName: firstText(record, ['convocation_name', 'convocationName']) || '—',
    convocationDate: firstText(record, ['convocation_date', 'convocationDate']) || '—',
    venueName: firstText(record, ['venue_name', 'venueName']) || '—',
    venueAddress: firstText(record, ['venue_address', 'venueAddress']) || '—',
    registered: toBool(firstValue(record, ['is_registered', 'isRegistered', 'registered'])),
    registeredAt: firstText(record, ['registered_at', 'registeredAt']) || '—',
    guestCount: Math.max(0, firstNumber(record, ['guest_count', 'guestCount']) ?? 0),
    bundleId: firstText(record, ['bundle_id', 'bundleId']) || '—',
    gownPaid: toBool(firstValue(record, ['is_gown_paid', 'gown_paid'])),
    gownPaidAt: firstText(record, ['gown_paid_at', 'gownPaidAt']) || '—',
    tagIssued: toBool(firstValue(record, ['is_tag_issued', 'tag_issued'])),
    tagIssuedAt: firstText(record, ['tag_issued_at', 'tagIssuedAt']) || '—',
    gownReceived: toBool(firstValue(record, ['is_gown_received', 'gown_received'])),
    gownReceivedAt: firstText(record, ['gown_received_at', 'gownReceivedAt']) || '—',
    gownReturned: toBool(firstValue(record, ['is_gown_returned', 'gown_returned'])),
    gownReturnedAt: firstText(record, ['gown_returned_at', 'gownReturnedAt']) || '—',
    refreshmentReceived: toBool(firstValue(record, ['is_refreshment_received', 'refreshment_received'])),
    refreshmentReceivedAt: firstText(record, ['refreshment_received_at', 'refreshmentReceivedAt']) || '—',
    tokens: firstNumber(record, ['tokens', 'token_count']) ?? 0,
    row: seatInfo.row || '',
    seat: seatInfo.seat,
    gate: firstText(record, ['gate_name', 'gate', 'entry_gate']) || 'Gate 01',
    isCertificateIssued: toBool(firstValue(record, ['is_certificate_issued', 'certificate_issued'])),
    isCoeHandover: toBool(firstValue(record, ['is_coe_handover', 'coe_handover'])),
    raw: record,
  }
}

export const mergeFacultyGraduateDetails = (
  base: FacultyGraduateRecord,
  detail: FacultyGraduateRecord,
): FacultyGraduateRecord => {
  const pickStr = (d: string, b: string) => (d && d !== '—' ? d : b)
  return {
    ...base,
    ...detail,
    id: base.id,
    studentId: detail.studentId ?? base.studentId,
    name: pickStr(detail.name, base.name),
    registerNumber: pickStr(detail.registerNumber, base.registerNumber),
    academicYear: pickStr(detail.academicYear, base.academicYear),
    mobileNumber: pickStr(detail.mobileNumber, base.mobileNumber),
    personalEmail: pickStr(detail.personalEmail, base.personalEmail),
    officialEmail: pickStr(detail.officialEmail, base.officialEmail),
    degree: pickStr(detail.degree, base.degree),
    program: pickStr(detail.program, base.program),
    graduationType: pickStr(detail.graduationType, base.graduationType),
    degreeMode: pickStr(detail.degreeMode, base.degreeMode),
    aadhaarNumber: pickStr(detail.aadhaarNumber, base.aadhaarNumber),
    facultyName: pickStr(detail.facultyName, base.facultyName),
    registrationId: pickStr(detail.registrationId, base.registrationId),
    convocationName: pickStr(detail.convocationName, base.convocationName),
    convocationDate: pickStr(detail.convocationDate, base.convocationDate),
    venueName: pickStr(detail.venueName, base.venueName),
    venueAddress: pickStr(detail.venueAddress, base.venueAddress),
    bundleId: pickStr(detail.bundleId, base.bundleId),
    row: detail.row || base.row,
    seat: detail.seat > 0 ? detail.seat : base.seat,
  }
}

// 1. GET /api/convocationstaffgraduatelist
export async function fetchConvocationStaffGraduateList(
  params: ConvocationStaffListParams = {},
  token?: string,
): Promise<ApiListResult<RawApiRecord>> {
  const query: ConvocationStaffListParams = {
    searchText: params.searchText ?? '',
    pageNo: params.pageNo ?? 0,
    recordCount: params.recordCount ?? 0,
    ...(params.convocID ? { convocID: params.convocID } : {}),
    ...(params.studentID ? { studentID: params.studentID } : {}),
    ...(params.empID ? { empID: params.empID } : {}),
    ...(params.gradTypeID ? { gradTypeID: params.gradTypeID } : {}),
    ...(params.degID ? { degID: params.degID } : {}),
    ...(params.statusID ? { statusID: params.statusID } : {}),
  }
  const raw = await apiGetStaffGraduateList(query, token)
  const items = extractApiArray(raw)
  return { items, totalCount: extractApiTotalCount(raw, items), raw }
}

// 2. GET /api/convocationstaffgraduate/{studentid}
export async function fetchConvocationStaffGraduateDetail(
  studentId: number,
  token?: string,
): Promise<RawApiRecord | null> {
  const raw = await apiGetStaffGraduateById(studentId, token)
  return extractApiRecord(raw)
}

// 3. GET /api/convocationstudentlist
export async function fetchConvocationStudentList(
  params: ConvocationStudentListParams = {},
  token?: string,
): Promise<ApiListResult<Student>> {
  const query: ConvocationStudentListParams = {
    searchText: params.searchText ?? '',
    pageNo: params.pageNo ?? 0,
    recordCount: params.recordCount ?? 0,
    ...(params.empId ? { empId: params.empId } : {}),
    ...(params.studentID ? { studentID: params.studentID } : {}),
    ...(params.statusID ? { statusID: params.statusID } : {}),
  }
  const raw = await apiGetStudentList(query, token)
  const rows = extractApiArray(raw)
  return {
    items: rows.map((row, idx) => mapApiRecordToStudent(row, idx)),
    totalCount: extractApiTotalCount(raw, rows),
    raw,
  }
}

// 4. GET /api/convocationstaffkitstatus
export async function fetchConvocationStaffKitStatus(
  params: ConvocationStaffListParams = {},
  token?: string,
): Promise<ApiListResult<RawApiRecord>> {
  const query: ConvocationStaffListParams = {
    searchText: params.searchText ?? '',
    pageNo: params.pageNo ?? 0,
    recordCount: params.recordCount ?? 0,
    ...(params.convocID ? { convocID: params.convocID } : {}),
    ...(params.studentID ? { studentID: params.studentID } : {}),
    ...(params.empID ? { empID: params.empID } : {}),
    ...(params.gradTypeID ? { gradTypeID: params.gradTypeID } : {}),
    ...(params.degID ? { degID: params.degID } : {}),
    ...(params.statusID ? { statusID: params.statusID } : {}),
  }
  const raw = await apiGetStaffKitStatus(query, token)
  const items = extractApiArray(raw)
  return { items, totalCount: extractApiTotalCount(raw, items), raw }
}

// 5. GET /api/convocationstaffseatmap
export async function fetchConvocationStaffSeatMap(
  params: ConvocationStaffSeatMapParams = {},
  token?: string,
): Promise<ApiListResult<SeatAllocation>> {
  const query: ConvocationStaffSeatMapParams = {
    ...(params.seatID ? { seatID: params.seatID } : {}),
    ...(params.empID ? { empID: params.empID } : {}),
  }
  const raw = await apiGetStaffSeatMap(query, token)
  const rows = extractApiArray(raw)
  const items = rows
    .map((row, idx) => mapApiRecordToSeatAllocation(row, idx))
    .filter((item): item is SeatAllocation => item !== null)
  return { items, totalCount: items.length, raw }
}

// 6. GET /api/convocationstaffnotification
export async function fetchConvocationStaffNotifications(
  params: ConvocationStaffNotificationParams = {},
  token?: string,
): Promise<ApiListResult<StaffNotificationItem>> {
  const query: ConvocationStaffNotificationParams = {
    searchText: params.searchText ?? '',
    pageNo: params.pageNo ?? 0,
    recordCount: params.recordCount ?? 0,
    ...(params.notificationId ? { notificationId: params.notificationId } : {}),
    ...(params.studentId ? { studentId: params.studentId } : {}),
    ...(params.empId ? { empId: params.empId } : {}),
  }
  const raw = await apiGetStaffNotification(query, token)
  const rows = extractApiArray(raw)
  return {
    items: rows.map((row, idx) => mapApiRecordToNotification(row, idx)),
    totalCount: extractApiTotalCount(raw, rows),
    raw,
  }
}

// 7. POST /api/savestaffcertificateissue
export async function submitStaffCertificateIssue(
  payload: CertificateIssueModel,
  params: SaveStaffCertificateIssueParams = {},
  token?: string,
): Promise<number> {
  const query: SaveStaffCertificateIssueParams = {
    ...(params.certificateissuestatus !== undefined && params.certificateissuestatus !== null
      ? { certificateissuestatus: params.certificateissuestatus }
      : {}),
    ...(params.eventType !== undefined && params.eventType !== null
      ? { eventType: params.eventType }
      : {}),
  }
  return apiSaveStaffCertificateIssue(payload, query, token)
}
