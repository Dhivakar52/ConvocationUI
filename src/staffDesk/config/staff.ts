export interface StaffMember {
  name: string
  employeeId: string
  role: string
  department: string
  counter: string
  gate: string
}

export const DEFAULT_STAFF: StaffMember = {
  name: 'Dr. Rajesh Kumar',
  employeeId: 'EMP9041',
  role: 'Graduation Kit Distribution Lead',
  department: 'DODE Technical Staff',
  counter: 'Graduation Kit Distribution Counter',
  gate: 'Gate 02',
}

export interface StudentRosterRecord {
  id: string
  registrationId: string
  registerNumber: string
  name: string
  degree: string
  program: string
  academicYear: string
  aadhaarNumber: string
  mobileNumber: string
  officialEmail: string
  personalEmail: string
  graduationType: string
  degreeMode: string
  convocationName: string
  convocationDate: string
  venueName: string
  venueAddress: string
  guestCount: number
  registered: boolean
  registeredAt?: string
  gownPaidAt?: string
  tagIssuedAt?: string
  gownReceivedAt?: string
  refreshmentReceivedAt?: string
  tokens: number
  bundleId: string
  facultyName: string
  assignedFacultyId?: string
  department: string
  block: string
  row: string
  seat: number
  gate: string
  paymentStatus: 'Paid' | 'Pending'
  verificationStatus: 'Verified' | 'Pending'
  tagIssued: boolean
  gownReceived: boolean
  capIssued: boolean
  refreshmentReady: boolean
  kitIssued: boolean
  gownReturned: boolean
  admittedAtGate: boolean
  admittedTime?: string
  gownReturnTime?: string
  // Graduation Day 10-step lifecycle:
  coeApproved?: boolean
  attendanceMode?: 'in_person' | 'in_absentia'
  faceVerifiedAtCheckin?: boolean
  checkinTime?: string
  attendanceRecorded?: boolean
  gownIssued?: boolean
  robeIssued?: boolean
  breakfastTokenIssued?: boolean
  breakfastTokenRedeemed?: boolean
  breakfastTime?: string
  auditoriumFaceVerified?: boolean
  auditoriumEntryTime?: string
  degreeDistributed?: boolean
  degreeDistributedAt?: string
  certificateReceived?: boolean
  certificateReceivedAt?: string
  certificateAcknowledged?: boolean
  certificateAcknowledgedAt?: string
  photoSessionCompleted?: boolean
  photoSessionAt?: string
  lunchTokenIssued?: boolean
  lunchTokenRedeemed?: boolean
  lunchTime?: string
  photoIndex: number
}

const CONVOCATION_DETAILS = {
  academicYear: '2025–2026',
  graduationType: 'Distance',
  degreeMode: 'Full Time',
  convocationName: 'Annual Convocation 2026',
  convocationDate: '27 November 2026',
  venueName: 'Dr. T. P. Ganesan Auditorium',
  venueAddress: 'SRM Institute of Science and Technology, Kattankulathur, Chennai — 603203',
  registered: true,
  registeredAt: '18 September 2026, 10:30 AM',
  gownPaidAt: '18 September 2026, 10:34 AM',
} as const

