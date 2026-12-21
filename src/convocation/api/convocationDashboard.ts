import { getConvocationDashboard as fetchConvocationDashboard } from '../../services/servicesApi'

export interface ConvocationDashboardRequest {
  convocID?: number | null
  gradTypeID?: number | null
  degID?: number | null
  statusID?: number | null
}

export interface ConvocationDashboardMetrics {
  totalStudents: number
  convocationRegistration: number
  pendingRegistration: number
  gownPaymentPaid: number
  gownPaymentPending: number
  personsExpected: number
  tokensAllocated: number
  gownReceived: number
  gownReturned: number
  tagsIssued: number
  refreshmentIssued: number
}

const metricKeys = [
  'total_students',
  'convocation_registration',
  'pending_registration',
  'gown_payment_paid',
  'gown_payment_pending',
  'persons_expected',
  'tokens_allocated',
  'gown_received',
  'gown_returned',
  'tags_issued',
  'refreshment_issued',
] as const

const validateNullableId = (value: number | null | undefined, field: string) => {
  if (value === undefined || value === null) return null
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError(`${field} must be a positive integer or null.`)
  }
  return value
}

const readMetric = (response: Record<string, unknown>, key: typeof metricKeys[number]) => {
  const value = Number(response[key])
  if (!Number.isFinite(value) || value < 0) {
    throw new TypeError(`Invalid convocation dashboard metric: ${key}.`)
  }
  return value
}

export async function getConvocationDashboard(
  request: ConvocationDashboardRequest = {},
  token?: string,
): Promise<ConvocationDashboardMetrics> {
  const values = {
    convocID: validateNullableId(request.convocID, 'convocID'),
    gradTypeID: validateNullableId(request.gradTypeID, 'gradTypeID'),
    degID: validateNullableId(request.degID, 'degID'),
    statusID: validateNullableId(request.statusID, 'statusID'),
  }
  const params = new URLSearchParams()

  Object.entries(values).forEach(([key, value]) => {
    params.set(key, value === null ? '' : String(value))
  })

  const response: unknown = await fetchConvocationDashboard(params, token)

  if (response === null || typeof response !== 'object' || Array.isArray(response)) {
    throw new TypeError('Invalid convocation dashboard response.')
  }

  const data = response as Record<string, unknown>
  metricKeys.forEach((key) => readMetric(data, key))

  return {
    totalStudents: readMetric(data, 'total_students'),
    convocationRegistration: readMetric(data, 'convocation_registration'),
    pendingRegistration: readMetric(data, 'pending_registration'),
    gownPaymentPaid: readMetric(data, 'gown_payment_paid'),
    gownPaymentPending: readMetric(data, 'gown_payment_pending'),
    personsExpected: readMetric(data, 'persons_expected'),
    tokensAllocated: readMetric(data, 'tokens_allocated'),
    gownReceived: readMetric(data, 'gown_received'),
    gownReturned: readMetric(data, 'gown_returned'),
    tagsIssued: readMetric(data, 'tags_issued'),
    refreshmentIssued: readMetric(data, 'refreshment_issued'),
  }
}
