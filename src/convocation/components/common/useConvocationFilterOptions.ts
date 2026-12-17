import { students } from '../../data/mockData'

export interface DegreeFilterOption {
  totalCount: number
  id: number
  name: string
}

export interface ProgramFilterOption {
  totalCount: number
  id: number
  name: string
}

const countBy = (value: string, selector: (student: (typeof students)[number]) => string) =>
  students.filter((student) => selector(student) === value).length

const uniqueValues = (selector: (student: (typeof students)[number]) => string) =>
  [...new Set(students.map(selector).filter(Boolean))].sort((left, right) =>
    left.localeCompare(right),
  )

const degrees: DegreeFilterOption[] = uniqueValues((student) => student.degree || '').map(
  (name, index) => ({
    id: index + 1,
    name,
    totalCount: countBy(name, (student) => student.degree || ''),
  }),
)

const programs: ProgramFilterOption[] = uniqueValues(
  (student) => student.program || student.department || '',
).map((name, index) => ({
  id: index + 1,
  name,
  totalCount: countBy(name, (student) => student.program || student.department || ''),
}))

export function useConvocationFilterOptions() {
  return {
    degrees,
    programs,
    loading: false,
    degreeError: null,
    programError: null,
  }
}
