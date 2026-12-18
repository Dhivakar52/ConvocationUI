import { Armchair, ClipboardCheck, PackageCheck, Users } from 'lucide-react'

export const staffPages = [
  { id: 'instructions', label: 'Student Instructions', title: 'Student Instructions', icon: ClipboardCheck },
  { id: 'roster', label: 'Graduate List', title: 'COE-Approved Graduate List', icon: Users },
  { id: 'counter', label: 'In-Person Check & Kit Desk', title: 'In-Person Check & Graduation Kit', icon: PackageCheck },
  { id: 'seating', label: 'Seating & Faculty Allocation', title: 'Seating & Faculty Allocation', icon: Armchair },
] as const
