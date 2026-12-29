// Timezone utilities for Touch Care.
// The salon operates in Asia/Kolkata (IST, fixed UTC+05:30 with no daylight saving time).
// All timestamps are stored as UTC Date objects in MongoDB.

export const SALON_TIMEZONE = 'Asia/Kolkata'
export const IST_OFFSET = '+05:30'
export const SLOT_DURATION_MINUTES = 30

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

// Verifies that a YYYY-MM-DD string is a real calendar date (rejects e.g. 2026-02-31).
export function isValidCalendarDate(dateString) {
  const match = DATE_PATTERN.exec(dateString)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  const testDate = new Date(Date.UTC(year, month - 1, day))
  return (
    testDate.getUTCFullYear() === year &&
    testDate.getUTCMonth() === month - 1 &&
    testDate.getUTCDate() === day
  )
}

// Returns today's date string (YYYY-MM-DD) in Asia/Kolkata.
export function getTodayIST(referenceDate = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: SALON_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(referenceDate)
}

// Adds whole calendar days to a YYYY-MM-DD string in Asia/Kolkata.
export function addDaysIST(dateString, days) {
  const base = new Date(`${dateString}T12:00:00${IST_OFFSET}`)
  base.setUTCDate(base.getUTCDate() + days)
  return getTodayIST(base)
}

// Converts a salon IST date + hour/minute to a UTC Date object.
export function parseISTDateTimeToUTC(dateString, hour, minute = 0) {
  const hh = String(hour).padStart(2, '0')
  const mm = String(minute).padStart(2, '0')
  return new Date(`${dateString}T${hh}:${mm}:00${IST_OFFSET}`)
}

// Returns the exact UTC [start, end] range covering a full Asia/Kolkata calendar day.
// Example: 2026-12-30 IST -> 2026-12-29T18:30:00.000Z to 2026-12-30T18:29:59.999Z
export function getISTDayRangeUTC(dateString) {
  const start = new Date(`${dateString}T00:00:00.000${IST_OFFSET}`)
  const end = new Date(`${dateString}T23:59:59.999${IST_OFFSET}`)
  return { start, end }
}

// Generates 30-minute UTC slot pairs for an IST date between startHour (inclusive) and endHour (exclusive end).
// Example: startHour=10, endHour=18 generates 16 slots from 10:00-10:30 up to 17:30-18:00 IST.
export function generateDaySlotsUTC(dateString, startHour = 10, endHour = 18) {
  const slots = []
  const startMinutes = startHour * 60
  const endMinutes = endHour * 60

  for (
    let totalMinutes = startMinutes;
    totalMinutes + SLOT_DURATION_MINUTES <= endMinutes;
    totalMinutes += SLOT_DURATION_MINUTES
  ) {
    const hour = Math.floor(totalMinutes / 60)
    const minute = totalMinutes % 60
    const startAt = parseISTDateTimeToUTC(dateString, hour, minute)
    const endAt = new Date(startAt.getTime() + SLOT_DURATION_MINUTES * 60 * 1000)
    slots.push({ startAt, endAt })
  }

  return slots
}
