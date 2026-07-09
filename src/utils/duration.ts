const DURATION_REGEX = /PT(?:(\d+)H)?(?:(\d+)M)?/

export function parseDurationToMinutes(isoDuration: string | null | undefined): number {
  if (!isoDuration) return 0
  const match = isoDuration.match(DURATION_REGEX)
  if (!match) return 0

  const hours = Number(match[1] ?? 0)
  const minutes = Number(match[2] ?? 0)
  return hours * 60 + minutes
}

export function formatDuration(isoDuration: string | null | undefined): string {
  if (!isoDuration) return '—'
  const totalMinutes = parseDurationToMinutes(isoDuration)
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60

  if (hours === 0) return `${minutes}m`
  if (minutes === 0) return `${hours}h`
  return `${hours}h ${minutes}m`
}

export function minutesBetween(startIso: string, endIso: string): number {
  const start = new Date(startIso).getTime()
  const end = new Date(endIso).getTime()
  return Math.max(0, Math.round((end - start) / 60000))
}

export function formatLayover(minutes: number): string {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins}m layover`
  if (mins === 0) return `${hours}h layover`
  return `${hours}h ${mins}m layover`
}
