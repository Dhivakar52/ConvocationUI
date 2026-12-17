export type AuditoriumTier = 'ground' | 'balcony'
export type AuditoriumBlock = 'Left Block' | 'Center Block' | 'Right Block'

export interface AuditoriumRow {
  row: string
  tier: AuditoriumTier
  seatCount: number
  blocks: {
    left: number
    center: number
    right: number
  }
}

const GROUND_ROWS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const BALCONY_ROWS = GROUND_ROWS.map((row) => `${row}${row}`)

const GROUND_COUNTS = [
  54, 52, 55, 53, 54, 54, 54, 52, 54, 52, 51, 52, 51,
  51, 53, 53, 56, 54, 56, 56, 56, 56, 53, 53, 57, 57,
]

const BALCONY_COUNTS = [
  54, 54, 55, 53, 54, 57, 56, 57, 56, 57, 56, 53, 57,
  54, 57, 58, 56, 56, 56, 56, 56, 56, 58, 58, 58, 55,
]

function createRow(row: string, seatCount: number, tier: AuditoriumTier): AuditoriumRow {
  const edgeCount = seatCount >= 56 ? 14 : seatCount >= 52 ? 13 : 12
  return {
    row,
    tier,
    seatCount,
    blocks: {
      left: edgeCount,
      center: seatCount - edgeCount * 2,
      right: edgeCount,
    },
  }
}

export const AUDITORIUM_ROWS: AuditoriumRow[] = [
  ...GROUND_ROWS.map((row, index) => createRow(row, GROUND_COUNTS[index], 'ground')),
  ...BALCONY_ROWS.map((row, index) => createRow(row, BALCONY_COUNTS[index], 'balcony')),
]

export const GROUND_SEAT_COUNT = 1399
export const BALCONY_SEAT_COUNT = 1453
export const TOTAL_SEAT_COUNT = 2852

export function getBlockForSeat(row: AuditoriumRow, seatNumber: number): AuditoriumBlock {
  if (seatNumber <= row.blocks.left) return 'Left Block'
  if (seatNumber <= row.blocks.left + row.blocks.center) return 'Center Block'
  return 'Right Block'
}

export function parseAuditoriumSeat(value: string) {
  const match = value.trim().toUpperCase().replace(/\s+/g, '').match(/^([A-Z]{1,2})[-_]?([0-9]+)$/)
  if (!match) return null
  return { row: match[1], seat: Number(match[2]) }
}

