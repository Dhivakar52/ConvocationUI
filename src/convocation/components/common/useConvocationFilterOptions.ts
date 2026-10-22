import { useEffect, useState } from 'react'
import {
  getDegreeFilterOptions,
  getProgramFilterOptions,
  type DegreeFilterOption,
  type ProgramFilterOption,
} from '../../api/convocationFilters'

const fallbackDegrees: DegreeFilterOption[] = [
  { id: -1, name: 'BCA', totalCount: 0 },
  { id: -2, name: 'BBA', totalCount: 0 },
  { id: -3, name: 'MCA', totalCount: 0 },
  { id: -4, name: 'MBA', totalCount: 0 },
]

const fallbackPrograms: ProgramFilterOption[] = [
  { id: -1, name: 'BCA', totalCount: 0 },
  { id: -2, name: 'BBA', totalCount: 0 },
  { id: -3, name: 'MCA', totalCount: 0 },
  { id: -4, name: 'MBA', totalCount: 0 },
]

interface FilterOptionsState {
  degrees: DegreeFilterOption[]
  programs: ProgramFilterOption[]
  loading: boolean
  degreeError: string | null
  programError: string | null
}

export function useConvocationFilterOptions(token?: string) {
  const [state, setState] = useState<FilterOptionsState>({
    degrees: fallbackDegrees,
    programs: fallbackPrograms,
    loading: true,
    degreeError: null,
    programError: null,
  })

  useEffect(() => {
    let active = true

    const loadOptions = async () => {
      const [degreeResult, programResult] = await Promise.allSettled([
        getDegreeFilterOptions(token),
        getProgramFilterOptions(
          {
            searchText: '',
            pageNo: 0,
            recordCount: 0,
            programID: null,
            instituteID: null,
            academicYearID: null,
          },
          token,
        ),
      ])

      if (!active) return

      const degrees = degreeResult.status === 'fulfilled' && degreeResult.value.length
        ? degreeResult.value
        : fallbackDegrees
      const programs = programResult.status === 'fulfilled' && programResult.value.length
        ? programResult.value
        : fallbackPrograms

      setState({
        degrees,
        programs,
        loading: false,
        degreeError: degreeResult.status === 'rejected'
          ? 'Degree filters are temporarily unavailable.'
          : null,
        programError: programResult.status === 'rejected'
          ? 'Program filters are temporarily unavailable.'
          : null,
      })
    }

    void loadOptions()

    return () => {
      active = false
    }
  }, [token])

  return state
}
