// Formats whole-rupee prices cleanly in INR (e.g., ₹1,200)
export function formatCurrencyINR(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

// Formats a fixed appointment duration label
export function formatDuration(minutes) {
  return `${minutes} min`
}

// Returns today's YYYY-MM-DD date string strictly in Asia/Kolkata timezone
export function getTodayIST() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

// Formats a YYYY-MM-DD date string cleanly for display in IST
export function formatDateIST(dateString) {
  if (!dateString) return ''
  const parsed = new Date(`${dateString}T00:00:00+05:30`)
  if (Number.isNaN(parsed.getTime())) return dateString

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

// Formats a UTC ISO timestamp as a salon date in Asia/Kolkata
export function formatDateFromISOIST(isoString) {
  if (!isoString) return ''
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return ''

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed)
}

// Formats a UTC ISO timestamp as a salon time (e.g., 10:00 AM) in Asia/Kolkata
export function formatTimeIST(isoString) {
  if (!isoString) return ''
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return ''

  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(parsed)
}

// Adds whole days to a YYYY-MM-DD string in IST
export function addDaysToISTDate(dateString, days) {
  const base = new Date(`${dateString}T12:00:00+05:30`)
  base.setUTCDate(base.getUTCDate() + days)
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(base)
}
