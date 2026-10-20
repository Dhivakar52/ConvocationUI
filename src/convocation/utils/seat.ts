/**
 * Utility functions for seat allocation status and display across tables.
 */

export function isSeatNotApplicable(seat?: string | null): boolean {
  if (!seat) return true
  const lower = seat.trim().toLowerCase()
  return (
    lower === 'not allocated' ||
    lower === 'not applicable' ||
    lower === 'unallocated' ||
    lower === 'n/a' ||
    lower === 'na' ||
    lower === 'none' ||
    lower === '—' ||
    lower === '-' ||
    lower === 'not assigned'
  )
}

export function formatSeatNumber(seat?: string | null): string {
  if (isSeatNotApplicable(seat)) {
    return 'Not applicable'
  }
  return seat!.trim()
}
