import { AUDITORIUM_ROWS as rows, getBlockForSeat, parseAuditoriumSeat } from '../../convocation/pages/SeatList/auditoriumData'

export { GROUND_SEAT_COUNT, BALCONY_SEAT_COUNT, TOTAL_SEAT_COUNT } from '../../convocation/pages/SeatList/auditoriumData'

// The staff locator needs the starting seat number of each block as well as the count.
export const AUDITORIUM_ROWS = rows.map(row => ({
  ...row,
  blocks: {
    left: { start: 1, count: row.blocks.left },
    center: { start: 1 + row.blocks.left, count: row.blocks.center },
    right: { start: 1 + row.blocks.left + row.blocks.center, count: row.blocks.right },
  },
}))
export type AuditoriumRowConfig = typeof AUDITORIUM_ROWS[number]
export const AUDITORIUM_ROW_MAP = new Map(AUDITORIUM_ROWS.map(row => [row.row, row]))

export function parseSeatId(value: string) {
  const result = parseAuditoriumSeat(value)
  return result && { row: result.row, number: result.seat }
}

export function getBlockName(row: string, seat: number) {
  const config = rows.find(item => item.row === row)
  return config && seat >= 1 && seat <= config.seatCount ? getBlockForSeat(config, seat) : null
}