// Reuse the same sample contact and check-in data for each department's 13 graduates.
const STUDENT_DETAILS = [
  {
    aadhaarNumber: 'XXXX XXXX 4242',
    mobileNumber: '+91 98765 43210',
    tagIssuedAt: '27 November 2026, 08:18 AM',
    gownReceivedAt: '27 November 2026, 08:25 AM',
    refreshmentReceivedAt: '27 November 2026, 11:45 AM',
    tokens: 2,
    gownReturned: false,
    admittedTime: '08:42 AM',
    checkinTime: '08:15 AM',
    breakfastTime: '08:45 AM',
    auditoriumEntryTime: '08:55 AM',
  },
  {
    aadhaarNumber: 'XXXX XXXX 6118',
    mobileNumber: '+91 98401 22334',
    tagIssuedAt: '27 November 2026, 08:22 AM',
    gownReceivedAt: '27 November 2026, 08:31 AM',
    refreshmentReceivedAt: '27 November 2026, 11:52 AM',
    tokens: 2,
    graduationType: 'Online',
    gownReturned: true,
    gownReturnTime: '03:15 PM',
    admittedTime: '08:50 AM',
    checkinTime: '08:20 AM',
    breakfastTime: '08:50 AM',
    auditoriumEntryTime: '09:00 AM',
    photoSessionAt: '11:15 AM',
    lunchTime: '12:30 PM',
  },
  {
    aadhaarNumber: 'XXXX XXXX 9087',
    mobileNumber: '+91 98842 77109',
    tokens: 0,
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1733',
    mobileNumber: '+91 97910 88221',
    tagIssuedAt: '27 November 2026, 08:28 AM',
    refreshmentReceivedAt: '27 November 2026, 12:05 PM',
    tokens: 1,
    graduationType: 'Online',
    gownReturned: false,
    checkinTime: '08:25 AM',
  },
  {
    aadhaarNumber: 'XXXX XXXX 3901',
    mobileNumber: '+91 99620 11448',
    tagIssuedAt: '27 November 2026, 08:12 AM',
    gownReceivedAt: '27 November 2026, 08:19 AM',
    refreshmentReceivedAt: '27 November 2026, 11:38 AM',
    tokens: 2,
    gownReturned: false,
    admittedTime: '08:35 AM',
    checkinTime: '08:10 AM',
    breakfastTime: '08:30 AM',
    auditoriumEntryTime: '08:40 AM',
  },
  {
    aadhaarNumber: 'XXXX XXXX 1016',
    mobileNumber: '+91 98408 31016',
    tokens: 0,
    graduationType: 'Online',
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1027',
    mobileNumber: '+91 98408 31027',
    tokens: 0,
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1038',
    mobileNumber: '+91 98408 31038',
    tokens: 0,
    graduationType: 'Online',
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1049',
    mobileNumber: '+91 98408 31049',
    tokens: 0,
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1050',
    mobileNumber: '+91 98408 31050',
    tokens: 0,
    graduationType: 'Online',
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1061',
    mobileNumber: '+91 98408 31061',
    tokens: 2,
    gownReturned: false,
    admittedTime: '08:48 AM',
    checkinTime: '08:18 AM',
    breakfastTime: '08:42 AM',
    auditoriumEntryTime: '08:52 AM',
  },
  {
    aadhaarNumber: 'XXXX XXXX 1072',
    mobileNumber: '+91 98408 31072',
    tokens: 0,
    graduationType: 'Online',
    gownReturned: false,
  },
  {
    aadhaarNumber: 'XXXX XXXX 1083',
    mobileNumber: '+91 98408 31083',
    tokens: 0,
    gownReturned: false,
  },
]

