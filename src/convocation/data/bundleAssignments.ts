import type { Student } from '../types'

export const BUNDLE_ASSIGNMENTS_STORAGE_KEY = 'convocation-certificate-bundle-assignments-v2'

export const BUNDLE_STAFF_OPTIONS = [
  'Dr. G. Venkataraman (Dean MBA)',
  'Prof. Deepa Nair',
  'Dr. S. Alok',
  'Dr. Anitha Selvan (HOD MCA)',
  'Prof. Rajesh V.',
  'Dr. C. Kavitha',
  'Dr. Ramesh Kumar (HOD BCA)',
  'Prof. S. Meenakshi',
  'Dr. P. Suresh',
  'Dr. K. Balaji (Dean Mgmt)',
  'Prof. Preethi Sundar',
  'Dr. M. Mohan',
] as const

export interface CertificateBundleGroup {
  id: string
  students: Student[]
}

const bundleFirstNames = [
  'Aarav', 'Priyanka', 'Rohan', 'Ananya', 'Kavin',
  'Meera', 'Sanjay', 'Divya', 'Rahul', 'Nithya',
]

const bundleLastNames = [
  'Menon', 'Nair', 'Krishnan', 'Rao', 'Kumar',
  'Suresh', 'Iyer', 'Prakash', 'Verma', 'Sharma',
]

export function createCertificateBundleRoster(
  sourceStudents: Student[],
  bundleCount = 10,
): Student[] {
  if (sourceStudents.length === 0) return []

  return Array.from({ length: bundleCount * 10 }, (_, index) => {
    const template = sourceStudents[index % sourceStudents.length]
    const firstName = bundleFirstNames[index % bundleFirstNames.length]
    const lastName = bundleLastNames[Math.floor(index / bundleFirstNames.length) % bundleLastNames.length]
    const serial = String(index + 1).padStart(4, '0')
    const emailName = `${firstName}.${lastName}.${serial}`.toLowerCase()

    return {
      ...template,
      id: `EA2026BND${serial}`,
      registrationNumber: `EA2026BND${serial}`,
      name: `${firstName} ${lastName}`,
      email: `${emailName}@srmist.edu.in`,
      officialEmail: `${emailName}@srmist.edu.in`,
      personalEmail: `${emailName}@gmail.com`,
      bundleId: undefined,
      facultyAssigned: undefined,
      bundleStatus: 'Pending',
    }
  })
}

export function buildCertificateBundleGroups(students: Student[]): CertificateBundleGroup[] {
  const groups: CertificateBundleGroup[] = []
  let cursor = 0

  while (cursor < students.length) {
    const remaining = students.length - cursor
    let groupSize = Math.min(10, remaining)

    if (remaining > 13 && remaining - groupSize < 10) {
      groupSize = remaining - 10
    } else if (remaining <= 13) {
      groupSize = remaining
    }

    groups.push({
      id: `BND-2026-${String(groups.length + 1).padStart(3, '0')}`,
      students: students.slice(cursor, cursor + groupSize),
    })
    cursor += groupSize
  }

  return groups
}

export function readBundleAssignments(): Record<string, string> {
  try {
    return JSON.parse(
      window.localStorage.getItem(BUNDLE_ASSIGNMENTS_STORAGE_KEY) || '{}',
    ) as Record<string, string>
  } catch {
    return {}
  }
}

export function saveBundleAssignments(assignments: Record<string, string>) {
  try {
    window.localStorage.setItem(BUNDLE_ASSIGNMENTS_STORAGE_KEY, JSON.stringify(assignments))
  } catch {
    // Page state remains usable when browser storage is unavailable.
  }

  window.dispatchEvent(
    new CustomEvent('convocation-bundle-assignments-updated', { detail: assignments }),
  )
}
