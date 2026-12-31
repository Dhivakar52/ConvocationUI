import { STAFF_KIT_COUNTER_MOCK } from '../../staffDesk/config/staffDeskMock'
import { students as convocationMockStudents } from './mockData'

export type BundleStudentIssueStatus =
  | '0/4 Issued'
  | '1/4 Issued'
  | '2/4 Issued'
  | '3/4 Issued'
  | 'Kit Issued'

export type BundleIssueStatus = 'Completed' | 'In Progress' | 'Pending'

export type BundleStudyMode = 'OE' | 'DE'

export interface CertificateBundleFaculty {
  facultyId: string
  facultyName: string
  department: string
}

export interface CertificateBundleStudent {
  id: string
  bundleId: string
  registrationNumber: string
  rollNo: string
  name: string
  degree: string
  program: string
  studyMode: BundleStudyMode
  officialEmail: string
  mobileNumber: string
  photoIndex: number
  issuedCount: 0 | 1 | 2 | 3 | 4
  issueStatus: BundleStudentIssueStatus
  certificateHandedOver: boolean
}

export interface CertificateBundleRecord {
  bundleId: string
  bundleName: string
  bundleCount: number
  studyMode: BundleStudyMode
  degree: string
  issueStatus: BundleIssueStatus
  facultyId: string | null
  facultyAssigned: string | null
  students: CertificateBundleStudent[]
}

export const MOCK_BUNDLE_FACULTIES: CertificateBundleFaculty[] = [
  { facultyId: 'FAC-1001', facultyName: 'Dr. R. Subramanian', department: 'Computer Science' },
  { facultyId: 'FAC-1002', facultyName: 'Dr. M. Kavitha', department: 'Computer Applications' },
  { facultyId: 'FAC-1003', facultyName: 'Dr. G. Venkataraman', department: 'Management Studies' },
  { facultyId: 'FAC-1004', facultyName: 'Prof. Deepa Nair', department: 'Management Studies' },
  { facultyId: 'FAC-1005', facultyName: 'Dr. Anitha Selvan', department: 'Computer Applications' },
  { facultyId: 'FAC-1006', facultyName: 'Prof. Rajesh V.', department: 'Commerce' },
  { facultyId: 'FAC-1007', facultyName: 'Dr. Ramesh Kumar', department: 'Computer Applications' },
  { facultyId: 'FAC-1008', facultyName: 'Prof. S. Meenakshi', department: 'Business Administration' },
  { facultyId: 'FAC-1009', facultyName: 'Dr. P. Suresh', department: 'Commerce' },
  { facultyId: 'FAC-1010', facultyName: 'Dr. K. Balaji', department: 'Management Studies' },
  { facultyId: 'FAC-1011', facultyName: 'Prof. Preethi Sundar', department: 'Computer Science' },
  { facultyId: 'FAC-1012', facultyName: 'Dr. S. Alok', department: 'Business Administration' },
]

const getStudentIssueLabel = (issuedCount: 0 | 1 | 2 | 3 | 4): BundleStudentIssueStatus =>
  issuedCount === 4 ? 'Kit Issued' : `${issuedCount}/4 Issued`

const computeBundleIssueStatus = (students: CertificateBundleStudent[]): BundleIssueStatus => {
  if (students.length === 0) return 'Pending'
  const kitIssuedCount = students.filter((s) => s.issuedCount === 4).length
  const anyIssued = students.some((s) => s.issuedCount > 0)
  if (kitIssuedCount === students.length) return 'Completed'
  if (anyIssued) return 'In Progress'
  return 'Pending'
}

// Extract the 10 primary counter-queue student records from STAFF_KIT_COUNTER_MOCK
const PRIMARY_TEN_STUDENTS = STAFF_KIT_COUNTER_MOCK.filter((rec) =>
  rec.registerNumber.startsWith('RA23110030101'),
).slice(0, 10)

const PRIMARY_BUNDLE_ISSUE_ORDER = [
  'RA2311003010103', // Pranav Subramanian R - 3/4 Issued
  'RA2311003010104', // Sneha Krishnamurthy - 1/4 Issued
  'RA2311003010106', // Meenakshi Sundaram V - 0/4 Issued
  'RA2311003010108', // Keerthana Rajendran - 2/4 Issued
  'RA2311003010110', // Ananya Deshmukh P - 0/4 Issued
  'RA2311003010101', // Charitha Aluru - Kit Issued
  'RA2311003010102', // Divya Bharathi K - Kit Issued
  'RA2311003010105', // Vikramaditya Menon - Kit Issued
  'RA2311003010107', // Harishankar Venkatesh - Kit Issued
  'RA2311003010109', // Siddharth Balakrishnan - Kit Issued
]

