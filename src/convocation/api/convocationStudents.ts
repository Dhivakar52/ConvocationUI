import type { GuestInfo, Student } from '../types'
import { getConvocationStudents as fetchConvocationStudents } from '../../services/servicesApi'

export interface ConvocationStudentRequest {
  searchText?: string
  pageNo?: number
  recordCount?: number
  convocID?: number | null
  studentID?: number | null
  gradTypeID?: number | null
  degID?: number | null
  statusID?: number | null
}

interface ConvocationGuestResponse {
  guest_name?: string | null
  name?: string | null
  relationship?: string | null
  guest_relationship?: string | null
  mobile_no?: string | null
  mobile?: string | null
  aadhar_no?: string | null
  aadhar?: string | null
  aadhar_status?: string | null
}

export interface ConvocationStudentResponse {
  total_count: number
  student_id: number
  student_name: string
  stud_reg_no: string | null
  academic_year: string | null
  aadhar_no: string | null
  mobile_no: string | null
  officialmail_id: string | null
  personal_email: string | null
  stud_degree: string | null
  stud_program: string | null
  grad_type: string | null
  is_degree_online: string | boolean | number | null
  convocation_name: string | null
  convocation_date: string | null
  venue_name: string | null
  venue_address: string | null
  convoc_reg_no: string | null
  guest_count: number | null
  seat_id: number | null
  is_registered: string | boolean | number | null
  registered_at: string | null
  is_gown_paid: string | boolean | number | null
  gown_paid_at: string | null
  is_tag_issued: string | boolean | number | null
  tag_issued_at: string | null
  is_gown_received: string | boolean | number | null
  gown_received_at: string | null
  is_gown_returned: string | boolean | number | null
  gown_returned_at: string | null
  is_refreshment_received: string | boolean | number | null
  refreshment_received_at: string | null
  tokens: string | null
  seat_no: string | null
  bundle_id: string | null
  faculty_name: string | null
  student_guest_details: ConvocationGuestResponse[] | null
}

const clean = (value: unknown) => String(value ?? '').trim()

const yesNo = (value: unknown): 'Yes' | 'No' => {
  const normalized = clean(value).toLowerCase()
  return ['yes', 'y', 'true', '1', 'online'].includes(normalized) ? 'Yes' : 'No'
}

const inferLevel = (record: ConvocationStudentResponse): 'UG' | 'PG' => {
  const value = `${clean(record.grad_type)} ${clean(record.stud_degree)} ${clean(record.stud_program)}`.toUpperCase()
  return /\b(PG|MCA|MBA|M\.PHARM|MSC|M\.SC|MTECH|M\.TECH)\b/.test(value) ? 'PG' : 'UG'
}

const getInitials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

const mapGuest = (guest: ConvocationGuestResponse): GuestInfo => ({
  name: clean(guest.guest_name ?? guest.name) || '—',
  relationship: clean(guest.guest_relationship ?? guest.relationship) || '—',
  mobile: clean(guest.mobile_no ?? guest.mobile) || '—',
  aadhar: clean(guest.aadhar_no ?? guest.aadhar) || '—',
  aadharStatus: clean(guest.aadhar_status) || 'Not Submitted',
})

