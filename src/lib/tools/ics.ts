import { offsetMinutes, zonedToInstant } from "@/lib/tools/time-tools"

export type Repeat = "none" | "daily" | "weekly" | "monthly" | "yearly"

export interface CalendarEvent {
  title: string
  date: string
  startTime: string
  endDate: string
  endTime: string
  allDay: boolean
  timeZone: string
  location: string
  description: string
  url: string
  repeat: Repeat
  interval: number
  count: number
  reminderMinutes: number | null
}

interface ResolvedEvent {
  start: Date
  end: Date
}

function parseWall(date: string, time: string) {
  const day = date.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  const clock = time.match(/^(\d{2}):(\d{2})/)
  if (!day || !clock) throw new Error("Enter a valid date and time")
  return {
    year: Number(day[1]),
    month: Number(day[2]),
    day: Number(day[3]),
    hour: Number(clock[1]),
    minute: Number(clock[2]),
  }
}

export function resolveEvent(event: CalendarEvent): ResolvedEvent {
  if (!event.title.trim()) throw new Error("Give the event a title")
  const zone = event.allDay ? "UTC" : event.timeZone
  const at = (date: string, time: string) =>
    new Date(
      zonedToInstant(zone, parseWall(date, event.allDay ? "00:00" : time))
        .instant
    )
  const start = at(event.date, event.startTime)
  const end = at(event.endDate || event.date, event.endTime)
  if (event.allDay) end.setUTCDate(end.getUTCDate() + 1)
  if (end <= start) throw new Error("The event must end after it starts")
  return { start, end }
}

function compactUtc(date: Date): string {
  return date.toISOString().replace(/[-:]|\.\d{3}/g, "")
}

function compactWall(date: string, time: string): string {
  return `${date.replace(/-/g, "")}T${time.slice(0, 5).replace(":", "")}00`
}

function escapeText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/([,;])/g, "\\$1")
}

export function foldLine(line: string): string {
  const encoder = new TextEncoder()
  const parts: string[] = []
  let current = ""
  let size = 0
  for (const ch of line) {
    const width = encoder.encode(ch).length
    if (size + width > (parts.length ? 74 : 75)) {
      parts.push(current)
      current = ""
      size = 0
    }
    current += ch
    size += width
  }
  return [...parts, current].join("\r\n ")
}

