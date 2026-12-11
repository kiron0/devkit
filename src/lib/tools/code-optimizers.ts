export interface MinifyResult {
  output: string
  originalBytes: number
  minifiedBytes: number
  savedPercent: number
  error?: string
}

function makeResult(
  original: string,
  output: string,
  error?: string
): MinifyResult {
  const originalBytes = new TextEncoder().encode(original).length
  const minifiedBytes = new TextEncoder().encode(output).length
  const savedPercent =
    originalBytes > 0 && !error
      ? Math.max(
          0,
          Math.round(((originalBytes - minifiedBytes) / originalBytes) * 1000) /
            10
        )
      : 0
  return { output, originalBytes, minifiedBytes, savedPercent, error }
}

export function minifyCssCode(
  css: string,
  shortenZeroUnits = true
): MinifyResult {
  if (!css.trim()) return makeResult(css, "")

  // Preserve quoted strings while stripping comments & collapsing whitespace
  const strings: string[] = []
  let masked = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(["'])(?:\\.|(?!\1)[^\\\n])*\1/g, (m) => {
      const idx = strings.push(m) - 1
      return `__STR_${idx}__`
    })

  masked = masked
    .replace(/\s+/g, " ")
    .replace(/\s*([{}:;,>+~])\s*/g, "$1")
    .replace(/;}/g, "}")

  if (shortenZeroUnits) {
    masked = masked.replace(
      /(^|[\s:(,])0(?:px|em|rem|pt|pc|in|cm|mm|%)/g,
      "$10"
    )
  }

  const restored = masked
    .replace(/__STR_(\d+)__/g, (_, idx) => strings[Number(idx)])
    .trim()

  return makeResult(css, restored)
}

export function minifyJsCode(js: string): MinifyResult {
  if (!js.trim()) return makeResult(js, "")

  let out = ""
  let i = 0
  let prevNonWs = ""

  const isIdentChar = (c: string) => /[a-zA-Z0-9_$]/.test(c)
  const canStartRegex = (prev: string) =>
    prev === "" || "=(,[!&|?:;{}~^+-*%<>".includes(prev)

  while (i < js.length) {
    const ch = js[i]
    const next = js[i + 1]

    // Line comment
    if (ch === "/" && next === "/") {
      i += 2
      while (i < js.length && js[i] !== "\n") i++
      continue
    }

    // Block comment
    if (ch === "/" && next === "*") {
      i += 2
      while (i < js.length && !(js[i] === "*" && js[i + 1] === "/")) i++
      i += 2
      continue
    }

    // Strings & template literals
    if (ch === "'" || ch === '"' || ch === "`") {
      const quote = ch
      out += ch
      i++
      while (i < js.length) {
        const c = js[i]
        out += c
        if (c === "\\" && i + 1 < js.length) {
          i++
          out += js[i]
        } else if (c === quote) {
          i++
          break
        }
        i++
      }
      prevNonWs = quote
      continue
    }

    // Regex literal
    if (ch === "/" && canStartRegex(prevNonWs)) {
      out += ch
      i++
      let inClass = false
      while (i < js.length) {
        const c = js[i]
        out += c
        if (c === "\\" && i + 1 < js.length) {
          i++
          out += js[i]
        } else if (c === "[") {
          inClass = true
        } else if (c === "]" && inClass) {
          inClass = false
        } else if (c === "/" && !inClass) {
          i++
          while (i < js.length && /[a-zA-Z]/.test(js[i])) {
            out += js[i]
            i++
          }
          break
        } else if (c === "\n") {
          break
        }
        i++
      }
      prevNonWs = "/"
      continue
    }

    // Whitespace collapsing
    if (/\s/.test(ch)) {
      let sawNewline = false
      while (i < js.length && /\s/.test(js[i])) {
        if (js[i] === "\n") sawNewline = true
        i++
      }
      const nextCh = js[i] ?? ""
      if (!nextCh || !prevNonWs) continue
      if (isIdentChar(prevNonWs) && isIdentChar(nextCh)) {
        out += " "
      } else if (
        sawNewline &&
        (isIdentChar(prevNonWs) || ")]}'\"".includes(prevNonWs)) &&
        (isIdentChar(nextCh) || "([{'\"`!".includes(nextCh))
      ) {
        // Keep a single newline between statements without explicit semicolons
        out += ";"
        prevNonWs = ";"
      }
      continue
    }

    out += ch
    prevNonWs = ch
    i++
  }

  return makeResult(js, out.trim())
}

function sortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonValue)
  }
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>).sort(
      ([a], [b]) => a.localeCompare(b)
    )
    return Object.fromEntries(entries.map(([k, v]) => [k, sortJsonValue(v)]))
  }
  return value
}

export function minifyJsonCode(json: string, sortKeys = false): MinifyResult {
  if (!json.trim()) return makeResult(json, "")
  try {
    const parsed = JSON.parse(json) as unknown
    const target = sortKeys ? sortJsonValue(parsed) : parsed
    return makeResult(json, JSON.stringify(target))
  } catch (err) {
    return makeResult(
      json,
      "",
      err instanceof Error ? err.message : "Invalid JSON"
    )
  }
}

export function minifyHtmlCode(
  html: string,
  removeComments = true
): MinifyResult {
  if (!html.trim()) return makeResult(html, "")

  // Protect raw-text tags so formatting inside pre/code/script/style stays intact
  const preserved: string[] = []
  let work = html.replace(
    /<(pre|code|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi,
    (match) => {
      const idx = preserved.push(match) - 1
      return `__HTML_KEEP_${idx}__`
    }
  )

  if (removeComments) {
    work = work.replace(/<!--[\s\S]*?-->/g, "")
  }

  work = work
    .replace(/\s+/g, " ")
    .replace(/>\s+</g, "><")
    .trim()
    .replace(/__HTML_KEEP_(\d+)__/g, (_, idx) => preserved[Number(idx)])

  return makeResult(html, work)
}