export const mapConvocationStudent = (record: ConvocationStudentResponse): Student => {
  const name = clean(record.student_name) || `Student ${record.student_id}`
  const registered = yesNo(record.is_registered)
  const gownPaid = yesNo(record.is_gown_paid)
  const tagIssued = yesNo(record.is_tag_issued)
  const seatNumber = clean(record.seat_no)
  const degreeOnlineValue = clean(record.is_degree_online).toLowerCase()
  const degreeMode = degreeOnlineValue
    ? (['yes', 'y', 'true', '1', 'online'].includes(degreeOnlineValue) ? 'Online' : 'In-Person')
    : undefined

  const cleanRegNo = clean(record.stud_reg_no)
  const resolvedRegNo = cleanRegNo
    ? (cleanRegNo.startsWith('RA') ? cleanRegNo.replace(/^RA/i, 'EA') : cleanRegNo)
    : `EA2211003010${801 + (Number(record.student_id || 0) % 1000)}`

  return {
    id: cleanRegNo ? (cleanRegNo.startsWith('RA') ? cleanRegNo.replace(/^RA/i, 'EA') : cleanRegNo) : String(record.student_id),
    name,
    department: clean(record.stud_program) || clean(record.stud_degree) || clean(record.grad_type) || '—',
    email: clean(record.officialmail_id),
    payment: gownPaid === 'Yes' ? 'Paid' : 'Pending',
    registration: registered === 'Yes' ? 'Complete' : 'Pending',
    verification: registered === 'Yes' ? 'Verified' : 'Pending',
    seat: seatNumber || 'Not applicable',
    tag: tagIssued === 'Yes' ? 'Issued' : 'Pending',
    avatar: getInitials(name),
    degree: clean(record.stud_degree),
    level: inferLevel(record),
    onlineCourse: clean(record.stud_program) || clean(record.stud_degree),
    program: clean(record.stud_program) || clean(record.stud_degree),
    registrationNumber: resolvedRegNo,
    officialEmail: clean(record.officialmail_id),
    personalEmail: clean(record.personal_email),
    mobileNumber: clean(record.mobile_no),
    degreeRegistered: registered,
    photoReceived: 'No',
    degreeMode,
    convocationRegistered: registered,
    convocationGownPaid: gownPaid,
    numberOfGuests: Math.min(Math.max(Number(record.guest_count ?? 0), 0), 1),
    guestCount: Math.min(Math.max(Number(record.guest_count ?? 0), 0), 1),
    guests: Array.isArray(record.student_guest_details)
      ? record.student_guest_details.slice(0, 1).map(mapGuest)
      : [],
    seatNumber: seatNumber || 'Not applicable',
    gownReceived: yesNo(record.is_gown_received),
    gownReturn: yesNo(record.is_gown_returned),
    tagIssued,
    refreshmentReceived: yesNo(record.is_refreshment_received),
    bundleId: clean(record.bundle_id),
    facultyAssigned: clean(record.faculty_name),
    totalCount: Number(record.total_count ?? 0),
    academicYear: clean(record.academic_year),
    aadharNumber: clean(record.aadhar_no),
    graduationType: clean(record.grad_type),
    convocationName: clean(record.convocation_name),
    convocationDate: clean(record.convocation_date),
    venueName: clean(record.venue_name),
    venueAddress: clean(record.venue_address),
    convocationRegistrationNumber: clean(record.convoc_reg_no),
    seatId: record.seat_id,
    registeredAt: record.registered_at,
    gownPaidAt: record.gown_paid_at,
    tagIssuedAt: record.tag_issued_at,
    gownReceivedAt: record.gown_received_at,
    gownReturnedAt: record.gown_returned_at,
    refreshmentReceivedAt: record.refreshment_received_at,
    tokens: clean(record.tokens),
    source: 'api',
  }
}

const extractRows = (response: unknown): ConvocationStudentResponse[] => {
  if (Array.isArray(response)) return response as ConvocationStudentResponse[]

  if (response && typeof response === 'object') {
    const body = response as Record<string, unknown>
    for (const key of ['data', 'result', 'records']) {
      if (Array.isArray(body[key])) return body[key] as ConvocationStudentResponse[]
    }
  }

  return []
}

export async function getConvocationStudents(
  request: ConvocationStudentRequest = {},
  token?: string,
): Promise<Student[]> {
  const params = new URLSearchParams()
  const values: Required<ConvocationStudentRequest> = {
    searchText: request.searchText ?? '',
    pageNo: request.pageNo ?? 0,
    recordCount: request.recordCount ?? 0,
    convocID: request.convocID ?? null,
    studentID: request.studentID ?? null,
    gradTypeID: request.gradTypeID ?? null,
    degID: request.degID ?? null,
    statusID: request.statusID ?? null,
  }

  Object.entries(values).forEach(([key, value]) => {
    params.set(key, value === null ? '' : String(value))
  })

  const response = await fetchConvocationStudents(params, token)

  return extractRows(response).map(mapConvocationStudent)
}