const FACULTY_STUDENT_GROUPS = [
  {
    facultyId: 'fac-mca',
    facultyName: 'Dr. Kavitha Raman',
    degree: 'MCA',
    program: 'Master of Computer Applications',
    department: 'MCA',
    rows: ['A', 'B'],
    names: [
      'Aadhithya Raj', 'Aishwarya Nair', 'Akash Kumar', 'Anjali Menon', 'Arjun Reddy',
      'Bhavya Iyer', 'Deepak Suresh', 'Divya Krishnan', 'Gokul Raj', 'Harini Prasad',
      'Karthik Subramanian', 'Keerthana Ravi', 'Manoj Varma',
    ],
  },
  {
    facultyId: 'fac-mcom',
    facultyName: 'Dr. Arvind Narayanan',
    degree: 'M.Com',
    program: 'Master of Commerce',
    department: 'M.Com',
    rows: ['C', 'D'],
    names: [
      'Meera Nair', 'Nithin Joseph', 'Pooja Sharma', 'Pranav Bhat', 'Radhika Rao',
      'Rahul Suresh', 'Reshma Pillai', 'Rohit Kulkarni', 'Sanjana Bose', 'Shreya Gupta',
      'Siddharth Jain', 'Sneha Kapoor', 'Surya Narayanan',
    ],
  },
  {
    facultyId: 'fac-bca',
    facultyName: 'Dr. Nandhini Iyer',
    degree: 'BCA',
    program: 'Bachelor of Computer Applications',
    department: 'BCA',
    rows: ['E', 'F'],
    names: [
      'Tanya Singh', 'Varun Kumar', 'Vidya Lakshmi', 'Vijay Anand', 'Vishal Patel',
      'Yamini Reddy', 'Zoya Khan', 'Abhinav Menon', 'Ananya Iyer', 'Ashwin Raj',
      'Deepa Nair', 'Farhan Ali', 'Gayathri Srinivasan',
    ],
  },
] as const

export const INITIAL_ROSTER: StudentRosterRecord[] = FACULTY_STUDENT_GROUPS.flatMap((group, groupIndex) =>
  group.names.map((name, studentIndex) => {
    const template = STUDENT_DETAILS[studentIndex]
    const globalIndex = groupIndex * 13 + studentIndex
    const emailName = name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')
    const row = studentIndex < 7 ? group.rows[0] : group.rows[1]
    const seat = studentIndex < 7 ? studentIndex + 1 : studentIndex - 6

    return {
      ...CONVOCATION_DETAILS,
      ...template,
      verificationStatus: 'Verified' as const,
      paymentStatus: 'Paid' as const,
      coeApproved: true,
      attendanceMode: 'in_person' as const,
      id: `${group.facultyId}-student-${studentIndex + 1}`,
      registrationId: `CONV-2026-${12001 + globalIndex}`,
      registerNumber: `EA2026${String(groupIndex + 1).padStart(2, '0')}${String(studentIndex + 1).padStart(4, '0')}`,
      name,
      degree: group.degree,
      program: group.program,
      department: group.department,
      officialEmail: `${emailName}@srmist.edu.in`,
      personalEmail: `${emailName}@gmail.com`,
      guestCount: 1,
      bundleId: `BND-2026-${12001 + globalIndex}`,
      facultyName: group.facultyName,
      assignedFacultyId: group.facultyId,
      block: 'Front',
      row,
      seat,
      gate: groupIndex === 0 ? 'Gate 01' : groupIndex === 1 ? 'Gate 02' : 'Gate 03',
      photoIndex: globalIndex,
      // Default: all kit/attendance items issued (green) except Degree Certificate
      faceVerifiedAtCheckin: true,
      attendanceRecorded: true,
      checkinTime: template?.checkinTime || '08:15 AM',
      gownIssued: true,
      gownReceivedAt: template?.gownReceivedAt || '27 November 2026, 08:19 AM',
      robeIssued: true,
      breakfastTokenIssued: true,
      lunchTokenIssued: true,
      tagIssued: true,
      gownReceived: true,
      capIssued: true,
      refreshmentReady: true,
      kitIssued: true,
      degreeDistributed: false,
      degreeDistributedAt: undefined,
      // Default: Token Validation & Auditorium Entry (all 3 green)
      breakfastTokenRedeemed: true,
      breakfastTime: template?.breakfastTime || '08:45 AM',
      lunchTokenRedeemed: true,
      lunchTime: template?.lunchTime || '01:15 PM',
      photoSessionCompleted: true,
      photoSessionAt: template?.photoSessionAt || '12:30 PM',
      auditoriumFaceVerified: true,
      admittedAtGate: true,
      auditoriumEntryTime: template?.auditoriumEntryTime || '09:15 AM',
      admittedTime: template?.admittedTime || '09:15 AM',
    }
  }),
)
