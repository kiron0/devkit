import {
  addDays,
  addHours,
  addMinutes,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  format,
  getDayOfYear,
  getDaysInMonth,
  getISOWeek,
  getISOWeekYear,
  getQuarter,
  intervalToDuration,
  isLeapYear,
} from "date-fns"

export const FALLBACK_ZONES = [
  "UTC",
  "America/Los_Angeles",
  "America/Denver",
  "America/Chicago",
  "America/New_York",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Paris",
  "Europe/Berlin",
  "Europe/Istanbul",
  "Africa/Lagos",
  "Africa/Johannesburg",
  "Asia/Dubai",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Tokyo",
  "Australia/Sydney",
  "Pacific/Auckland",
]

export function listTimeZones(): string[] {
  try {
    const zones = (
      Intl as unknown as { supportedValuesOf?: (k: string) => string[] }
    ).supportedValuesOf?.("timeZone")
    if (zones?.length) return zones.includes("UTC") ? zones : ["UTC", ...zones]
  } catch {
    return FALLBACK_ZONES
  }
  return FALLBACK_ZONES
}

const formatterCache = new Map<string, Intl.DateTimeFormat>()

function partsFormatter(zone: string): Intl.DateTimeFormat {
  let f = formatterCache.get(zone)
  if (!f) {
    f = new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    })
    formatterCache.set(zone, f)
  }
  return f
}

export interface WallTime {
  year: number
  month: number
  day: number
  hour: number
  minute: number
  second: number
}

export function wallTimeIn(zone: string, instant: Date): WallTime {
  const parts = Object.fromEntries(
    partsFormatter(zone)
      .formatToParts(instant)
      .map((p) => [p.type, p.value])
  )
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    second: Number(parts.second),
  }
}

export function offsetMinutes(zone: string, instant: Date): number {
  const w = wallTimeIn(zone, instant)
  const asUtc = Date.UTC(w.year, w.month - 1, w.day, w.hour, w.minute, w.second)
  const truncated = Math.floor(instant.getTime() / 1000) * 1000
  return Math.round((asUtc - truncated) / 60000)
}

export function formatOffset(minutes: number): string {
  const sign = minutes < 0 ? "-" : "+"
  const abs = Math.abs(minutes)
  return `UTC${sign}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`
}

export interface ZonedResolution {
  instant: Date
  status: "ok" | "gap" | "ambiguous"
}

export function zonedToInstant(
  zone: string,
  wall: Omit<WallTime, "second"> & { second?: number }
): ZonedResolution {
  const guess = Date.UTC(
    wall.year,
    wall.month - 1,
    wall.day,
    wall.hour,
    wall.minute,
    wall.second ?? 0
  )
  const before = offsetMinutes(zone, new Date(guess - 86400000))
  const after = offsetMinutes(zone, new Date(guess + 86400000))
  const offsets = [
    ...new Set([before, after, offsetMinutes(zone, new Date(guess))]),
  ]
  const matches = offsets
    .map((o) => guess - o * 60000)
    .filter((t) => {
      const w = wallTimeIn(zone, new Date(t))
      return (
        w.year === wall.year &&
        w.month === wall.month &&
        w.day === wall.day &&
        w.hour === wall.hour &&
        w.minute === wall.minute
      )
    })
  const unique = [...new Set(matches)].sort((a, b) => a - b)
  if (unique.length === 0)
    return { instant: new Date(guess - before * 60000), status: "gap" }
  return {
    instant: new Date(unique[0]),
    status: unique.length > 1 ? "ambiguous" : "ok",
  }
}

export interface ZoneRow {
  zone: string
  label: string
  date: string
  time: string
  weekday: string
  offset: string
  offsetMinutes: number
  abbreviation: string
  dayShift: number
  hour: number
}

export function zoneLabel(zone: string): string {
  const city = zone.split("/").pop() ?? zone
  return city.replace(/_/g, " ")
}

export function describeInstant(
  zone: string,
  instant: Date,
  reference?: WallTime
): ZoneRow {
  const w = wallTimeIn(zone, instant)
  const off = offsetMinutes(zone, instant)
  let abbreviation = ""
  try {
    abbreviation =
      new Intl.DateTimeFormat("en-US", {
        timeZone: zone,
        timeZoneName: "short",
      })
        .formatToParts(instant)
        .find((p) => p.type === "timeZoneName")?.value ?? ""
  } catch {
    abbreviation = ""
  }
  const local = new Date(Date.UTC(w.year, w.month - 1, w.day))
  const refDay = reference
    ? new Date(Date.UTC(reference.year, reference.month - 1, reference.day))
    : local
  return {
    zone,
    label: zoneLabel(zone),
    date: `${w.year}-${String(w.month).padStart(2, "0")}-${String(w.day).padStart(2, "0")}`,
    time: `${String(w.hour).padStart(2, "0")}:${String(w.minute).padStart(2, "0")}`,
    weekday: new Intl.DateTimeFormat("en-US", {
      weekday: "short",
      timeZone: "UTC",
    }).format(local),
    offset: formatOffset(off),
    offsetMinutes: off,
    abbreviation,
    dayShift: Math.round((local.getTime() - refDay.getTime()) / 86400000),
    hour: w.hour + w.minute / 60,
  }
}

