import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import type { RootState } from '../../../redux/store'
import { getConvocationStudents } from '../../api/convocationStudents'
import type { Student } from '../../types'

export function useConvocationStudentTable(
  fallbackStudents: Student[],
  query: string,
  degreeFilterId: number | null = null,
) {
  const { token } = useSelector((state: RootState) => state.authSlice)
  const [students, setStudents] = useState<Student[]>(fallbackStudents)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    let isCurrent = true

    const timer = window.setTimeout(async () => {
      setIsLoading(true)
      setLoadError('')

      try {
        const result = await getConvocationStudents(
          {
            searchText: query,
            pageNo: 0,
            recordCount: 0,
            convocID: null,
            studentID: null,
            gradTypeID: null,
            degID: degreeFilterId,
            statusID: null,
          },
          token,
        )

        if (isCurrent) setStudents(result)
      } catch (error) {
        if (isCurrent) {
          setStudents(fallbackStudents)
          setLoadError(
            error instanceof Error ? error.message : 'Unable to load convocation students',
          )
        }
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }, 300)

    return () => {
      isCurrent = false
      window.clearTimeout(timer)
    }
  }, [degreeFilterId, fallbackStudents, query, token])

  return { students, setStudents, isLoading, loadError }
}