function offsetText(minutes: number): string {
  const total = Math.abs(minutes)
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${minutes < 0 ? "-" : "+"}${pad(Math.floor(total / 60))}${pad(total % 60)}`
}

function timeZoneBlock(zone: string, year: number): string[] {
  const changes: Array<{ at: Date; from: number; to: number }> = []
  let previous = offsetMinutes(zone, new Date(Date.UTC(year, 0, 1)))
  const base = previous
  for (let day = 1; day <= 366; day++) {
    const next = offsetMinutes(zone, new Date(Date.UTC(year, 0, 1 + day)))
    if (next === previous) continue
    let low = Date.UTC(year, 0, day)
    let high = Date.UTC(year, 0, 1 + day)
    while (high - low > 60000) {
      const middle = Math.floor((low + high) / 120000) * 60000
      if (offsetMinutes(zone, new Date(middle)) === previous) low = middle
      else high = middle
    }
    changes.push({ at: new Date(high), from: previous, to: next })
    previous = next
  }
  const lines = ["BEGIN:VTIMEZONE", `TZID:${zone}`]
  if (changes.length !== 2) {
    lines.push(
      "BEGIN:STANDARD",
      "DTSTART:19700101T000000",
      `TZOFFSETFROM:${offsetText(base)}`,
      `TZOFFSETTO:${offsetText(base)}`,
      "END:STANDARD"
    )
  } else {
    for (const change of changes) {
      const kind = change.to > change.from ? "DAYLIGHT" : "STANDARD"
      const wall = new Date(change.at.getTime() + change.from * 60000)
      const weekday = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"][
        wall.getUTCDay()
      ]
      const date = wall.getUTCDate()
      const monthLength = new Date(
        Date.UTC(year, wall.getUTCMonth() + 1, 0)
      ).getUTCDate()
      const nth = date + 7 > monthLength ? -1 : Math.ceil(date / 7)
      lines.push(
        `BEGIN:${kind}`,
        `DTSTART:${compactUtc(wall).replace("Z", "")}`,
        `RRULE:FREQ=YEARLY;BYMONTH=${wall.getUTCMonth() + 1};BYDAY=${nth}${weekday}`,
        `TZOFFSETFROM:${offsetText(change.from)}`,
        `TZOFFSETTO:${offsetText(change.to)}`,
        `END:${kind}`
      )
    }
  }
  return [...lines, "END:VTIMEZONE"]
}

function repeatRule(event: CalendarEvent): string | null {
  if (event.repeat === "none") return null
  const parts = [`FREQ=${event.repeat.toUpperCase()}`]
  if (event.interval > 1) parts.push(`INTERVAL=${event.interval}`)
  if (event.count > 0) parts.push(`COUNT=${event.count}`)
  return parts.join(";")
}

export function buildIcs(
  events: CalendarEvent[],
  options: { now?: Date; uid?: (index: number) => string } = {}
): string {
  const stamp = compactUtc(options.now ?? new Date())
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//DevKit//Calendar Event Generator//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ]
  const zones = new Map<string, number>()
  for (const event of events) {
    if (!event.allDay && event.timeZone !== "UTC") {
      zones.set(event.timeZone, Number(event.date.slice(0, 4)))
    }
  }
  for (const [zone, year] of zones) lines.push(...timeZoneBlock(zone, year))

  events.forEach((event, index) => {
    const { start, end } = resolveEvent(event)
    const uid = options.uid?.(index) ?? crypto.randomUUID()
    lines.push("BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${stamp}`)
    if (event.allDay) {
      lines.push(
        `DTSTART;VALUE=DATE:${compactUtc(start).slice(0, 8)}`,
        `DTEND;VALUE=DATE:${compactUtc(end).slice(0, 8)}`
      )
    } else if (event.timeZone === "UTC") {
      lines.push(`DTSTART:${compactUtc(start)}`, `DTEND:${compactUtc(end)}`)
    } else {
      lines.push(
        `DTSTART;TZID=${event.timeZone}:${compactWall(event.date, event.startTime)}`,
        `DTEND;TZID=${event.timeZone}:${compactWall(event.endDate || event.date, event.endTime)}`
      )
    }
    const rule = repeatRule(event)
    if (rule) lines.push(`RRULE:${rule}`)
    lines.push(`SUMMARY:${escapeText(event.title.trim())}`)
    if (event.location.trim()) {
      lines.push(`LOCATION:${escapeText(event.location.trim())}`)
    }
    if (event.description.trim()) {
      lines.push(`DESCRIPTION:${escapeText(event.description.trim())}`)
    }
    if (event.url.trim()) lines.push(`URL:${event.url.trim()}`)
    if (event.reminderMinutes !== null) {
      lines.push(
        "BEGIN:VALARM",
        "ACTION:DISPLAY",
        `DESCRIPTION:${escapeText(event.title.trim())}`,
        `TRIGGER:-PT${event.reminderMinutes}M`,
        "END:VALARM"
      )
    }
    lines.push("END:VEVENT")
  })
  lines.push("END:VCALENDAR")
  return lines.map(foldLine).join("\r\n") + "\r\n"
}

export function googleCalendarUrl(event: CalendarEvent): string {
  const { start, end } = resolveEvent(event)
  const format = (date: Date) =>
    event.allDay ? compactUtc(date).slice(0, 8) : compactUtc(date)
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title.trim(),
    dates: `${format(start)}/${format(end)}`,
  })
  const details = [event.description.trim(), event.url.trim()]
    .filter(Boolean)
    .join("\n\n")
  if (details) params.set("details", details)
  if (event.location.trim()) params.set("location", event.location.trim())
  if (!event.allDay) params.set("ctz", event.timeZone)
  const rule = repeatRule(event)
  if (rule) params.set("recur", `RRULE:${rule}`)
  return `https://calendar.google.com/calendar/render?${params}`
}

export function outlookCalendarUrl(event: CalendarEvent): string {
  const { start, end } = resolveEvent(event)
  const format = (date: Date) =>
    event.allDay
      ? date.toISOString().slice(0, 10)
      : date.toISOString().replace(/\.\d{3}/, "")
  const params = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: event.title.trim(),
    startdt: format(start),
    enddt: format(end),
    allday: String(event.allDay),
  })
  if (event.description.trim()) params.set("body", event.description.trim())
  if (event.location.trim()) params.set("location", event.location.trim())
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params}`
}
