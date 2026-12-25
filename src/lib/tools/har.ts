interface HarHeader {
  name: string
  value: string
}

interface HarRawEntry {
  startedDateTime?: string
  time?: number
  _resourceType?: string
  request?: {
    method?: string
    url?: string
    headers?: HarHeader[]
    cookies?: unknown[]
    queryString?: HarHeader[]
    postData?: { text?: string; params?: unknown[]; mimeType?: string }
  }
  response?: {
    status?: number
    statusText?: string
    headers?: HarHeader[]
    cookies?: unknown[]
    content?: { size?: number; mimeType?: string; text?: string }
    bodySize?: number
    _transferSize?: number
  }
  timings?: Record<string, number>
}

export type HarType =
  | "document"
  | "script"
  | "style"
  | "image"
  | "font"
  | "media"
  | "data"
  | "other"

export interface HarEntry {
  index: number
  method: string
  url: string
  host: string
  path: string
  status: number
  type: HarType
  mimeType: string
  start: number
  duration: number
  phases: Array<{ name: string; duration: number }>
  transferSize: number
  contentSize: number
  requestHeaders: HarHeader[]
  responseHeaders: HarHeader[]
  requestBody: string
}

export interface HarFinding {
  level: "info" | "warn" | "fail"
  title: string
  detail: string
}

export interface HarReport {
  entries: HarEntry[]
  totalTime: number
  transferSize: number
  contentSize: number
  byType: Array<{ type: HarType; count: number; transferSize: number }>
  byHost: Array<{ host: string; count: number; transferSize: number }>
  findings: HarFinding[]
}

const PHASES = ["blocked", "dns", "connect", "ssl", "send", "wait", "receive"]

function classify(mimeType: string, resourceType = ""): HarType {
  const type = `${resourceType} ${mimeType}`.toLowerCase()
  if (/xhr|fetch|json|eventsource|websocket/.test(type)) return "data"
  if (/javascript|ecmascript|\bscript/.test(type)) return "script"
  if (/css|stylesheet/.test(type)) return "style"
  if (/image/.test(type)) return "image"
  if (/font|woff/.test(type)) return "font"
  if (/video|audio|media/.test(type)) return "media"
  return /html|document/.test(type) ? "document" : "other"
}

function readRaw(text: string): { log: { entries: HarRawEntry[] } } {
  let har: { log?: { entries?: HarRawEntry[] } }
  try {
    har = JSON.parse(text.replace(/^\uFEFF/, ""))
  } catch {
    throw new Error("This file is not valid JSON")
  }
  if (!Array.isArray(har?.log?.entries)) {
    throw new Error("This JSON is not a HAR file: it has no log.entries")
  }
  return har as { log: { entries: HarRawEntry[] } }
}

function headerValue(headers: HarHeader[], name: string): string {
  return (
    headers.find((header) => header.name.toLowerCase() === name)?.value ?? ""
  )
}

export function parseHar(text: string): HarReport {
  const raw = readRaw(text).log.entries
  const starts = raw.map(
    (entry) => Date.parse(entry.startedDateTime ?? "") || 0
  )
  const origin = starts.reduce((min, start) => Math.min(min, start), Infinity)

  const entries = raw
    .map((entry, i): Omit<HarEntry, "index"> => {
      const url = entry.request?.url ?? ""
      let host = ""
      let path = url
      try {
        const parsed = new URL(url)
        host = parsed.host
        path = parsed.pathname + parsed.search
      } catch {}
      const content = entry.response?.content ?? {}
      const bodySize = Math.max(0, entry.response?.bodySize ?? 0)
      const timings = entry.timings ?? {}
      return {
        method: entry.request?.method ?? "GET",
        url,
        host,
        path,
        status: entry.response?.status ?? 0,
        type: classify(content.mimeType ?? "", entry._resourceType),
        mimeType: (content.mimeType ?? "").split(";")[0],
        start: starts[i] - origin,
        duration: Math.max(0, entry.time ?? 0),
        phases: PHASES.flatMap((name) => {
          const value =
            name === "connect" && timings.ssl > 0
              ? timings.connect - timings.ssl
              : timings[name]
          return value > 0 ? [{ name, duration: value }] : []
        }),
        transferSize: entry.response?._transferSize ?? bodySize,
        contentSize: Math.max(0, content.size ?? 0),
        requestHeaders: entry.request?.headers ?? [],
        responseHeaders: entry.response?.headers ?? [],
        requestBody: entry.request?.postData?.text ?? "",
      }
    })
    .sort((a, b) => a.start - b.start)
    .map((entry, index) => ({ ...entry, index }))

  const group = <K extends "type" | "host">(key: K) => {
    const totals = new Map<
      HarEntry[K],
      { count: number; transferSize: number }
    >()
    for (const entry of entries) {
      const total = totals.get(entry[key]) ?? { count: 0, transferSize: 0 }
      total.count++
      total.transferSize += entry.transferSize
      totals.set(entry[key], total)
    }
    return [...totals].sort((a, b) => b[1].transferSize - a[1].transferSize)
  }
  const sum = (pick: (entry: HarEntry) => number) =>
    entries.reduce((total, entry) => total + pick(entry), 0)

  return {
    entries,
    totalTime: entries.reduce(
      (max, entry) => Math.max(max, entry.start + entry.duration),
      0
    ),
    transferSize: sum((entry) => entry.transferSize),
    contentSize: sum((entry) => entry.contentSize),
    byType: group("type").map(([type, total]) => ({ type, ...total })),
    byHost: group("host").map(([host, total]) => ({ host, ...total })),
    findings: findProblems(entries),
  }
}

