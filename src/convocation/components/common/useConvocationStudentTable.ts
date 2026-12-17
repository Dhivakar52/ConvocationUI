import { useState } from 'react'
import type { Student } from '../../types'

export function useConvocationStudentTable(
  fallbackStudents: Student[],
  _query: string,
  _degreeFilterId: number | null = null,
) {
  const [students, setStudents] = useState<Student[]>(() => [...fallbackStudents])

  return {
    students,
    setStudents,
    isLoading: false,
    loadError: '',
  }
}