const PRIMARY_ISSUED_COUNTS: Record<string, 0 | 1 | 2 | 3 | 4> = {
  RA2311003010103: 3,
  RA2311003010104: 1,
  RA2311003010106: 0,
  RA2311003010108: 2,
  RA2311003010110: 0,
  RA2311003010101: 4,
  RA2311003010102: 4,
  RA2311003010105: 4,
  RA2311003010107: 4,
  RA2311003010109: 4,
}

const buildPrimaryBundleStudents = (
  bundleId: string,
  studyMode: BundleStudyMode,
): CertificateBundleStudent[] => {
  const byReg = new Map(PRIMARY_TEN_STUDENTS.map((s) => [s.registerNumber, s] as const))
  return PRIMARY_BUNDLE_ISSUE_ORDER.map((regNo, idx) => {
    const base = byReg.get(regNo) ?? PRIMARY_TEN_STUDENTS[idx % PRIMARY_TEN_STUDENTS.length]
    const issuedCount = PRIMARY_ISSUED_COUNTS[regNo] ?? 4
    return {
      id: `${bundleId}-${base.id}`,
      bundleId,
      registrationNumber: base.registerNumber,
      rollNo: base.id,
      name: base.name,
      degree: base.degree,
      program: base.program,
      studyMode,
      officialEmail: base.officialEmail,
      mobileNumber: base.mobileNumber,
      photoIndex: base.photoIndex,
      issuedCount,
      issueStatus: getStudentIssueLabel(issuedCount),
      certificateHandedOver: issuedCount === 4,
    }
  })
}

const EXTRA_STUDENT_POOL = [
  ...convocationMockStudents.map((s, idx) => ({
    name: s.name,
    regPrefix: s.registrationNumber || s.id,
    email: s.officialEmail || s.email,
    mobile: s.mobileNumber || '9840100100',
    photoIndex: (idx + 10) % 42,
  })),
  ...PRIMARY_TEN_STUDENTS.map((s, idx) => ({
    name: s.name,
    regPrefix: s.registerNumber,
    email: s.officialEmail,
    mobile: s.mobileNumber,
    photoIndex: (s.photoIndex + idx + 15) % 42,
  })),
]

const buildBundleStudents = (
  bundleId: string,
  bundleNumber: number,
  count: number,
  degree: string,
  program: string,
  studyMode: BundleStudyMode,
  statusPattern: ReadonlyArray<0 | 1 | 2 | 3 | 4>,
): CertificateBundleStudent[] => {
  return Array.from({ length: count }, (_, idx) => {
    const template = EXTRA_STUDENT_POOL[(bundleNumber * 7 + idx) % EXTRA_STUDENT_POOL.length]
    const serial = String(idx + 1).padStart(3, '0')
    const batchCode = String(bundleNumber).padStart(2, '0')
    const registrationNumber = `RA23110${batchCode}01${serial}`
    const rollNo = `99${batchCode}${serial}`
    const issuedCount = statusPattern[idx % statusPattern.length]
    const cleanNameSlug = template.name.toLowerCase().replace(/[^a-z0-9]+/g, '.')

    return {
      id: `${bundleId}-${rollNo}`,
      bundleId,
      registrationNumber,
      rollNo,
      name: template.name,
      degree,
      program,
      studyMode,
      officialEmail: `${cleanNameSlug}.${rollNo}@srmist.edu.in`,
      mobileNumber: template.mobile,
      photoIndex: (template.photoIndex + bundleNumber + idx) % 42,
      issuedCount,
      issueStatus: getStudentIssueLabel(issuedCount),
      certificateHandedOver: issuedCount === 4,
    }
  })
}

interface BundleBlueprint {
  bundleId: string
  bundleCount: number
  studyMode: BundleStudyMode
  degree: string
  program: string
  facultyId: string | null
  statusPattern: ReadonlyArray<0 | 1 | 2 | 3 | 4>
  usePrimaryQueue?: boolean
}