function describe(entries: HarEntry[]): string {
  const names = entries.slice(0, 3).map((entry) => entry.path.slice(0, 60))
  const more = entries.length - names.length
  return names.join(", ") + (more > 0 ? ` and ${more} more` : "")
}

function findProblems(entries: HarEntry[]): HarFinding[] {
  const findings: HarFinding[] = []
  const add = (
    level: HarFinding["level"],
    matches: HarEntry[],
    title: (count: string) => string,
    hint = ""
  ) => {
    if (matches.length === 0) return
    const count = `${matches.length} ${matches.length === 1 ? "request" : "requests"}`
    findings.push({
      level,
      title: title(count),
      detail: describe(matches) + (hint ? `. ${hint}` : ""),
    })
  }

  add(
    "fail",
    entries.filter((entry) => entry.status >= 500),
    (count) => `${count} failed with a server error`
  )
  add(
    "fail",
    entries.filter((entry) => entry.status >= 400 && entry.status < 500),
    (count) => `${count} failed with a client error`
  )
  add(
    "warn",
    entries.filter((entry) => entry.status === 0),
    (count) => `${count} got no response`,
    "Blocked, cancelled or offline"
  )
  add(
    "warn",
    entries.filter(
      (entry) =>
        (entry.phases.find((phase) => phase.name === "wait")?.duration ?? 0) >
        1000
    ),
    (count) => `${count} waited over 1 s for the server`
  )
  add(
    "warn",
    entries.filter(
      (entry) =>
        entry.contentSize > 2048 &&
        /text|javascript|json|xml|svg/.test(entry.mimeType) &&
        entry.status === 200 &&
        entry.responseHeaders.length > 0 &&
        !headerValue(entry.responseHeaders, "content-encoding")
    ),
    (count) => `${count} sent text without compression`,
    "Turn on gzip, Brotli or zstd"
  )
  add(
    "info",
    entries.filter(
      (entry) =>
        ["script", "style", "image", "font"].includes(entry.type) &&
        entry.status === 200 &&
        entry.responseHeaders.length > 0 &&
        !/max-age=[1-9]|immutable/.test(
          headerValue(entry.responseHeaders, "cache-control")
        ) &&
        !headerValue(entry.responseHeaders, "expires")
    ),
    (count) => `${count} loaded static files without a cache lifetime`
  )
  add(
    "info",
    entries.filter(
      (entry) =>
        entry.status >= 300 && entry.status < 400 && entry.status !== 304
    ),
    (count) => `${count} redirected`
  )
  const seen = new Set<string>()
  add(
    "info",
    entries.filter((entry) => {
      const key = `${entry.method} ${entry.url}`
      if (entry.method === "GET" && seen.has(key)) return true
      seen.add(key)
      return false
    }),
    (count) => `${count} repeated an earlier GET`
  )
  return findings
}

const SECRET_NAME =
  /auth|cookie|token|secret|passw|session|api[-_]?key|credential|signature|csrf|xsrf|jwt|^(?:sid|sig|code|key)$/i

const REDACTED = "[redacted]"

function redactUrl(url: string): string {
  return url.replace(/([?&#])([^=&#]+)=([^&#]*)/g, (whole, lead, name) =>
    SECRET_NAME.test(decodeURIComponentSafe(name))
      ? `${lead}${name}=${encodeURIComponent(REDACTED)}`
      : whole
  )
}

function decodeURIComponentSafe(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

export function sanitizeHar(text: string): {
  output: string
  redacted: number
} {
  const har = readRaw(text)
  let redacted = 0

  const redactPairs = (pairs: HarHeader[] | undefined) => {
    for (const pair of pairs ?? []) {
      if (SECRET_NAME.test(pair.name) && pair.value !== REDACTED) {
        pair.value = REDACTED
        redacted++
      } else if (/^(?:referer|location)$/i.test(pair.name)) {
        pair.value = redactUrl(pair.value)
      }
    }
  }

  for (const entry of har.log.entries) {
    const { request, response } = entry
    if (request) {
      const cleanUrl = redactUrl(request.url ?? "")
      if (cleanUrl !== request.url) redacted++
      request.url = cleanUrl
      redactPairs(request.headers)
      redactPairs(request.queryString)
      if (request.cookies?.length) {
        redacted += request.cookies.length
        request.cookies = []
      }
      if (request.postData) {
        redacted++
        request.postData.text = REDACTED
        delete request.postData.params
      }
    }
    if (response) {
      redactPairs(response.headers)
      if (response.cookies?.length) {
        redacted += response.cookies.length
        response.cookies = []
      }
      if (response.content?.text) {
        redacted++
        response.content.text = REDACTED
      }
    }
  }
  return { output: JSON.stringify(har, null, 2), redacted }
}
