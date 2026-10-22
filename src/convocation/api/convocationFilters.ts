import { ApiClient } from '../../utils/api'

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

export interface ProgramFilterRequest {
  searchText?: string
  pageNo?: number
  recordCount?: number
  programID?: number | null
  instituteID?: number | null
  academicYearID?: number | null
}

interface DegreeApiRecord {
  total_count?: unknown
  deg_id?: unknown
  deg_name?: unknown
}

interface ProgramApiRecord {
  total_count?: unknown
  prog_id?: unknown
  program?: unknown
}

const toNonNegativeInteger = (value: number | undefined, fallback: number) => {
  if (value === undefined) return fallback
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError('Pagination values must be non-negative integers.')
  }
  return value
}

const toNullablePositiveInteger = (value: number | null | undefined, field: string) => {
  if (value === undefined || value === null) return null
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${field} must be a positive integer or null.`)
  }
  return value
}

const asObject = (value: unknown): Record<string, unknown> | null =>
  value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null

const parseDegree = (value: unknown): DegreeFilterOption | null => {
  const record = asObject(value) as DegreeApiRecord | null
  const id = Number(record?.deg_id)
  const name = typeof record?.deg_name === 'string' ? record.deg_name.trim() : ''

  if (!Number.isInteger(id) || id <= 0 || !name) return null

  return {
    totalCount: Math.max(0, Number(record?.total_count) || 0),
    id,
    name,
  }
}

const parseProgram = (value: unknown): ProgramFilterOption | null => {
  const record = asObject(value) as ProgramApiRecord | null
  const id = Number(record?.prog_id)
  const name = typeof record?.program === 'string' ? record.program.trim() : ''

  if (!Number.isInteger(id) || id <= 0 || !name) return null

  return {
    totalCount: Math.max(0, Number(record?.total_count) || 0),
    id,
    name,
  }
}

export async function getDegreeFilterOptions(token?: string): Promise<DegreeFilterOption[]> {
  const response: unknown = await new ApiClient().getMethod('degree', token)

  if (!Array.isArray(response)) {
    throw new TypeError('Invalid degree response: expected an array.')
  }

  return response.map(parseDegree).filter((item): item is DegreeFilterOption => item !== null)
}

export async function getProgramFilterOptions(
  request: ProgramFilterRequest = {},
  token?: string,
): Promise<ProgramFilterOption[]> {
  const searchText = request.searchText?.trim() ?? ''
  const pageNo = toNonNegativeInteger(request.pageNo, 0)
  const recordCount = toNonNegativeInteger(request.recordCount, 20)

  if (recordCount === 0 || recordCount > 100) {
    throw new RangeError('recordCount must be between 1 and 100.')
  }

  const params = new URLSearchParams({
    searchText,
    pageNo: String(pageNo),
    recordCount: String(recordCount),
    programID: String(toNullablePositiveInteger(request.programID, 'programID') ?? ''),
    instituteID: String(toNullablePositiveInteger(request.instituteID, 'instituteID') ?? ''),
    academicYearID: String(
      toNullablePositiveInteger(request.academicYearID, 'academicYearID') ?? '',
    ),
  })

  const response: unknown = await new ApiClient().getMethod(`program?${params.toString()}`, token)
  const body = asObject(response)
  const data = body?.data

  if (!Array.isArray(data)) {
    throw new TypeError('Invalid program response: expected a data array.')
  }

  return data.map(parseProgram).filter((item): item is ProgramFilterOption => item !== null)
}