const BUNDLE_BLUEPRINTS: BundleBlueprint[] = [
  {
    bundleId: 'BND-2026-001',
    bundleCount: 10,
    studyMode: 'DE',
    degree: 'MBA',
    program: 'Master of Business Administration',
    facultyId: null,
    statusPattern: [3, 1, 0, 2, 0, 4, 4, 4, 4, 4],
    usePrimaryQueue: true,
  },
  {
    bundleId: 'BND-2026-002',
    bundleCount: 10,
    studyMode: 'OE',
    degree: 'MCA',
    program: 'Master of Computer Applications',
    facultyId: 'FAC-1002',
    statusPattern: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  },
  {
    bundleId: 'BND-2026-003',
    bundleCount: 12,
    studyMode: 'DE',
    degree: 'BBA',
    program: 'Bachelor of Business Administration',
    facultyId: 'FAC-1004',
    statusPattern: [2, 3, 4, 1, 4, 0, 4, 2, 4, 3, 4, 1],
  },
  {
    bundleId: 'BND-2026-004',
    bundleCount: 8,
    studyMode: 'OE',
    degree: 'BCA',
    program: 'Bachelor of Computer Applications',
    facultyId: null,
    statusPattern: [0, 0, 0, 0, 0, 0, 0, 0],
  },
  {
    bundleId: 'BND-2026-005',
    bundleCount: 10,
    studyMode: 'DE',
    degree: 'M.Com',
    program: 'Master of Commerce',
    facultyId: 'FAC-1006',
    statusPattern: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  },
  {
    bundleId: 'BND-2026-006',
    bundleCount: 11,
    studyMode: 'OE',
    degree: 'MBA',
    program: 'Master of Business Administration',
    facultyId: 'FAC-1003',
    statusPattern: [3, 4, 2, 4, 1, 4, 0, 3, 4, 2, 4],
  },
  {
    bundleId: 'BND-2026-007',
    bundleCount: 9,
    studyMode: 'DE',
    degree: 'MCA',
    program: 'Master of Computer Applications',
    facultyId: null,
    statusPattern: [1, 2, 0, 3, 1, 4, 0, 2, 1],
  },
  {
    bundleId: 'BND-2026-008',
    bundleCount: 10,
    studyMode: 'OE',
    degree: 'B.Com',
    program: 'Bachelor of Commerce',
    facultyId: 'FAC-1009',
    statusPattern: [4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  },
  {
    bundleId: 'BND-2026-009',
    bundleCount: 10,
    studyMode: 'DE',
    degree: 'BBA',
    program: 'Bachelor of Business Administration',
    facultyId: null,
    statusPattern: [0, 0, 1, 0, 2, 0, 0, 1, 0, 0],
  },
  {
    bundleId: 'BND-2026-010',
    bundleCount: 8,
    studyMode: 'OE',
    degree: 'BCA',
    program: 'Bachelor of Computer Applications',
    facultyId: 'FAC-1007',
    statusPattern: [4, 3, 4, 2, 4, 4, 3, 4],
  },
]

const FACULTY_BY_ID = new Map(
  MOCK_BUNDLE_FACULTIES.map((fac) => [fac.facultyId, fac] as const),
)

export const INITIAL_CERTIFICATE_BUNDLES: CertificateBundleRecord[] = BUNDLE_BLUEPRINTS.map(
  (blueprint, index) => {
    const bundleStudents = blueprint.usePrimaryQueue
      ? buildPrimaryBundleStudents(blueprint.bundleId, blueprint.studyMode)
      : buildBundleStudents(
          blueprint.bundleId,
          index + 1,
          blueprint.bundleCount,
          blueprint.degree,
          blueprint.program,
          blueprint.studyMode,
          blueprint.statusPattern,
        )
    const faculty = blueprint.facultyId
      ? FACULTY_BY_ID.get(blueprint.facultyId) ?? null
      : null

    return {
      bundleId: blueprint.bundleId,
      bundleName: blueprint.bundleId,
      bundleCount: bundleStudents.length,
      studyMode: blueprint.studyMode,
      degree: blueprint.degree,
      issueStatus: computeBundleIssueStatus(bundleStudents),
      facultyId: faculty ? faculty.facultyId : null,
      facultyAssigned: faculty ? faculty.facultyName : null,
      students: bundleStudents,
    }
  },
)
