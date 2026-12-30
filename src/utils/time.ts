import { STORE_HOURS } from '@/constants/brand'

const pad = (value: number): string => value.toString().padStart(2, '0')

/** Upcoming 15-minute slots for today within store hours (HH:MM, 24h). */
export const generateTimeSlots = (now: Date = new Date(), leadMinutes = 15, count = 16): string[] => {
  const start = new Date(now.getTime() + leadMinutes * 60_000)
  start.setSeconds(0, 0)
  const remainder = start.getMinutes() % 15
  if (remainder !== 0) start.setMinutes(start.getMinutes() + (15 - remainder))

  const slots: string[] = []
  const cursor = new Date(start)
  while (slots.length < count) {
    const hour = cursor.getHours()
    if (cursor.getDate() !== now.getDate()) break
    if (hour >= STORE_HOURS.openHour && hour < STORE_HOURS.closeHour) {
      slots.push(`${pad(hour)}:${pad(cursor.getMinutes())}`)
    }
    cursor.setMinutes(cursor.getMinutes() + 15)
  }
  return slots
}

export const isTimeSlot = (value: string): boolean => value === 'asap' || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)

export const addMinutes = (iso: string, minutes: number): string =>
  new Date(new Date(iso).getTime() + minutes * 60_000).toISOString()

export const daysAgo = (days: number, hour = 12, minute = 0): Date => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, minute, 0, 0)
  return date
}
