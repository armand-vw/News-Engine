const RELATIVE = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

export function formatRelativeTime(iso: string, now = Date.now()): string {
  const timestamp = Date.parse(iso)
  if (Number.isNaN(timestamp)) return ''

  const seconds = Math.round((timestamp - now) / 1000)
  const absolute = Math.abs(seconds)

  if (absolute < 45) return 'Just now'
  if (absolute < 3600) return RELATIVE.format(Math.round(seconds / 60), 'minute')
  if (absolute < 86_400) return RELATIVE.format(Math.round(seconds / 3600), 'hour')
  if (absolute < 604_800) return RELATIVE.format(Math.round(seconds / 86_400), 'day')

  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short' }).format(new Date(timestamp))
}

export function formatTimestamp(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date)
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export function ageInHours(iso: string, now = Date.now()): number {
  return (now - Date.parse(iso)) / 3_600_000
}

export function isEditionStale(generatedAt: string, thresholdHours = 2, now = Date.now()): boolean {
  return ageInHours(generatedAt, now) > thresholdHours
}

export function openExternal(url: string): void {
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.target = '_blank'
  anchor.rel = 'noopener noreferrer'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
}

export function sourceInitials(name: string): string {
  const words = name
    .replace(/^the\s+/i, '')
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean)

  if (words.length === 0) return 'N'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return `${words[0][0]}${words[1][0]}`.toUpperCase()
}

const SOURCE_TONES = [
  'bg-[#ecd9cd] text-[#7a3d22]',
  'bg-[#d9e2d6] text-[#31543f]',
  'bg-[#e9e1c6] text-[#65501a]',
  'bg-[#dbe0ec] text-[#37476d]',
  'bg-[#ecd8d6] text-[#7a3535]',
  'bg-[#dfdceb] text-[#4d3f74]',
]

export function sourceTone(name: string): string {
  let hash = 0
  for (let index = 0; index < name.length; index += 1) {
    hash = (hash * 31 + name.charCodeAt(index)) >>> 0
  }
  return SOURCE_TONES[hash % SOURCE_TONES.length]
}
