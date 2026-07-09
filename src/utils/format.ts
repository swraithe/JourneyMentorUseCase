export function formatCurrency(amount: string, currency: string): string {
  const value = Number(amount)
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `${currency || ''} ${value.toFixed(0)}`.trim()
  }
}

export function formatTime(isoDateTime: string): string {
  if (!isoDateTime) return '—'
  const date = new Date(isoDateTime)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${isoDate}T12:00:00`))
}

export function formatDateShort(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${isoDate}T12:00:00`))
}

export function formatPlaceLabel(name: string, iataCode: string, cityName?: string | null): string {
  if (cityName && !name.toLowerCase().includes(cityName.toLowerCase())) {
    return `${cityName} — ${name} (${iataCode})`
  }
  return `${name} (${iataCode})`
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00`)
  date.setDate(date.getDate() + days)
  return date.toISOString().slice(0, 10)
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(`${startIso}T12:00:00`).getTime()
  const end = new Date(`${endIso}T12:00:00`).getTime()
  return Math.round((end - start) / 86400000)
}

export function getDepartureHour(isoDateTime: string): number {
  return new Date(isoDateTime).getHours()
}
