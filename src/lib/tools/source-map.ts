export interface SourceMapData {
  file: string
  sources: string[]
  sourcesContent: Array<string | null>
  names: string[]
  lines: Segment[][]
}

interface Segment {
  column: number
  source: number
  line: number
  sourceColumn: number
  name: number
}

export interface OriginalPosition {
  source: string
  line: number
  column: number
  name: string | null
  snippet: Array<{ line: number; text: string; isTarget: boolean }>
}

const BASE64 =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"

function decodeMappings(mappings: string): Segment[][] {
  let source = 0
  let line = 0
  let sourceColumn = 0
  let name = 0
  return mappings.split(";").map((group) => {
    let column = 0
    const segments: Segment[] = []
    for (const part of group.split(",")) {
      if (!part) continue
      const fields: number[] = []
      let value = 0
      let shift = 0
      for (const ch of part) {
        const digit = BASE64.indexOf(ch)
        if (digit === -1)
          throw new Error("The mappings contain invalid characters")
        value += (digit & 31) * 2 ** shift
        if (digit & 32) {
          shift += 5
          continue
        }
        const magnitude = Math.floor(value / 2)
        fields.push(value % 2 ? -magnitude : magnitude)
        value = 0
        shift = 0
      }
      column += fields[0]
      if (fields.length >= 4) {
        source += fields[1]
        line += fields[2]
        sourceColumn += fields[3]
        if (fields.length >= 5) name += fields[4]
        segments.push({
          column,
          source,
          line,
          sourceColumn,
          name: fields.length >= 5 ? name : -1,
        })
      } else {
        segments.push({
          column,
          source: -1,
          line: 0,
          sourceColumn: 0,
          name: -1,
        })
      }
    }
    return segments.sort((a, b) => a.column - b.column)
  })
}

interface RawSourceMap {
  version?: number
  file?: string
  sourceRoot?: string
  sources?: Array<string | null>
  sourcesContent?: Array<string | null>
  names?: string[]
  mappings?: string
  sections?: Array<{
    offset: { line: number; column: number }
    map: RawSourceMap
  }>
}

function build(raw: RawSourceMap): SourceMapData {
  if (raw.sections) {
    const merged: SourceMapData = {
      file: raw.file ?? "",
      sources: [],
      sourcesContent: [],
      names: [],
      lines: [],
    }
    for (const { offset, map } of raw.sections) {
      const part = build(map)
      const sourceShift = merged.sources.length
      const nameShift = merged.names.length
      merged.sources.push(...part.sources)
      merged.sourcesContent.push(...part.sourcesContent)
      merged.names.push(...part.names)
      part.lines.forEach((segments, i) => {
        const target = (merged.lines[offset.line + i] ??= [])
        for (const segment of segments) {
          target.push({
            ...segment,
            column: segment.column + (i === 0 ? offset.column : 0),
            source: segment.source < 0 ? -1 : segment.source + sourceShift,
            name: segment.name < 0 ? -1 : segment.name + nameShift,
          })
        }
      })
    }
    return merged
  }
  if (typeof raw.mappings !== "string" || !Array.isArray(raw.sources)) {
    throw new Error(
      "This JSON is not a source map: it has no mappings or sources"
    )
  }
  if (raw.version !== 3)
    throw new Error("Only version 3 source maps are supported")
  const root = raw.sourceRoot ? raw.sourceRoot.replace(/\/?$/, "/") : ""
  return {
    file: raw.file ?? "",
    sources: raw.sources.map((name) => (name ? root + name : "(unknown)")),
    sourcesContent: raw.sources.map((_, i) => raw.sourcesContent?.[i] ?? null),
    names: raw.names ?? [],
    lines: decodeMappings(raw.mappings),
  }
}

export function parseSourceMap(text: string): SourceMapData {
  const inline = text.match(
    /sourceMappingURL=data:application\/json[^,]*;base64,([A-Za-z0-9+/=]+)/
  )
  const json = inline
    ? new TextDecoder().decode(
        Uint8Array.from(atob(inline[1]), (ch) => ch.charCodeAt(0))
      )
    : text.replace(/^\)\]\}'[^\n]*\n/, "")
  let raw: RawSourceMap
  try {
    raw = JSON.parse(json) as RawSourceMap
  } catch {
    throw new Error("The source map is not valid JSON")
  }
  return build(raw)
}

export function originalPosition(
  map: SourceMapData,
  line: number,
  column: number,
  context = 3
): OriginalPosition | null {
  const segments = map.lines[line - 1]
  if (!segments?.length) return null
  let low = 0
  let high = segments.length - 1
  let found = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (segments[middle].column <= column - 1) {
      found = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  const segment = segments[found]
  if (!segment || segment.source < 0) return null
  const content = map.sourcesContent[segment.source]?.split(/\r?\n/) ?? []
  const first = Math.max(0, segment.line - context)
  return {
    source: map.sources[segment.source],
    line: segment.line + 1,
    column: segment.sourceColumn + 1,
    name: segment.name >= 0 ? (map.names[segment.name] ?? null) : null,
    snippet: content
      .slice(first, segment.line + context + 1)
      .map((text, i) => ({
        line: first + i + 1,
        text,
        isTarget: first + i === segment.line,
      })),
  }
}

export interface StackFrame {
  raw: string
  functionName: string | null
  file: string
  line: number
  column: number
}

export function parseStackTrace(text: string): StackFrame[] {
  return text.split(/\r?\n/).flatMap((raw) => {
    const m =
      raw.match(/^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?\s*$/) ??
      raw.match(/^\s*(?:([^@\n]*)@)?(\S+?):(\d+):(\d+)\s*$/) ??
      raw.match(/^\s*()(?:.*[\s(])?()(\d+):(\d+)\)?\s*$/)
    if (!m) return []
    return [
      {
        raw: raw.trim(),
        functionName: m[1]?.replace(/^async /, "") || null,
        file: m[2],
        line: Number(m[3]),
        column: Number(m[4]),
      },
    ]
  })
}
