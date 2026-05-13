// dateUtils.ts — shared date utilities

// Get Monday of the current week as YYYY-MM-DD string
export function getWeekStartDate(date: Date = new Date()): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().slice(0, 10)
}

// Get Sunday of the current week as YYYY-MM-DD string
export function getWeekEndDate(weekStartDate: string): string {
  const d = new Date(weekStartDate)
  d.setDate(d.getDate() + 6)
  return d.toISOString().slice(0, 10)
}

// Get today as YYYY-MM-DD string
export function getTodayString(): string {
  return new Date().toISOString().slice(0, 10)
}

// Format date for display — e.g. "Mon, 5 May"
export function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

// Format week range — e.g. "5–11 May"
export function formatWeekRange(startDate: string, endDate: string): string {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const startDay = start.getDate()
  const endDay = end.getDate()
  const month = end.toLocaleDateString('en-IN', { month: 'long' })
  return `${startDay}–${endDay} ${month}`
}

// Get current hour (0–23)
export function getCurrentHour(): number {
  return new Date().getHours()
}

// Check if a date string is today
export function isToday(dateString: string): boolean {
  return dateString === getTodayString()
}

// Get day index (0 = Monday, 6 = Sunday)
export function getDayIndex(dateString: string): number {
  const d = new Date(dateString)
  const day = d.getDay()
  return day === 0 ? 6 : day - 1
}