/**
 * Core Application Type Definitions
 * Following international clean architecture standards.
 */

// Note: Dashboard is commented out and hidden from active navigation as requested.
export type ActivePage =
  | 'Student List'
  | 'Seat List'
  | 'Registration Desk'
  | 'Attendance'
  | 'Assign Bundle ID'
  | 'Gown Receive and return'
  | 'Refreshments'
  | 'Certificate Bundle'
  | 'Queries and Supports'
  | 'Registration Link'
  | 'Students'
  | 'Student'
  | 'Verification'

export type Page = ActivePage

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral'

export interface Student {
  id: string
  name: string
  department: string
  email: string
  payment: 'Paid' | 'Pending'
  registration: 'Complete' | 'Pending'
  verification: 'Verified' | 'Failed' | 'Pending'
  seat: string
  tag: 'Issued' | 'Pending'
  avatar: string
  photoUrl?: string

  // Spreadsheet Registry Fields
  degree?: string
  level?: 'UG' | 'PG'
  onlineCourse?: 'BCA' | 'BBA' | 'MCA' | 'MBA' | string
  duration?: '3 Years' | '2 Years' | string
  program?: string
  registrationNumber?: string
  officialEmail?: string
  personalEmail?: string
  mobileNumber?: string
  degreeRegistered?: 'Yes' | 'No'
  photoReceived?: 'Yes' | 'No'
  degreeMode?: 'In-Person' | 'Online'
  convocationRegistered?: 'Yes' | 'No'
  convocationGownPaid?: 'Yes' | 'No'
  numberOfGuests?: number
  guestName?: string
  guestRelationship?: string
  guestMobile?: string
  guestCount?: number
  guestAadhar?: string
  guestAadharStatus?: 'Verified' | 'Pending' | 'Not Submitted' | string
  guests?: GuestInfo[]
  seatNumber?: string
  gownReceived?: 'Yes' | 'No' | 'Pending'
  gownReturn?: 'Yes' | 'No' | 'Pending'
  tagIssued?: 'Yes' | 'No'
  refreshmentToken?: 'Yes' | 'No'
  refreshmentReceived?: 'Yes' | 'No'
  bundleId?: string
  facultyAssigned?: string
  bundleStatus?: 'Handed Over' | 'Pending' | string

  // Convocation student API fields
  studentId?: number
  empId?: number | null
  totalCount?: number
  academicYear?: string
  aadharNumber?: string
  graduationType?: string
  convocationName?: string
  convocationDate?: string
  venueName?: string
  venueAddress?: string
  convocationRegistrationNumber?: string
  seatId?: number | null
  registeredAt?: string | null
  gownPaidAt?: string | null
  tagIssuedAt?: string | null
  gownReceivedAt?: string | null
  gownReturnedAt?: string | null
  refreshmentReceivedAt?: string | null
  isCertificateIssued?: 'Yes' | 'No'
  certificateIssuedAt?: string | null
  isCoeHandover?: 'Yes' | 'No'
  coeHandoverAt?: string | null
  tokens?: string
  source?: 'api' | 'mock'
}

export interface GuestInfo {
  name: string
  relationship: string
  mobile: string
  aadhar: string
  aadharStatus?: 'Verified' | 'Pending' | 'Not Submitted' | string
}

export interface Department {
  label: string
  short: string
  value: number
  students: number
  color: string
  level?: 'UG' | 'PG' | string
  duration?: string
}

export type TicketCategory =
  | 'Seating'
  | 'Payment'
  | 'Convocation Pass'
  | 'Gown'
  | 'Certificate'
  | 'General'
  | string

export type TicketStatus = 'Responded' | 'Resolved' | 'Pending' | 'Open'

export interface TicketAttachment {
  name: string
  size: string
  type?: string
  url?: string
}

export interface TicketComment {
  id: string
  senderRole: 'Student' | 'Administrator' | 'Staff'
  senderName: string
  channel: 'Portal' | 'Email' | 'Phone'
  timestamp: string
  message: string
  attachments?: TicketAttachment[]
}

export interface SupportTicket {
  id: string // e.g., 'QRY-2026-0151'
  subject: string
  category: TicketCategory
  raised: string
  status: TicketStatus
  replies: number
  student: {
    name: string
    email: string
    regNo?: string
    phone?: string
  }
  comments: TicketComment[]
}