export function overlapHours(
  zones: string[],
  dayStartUtc: Date,
  workStart = 9,
  workEnd = 17
): boolean[] {
  const out: boolean[] = []
  for (let h = 0; h < 24; h++) {
    const instant = new Date(dayStartUtc.getTime() + h * 3600000)
    out.push(
      zones.every((z) => {
        const w = wallTimeIn(z, instant)
        return w.hour >= workStart && w.hour < workEnd
      })
    )
  }
  return out
}

export function parseLocalDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?$/.exec(
    value.trim()
  )
  if (!m) return null
  const d = new Date(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4] ?? 0),
    Number(m[5] ?? 0)
  )
  return Number.isNaN(d.getTime()) || d.getMonth() !== Number(m[2]) - 1
    ? null
    : d
}

export function toDateKey(d: Date): string {
  return format(d, "yyyy-MM-dd")
}

export interface BusinessOptions {
  weekend: number[]
  holidays: string[]
}

export function isBusinessDay(d: Date, opts: BusinessOptions): boolean {
  return (
    !opts.weekend.includes(d.getDay()) && !opts.holidays.includes(toDateKey(d))
  )
}

export function countBusinessDays(
  start: Date,
  end: Date,
  opts: BusinessOptions,
  inclusive = false
): number {
  const sign = end >= start ? 1 : -1
  const [a, b] = sign === 1 ? [start, end] : [end, start]
  const total = differenceInCalendarDays(b, a)
  let count = 0
  for (let i = 0; i < total + (inclusive ? 1 : 0); i++) {
    if (isBusinessDay(addDays(a, i), opts)) count++
  }
  return count * sign
}

export function addBusinessDaysCustom(
  start: Date,
  amount: number,
  opts: BusinessOptions
): Date {
  if (opts.weekend.length >= 7)
    throw new Error("At least one weekday must be a working day")
  let d = start
  let remaining = Math.abs(amount)
  const step = amount >= 0 ? 1 : -1
  while (remaining > 0) {
    d = addDays(d, step)
    if (isBusinessDay(d, opts)) remaining--
  }
  return d
}

export interface DateDiff {
  years: number
  months: number
  days: number
  totalDays: number
  totalWeeks: number
  remainderDays: number
  totalHours: number
  totalMinutes: number
  businessDays: number
  negative: boolean
}

export function diffDates(
  start: Date,
  end: Date,
  opts: BusinessOptions,
  inclusive = false
): DateDiff {
  const negative = end < start
  const [a, b] = negative ? [end, start] : [start, end]
  const dur = intervalToDuration({ start: a, end: b })
  const totalDays = differenceInCalendarDays(b, a) + (inclusive ? 1 : 0)
  const ms = b.getTime() - a.getTime()
  return {
    years: dur.years ?? 0,
    months: dur.months ?? 0,
    days: (dur.days ?? 0) + (inclusive ? 1 : 0),
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    remainderDays: totalDays % 7,
    totalHours: Math.round(ms / 3600000),
    totalMinutes: Math.round(ms / 60000),
    businessDays: Math.abs(countBusinessDays(a, b, opts, inclusive)),
    negative,
  }
}

export interface DurationInput {
  years: number
  months: number
  weeks: number
  days: number
  hours: number
  minutes: number
}

export function shiftDate(start: Date, d: DurationInput, sign: 1 | -1): Date {
  let out = addYears(start, sign * d.years)
  out = addMonths(out, sign * d.months)
  out = addWeeks(out, sign * d.weeks)
  out = addDays(out, sign * d.days)
  out = addHours(out, sign * d.hours)
  return addMinutes(out, sign * d.minutes)
}

export interface DateFacts {
  weekday: string
  isoWeek: number
  isoWeekYear: number
  dayOfYear: number
  daysInYear: number
  quarter: number
  daysInMonth: number
  leapYear: boolean
  unixSeconds: number
  iso: string
}

export function dateFacts(d: Date): DateFacts {
  const leap = isLeapYear(d)
  return {
    weekday: format(d, "EEEE"),
    isoWeek: getISOWeek(d),
    isoWeekYear: getISOWeekYear(d),
    dayOfYear: getDayOfYear(d),
    daysInYear: leap ? 366 : 365,
    quarter: getQuarter(d),
    daysInMonth: getDaysInMonth(d),
    leapYear: leap,
    unixSeconds: Math.floor(d.getTime() / 1000),
    iso: format(d, "yyyy-MM-dd'T'HH:mm"),
  }
}
