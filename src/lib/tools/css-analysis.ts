export interface ZIndexLayer {
  id: string
  selector: string
  zIndex: number
  line: number
  createsStackingContext: boolean
  reasons: string[]
}

export interface ZIndexConflict {
  type: "duplicate" | "negative" | "extreme"
  zIndex: number
  message: string
  selectors: string[]
}

export interface ZIndexAnalysis {
  layers: ZIndexLayer[]
  conflicts: ZIndexConflict[]
}

export function analyzeZIndexInput(input: string): ZIndexAnalysis {
  const layers: ZIndexLayer[] = []
  const cleaned = input.replace(/\/\*[\s\S]*?\*\//g, "")

  // 1. Parse CSS blocks selector { ... }
  const blockRegex = /([^{}]+)\{([^{}]*)\}/g
  let match: RegExpExecArray | null
  let idx = 0

  while ((match = blockRegex.exec(cleaned)) !== null) {
    const selector = match[1].trim().replace(/\s+/g, " ")
    const body = match[2]
    const prefixLines = input.slice(0, match.index).split("\n").length
    const zMatch = body.match(/z-index\s*:\s*(-?\d+|auto)\s*;?/i)

    const reasons: string[] = []
    if (/position\s*:\s*(fixed|sticky)/i.test(body)) {
      reasons.push("position: fixed/sticky")
    } else if (/position\s*:\s*(relative|absolute)/i.test(body) && zMatch) {
      reasons.push("positioned with z-index")
    }
    const opMatch = body.match(/opacity\s*:\s*([0-9.]+)/i)
    if (opMatch && Number(opMatch[1]) < 1) {
      reasons.push(`opacity: ${opMatch[1]}`)
    }
    if (/transform\s*:\s*(?!none)/i.test(body)) reasons.push("transform")
    if (/filter\s*:\s*(?!none)/i.test(body)) reasons.push("filter")
    if (/isolation\s*:\s*isolate/i.test(body))
      reasons.push("isolation: isolate")

    if (zMatch && zMatch[1].toLowerCase() !== "auto") {
      const zVal = parseInt(zMatch[1], 10)
      layers.push({
        id: `css-${idx++}`,
        selector: selector || "(anonymous)",
        zIndex: zVal,
        line: prefixLines,
        createsStackingContext: reasons.length > 0,
        reasons,
      })
    }
  }

  // 2. Also detect Tailwind utility classes if no CSS blocks or alongside HTML/JSX
  const twRegex = /(?<![\w-])(-?z-(?:\d+|\[(-?\d+)\]))(?![\w-])/g
  let twMatch: RegExpExecArray | null
  while ((twMatch = twRegex.exec(input)) !== null) {
    // Avoid matching inside CSS property values like z-index
    const token = twMatch[1]
    const rawNum = twMatch[2] ?? token.replace(/^-?z-/, "")
    const zVal = token.startsWith("-z-")
      ? -parseInt(rawNum, 10)
      : parseInt(rawNum, 10)
    if (Number.isFinite(zVal)) {
      const line = input.slice(0, twMatch.index).split("\n").length
      layers.push({
        id: `tw-${idx++}`,
        selector: `.${token}`,
        zIndex: zVal,
        line,
        createsStackingContext: true,
        reasons: ["Tailwind utility"],
      })
    }
  }

  layers.sort((a, b) => b.zIndex - a.zIndex || a.line - b.line)

  const conflicts: ZIndexConflict[] = []
  const byZ = new Map<number, ZIndexLayer[]>()
  for (const layer of layers) {
    const arr = byZ.get(layer.zIndex) ?? []
    arr.push(layer)
    byZ.set(layer.zIndex, arr)
  }

  for (const [zVal, group] of byZ.entries()) {
    if (group.length > 1) {
      conflicts.push({
        type: "duplicate",
        zIndex: zVal,
        message: `Collision: ${group.length} rules share z-index ${zVal}. Stacking depends on DOM order.`,
        selectors: group.map((g) => g.selector),
      })
    }
    if (zVal < 0) {
      conflicts.push({
        type: "negative",
        zIndex: zVal,
        message: `Negative z-index (${zVal}) may drop behind parent backgrounds unless a stacking context isolates it.`,
        selectors: group.map((g) => g.selector),
      })
    }
    if (zVal >= 1000) {
      conflicts.push({
        type: "extreme",
        zIndex: zVal,
        message: `High magic z-index (${zVal}); consider tokenized scale layers (e.g. 10, 20, 30, 50).`,
        selectors: group.map((g) => g.selector),
      })
    }
  }

  return { layers, conflicts }
}

export interface CssDiagnostic {
  line: number
  severity: "error" | "warning"
  message: string
}

export interface CssValidationResult {
  valid: boolean
  errors: CssDiagnostic[]
  warnings: CssDiagnostic[]
  ruleCount: number
  declarationCount: number
}

const KNOWN_CSS_PROPS_PREFIXES = new Set([
  "align",
  "animation",
  "appearance",
  "aspect",
  "backdrop",
  "background",
  "border",
  "bottom",
  "box",
  "caret",
  "clear",
  "clip",
  "color",
  "column",
  "columns",
  "content",
  "cursor",
  "direction",
  "display",
  "fill",
  "filter",
  "flex",
  "float",
  "font",
  "gap",
  "grid",
  "height",
  "inset",
  "isolation",
  "justify",
  "left",
  "letter",
  "line",
  "list",
  "margin",
  "mask",
  "max",
  "min",
  "mix",
  "object",
  "opacity",
  "order",
  "outline",
  "overflow",
  "overscroll",
  "padding",
  "place",
  "pointer",
  "position",
  "resize",
  "right",
  "rotate",
  "row",
  "scale",
  "scroll",
  "stroke",
  "table",
  "text",
  "top",
  "transform",
  "transition",
  "translate",
  "unicode",
  "user",
  "vertical",
  "visibility",
  "white",
  "width",
  "will",
  "word",
  "writing",
  "z",
])

export function validateCss(css: string): CssValidationResult {
  const errors: CssDiagnostic[] = []
  const warnings: CssDiagnostic[] = []

  if (!css.trim()) {
    return { valid: true, errors, warnings, ruleCount: 0, declarationCount: 0 }
  }

  // Structural brace/quote/comment balance check
  let braceDepth = 0
  let parenDepth = 0
  let inString: "'" | '"' | null = null
  let inComment = false
  let line = 1

  for (let i = 0; i < css.length; i++) {
    const ch = css[i]
    const next = css[i + 1]

    if (ch === "\n") line++

    if (inComment) {
      if (ch === "*" && next === "/") {
        inComment = false
        i++
      }
      continue
    }

    if (inString) {
      if (ch === "\\") {
        i++
        continue
      }
      if (ch === inString) {
        inString = null
      }
      continue
    }

    if (ch === "/" && next === "*") {
      inComment = true
      i++
      continue
    }

    if (ch === "'" || ch === '"') {
      inString = ch
      continue
    }

    if (ch === "{") braceDepth++
    else if (ch === "}") {
      braceDepth--
      if (braceDepth < 0) {
        errors.push({
          line,
          severity: "error",
          message: "Unexpected closing brace '}' without matching '{'",
        })
        braceDepth = 0
      }
    } else if (ch === "(") parenDepth++
    else if (ch === ")") {
      parenDepth--
      if (parenDepth < 0) {
        errors.push({
          line,
          severity: "error",
          message: "Unexpected closing parenthesis ')'",
        })
        parenDepth = 0
      }
    }
  }

  if (inComment) {
    errors.push({
      line,
      severity: "error",
      message: "Unclosed CSS block comment '/*'",
    })
  }
  if (inString) {
    errors.push({
      line,
      severity: "error",
      message: `Unclosed string literal (${inString})`,
    })
  }
  if (braceDepth > 0) {
    errors.push({
      line,
      severity: "error",
      message: `${braceDepth} unclosed '{' brace(s)`,
    })
  }
  if (parenDepth > 0) {
    errors.push({
      line,
      severity: "error",
      message: `${parenDepth} unclosed '(' parenthesis`,
    })
  }

  // Declaration analysis inside rule blocks (mask strings & comments while keeping line count)
  const stripped = css
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(
      /(['"])(?:\\.|(?!\1)[^\\\n])*\1/g,
      (m) => `"${" ".repeat(Math.max(0, m.length - 2))}"`
    )

  const analyzeBlock = (
    selector: string,
    body: string,
    blockStartLine: number
  ) => {
    ruleCount++
    if (!selector) {
      errors.push({
        line: blockStartLine,
        severity: "error",
        message: "Missing selector before '{'",
      })
    }

    if (!body.trim()) {
      warnings.push({
        line: blockStartLine,
        severity: "warning",
        message: `Empty ruleset for "${selector || "selector"}"`,
      })
      return
    }

    // Check missing semicolons across newline-separated declarations
    const rawLines = body.split("\n")
    const seenProps = new Set<string>()
    rawLines.forEach((rawLine, offset) => {
      const trimmed = rawLine.trim()
      if (!trimmed) return
      const curLine = blockStartLine + offset
      if (!trimmed.includes(":") && !trimmed.endsWith("{")) {
        errors.push({
          line: curLine,
          severity: "error",
          message: `Malformed declaration "${trimmed}" — expected "property: value;"`,
        })
        return
      }
      // Check if next non-empty line also has a declaration while current lacks ';'
      const hasNextDecl = rawLines
        .slice(offset + 1)
        .some((nl) => nl.trim().length > 0 && nl.trim().includes(":"))
      if (trimmed.includes(":") && hasNextDecl && !trimmed.endsWith(";")) {
        errors.push({
          line: curLine,
          severity: "error",
          message: `Missing semicolon ';' at end of "${trimmed}"`,
        })
      }
    })

    const decls = body.split(";")
    for (const decl of decls) {
      const trimmed = decl.trim()
      if (!trimmed) continue
      const colonIdx = trimmed.indexOf(":")
      if (colonIdx === -1) continue
      const prop = trimmed.slice(0, colonIdx).trim().toLowerCase()
      const val = trimmed.slice(colonIdx + 1).trim()
      declarationCount++

      if (!prop) {
        errors.push({
          line: blockStartLine,
          severity: "error",
          message: "Empty CSS property name",
        })
        continue
      }
      if (!val) {
        errors.push({
          line: blockStartLine,
          severity: "error",
          message: `Missing value for property "${prop}"`,
        })
      }
      if (seenProps.has(prop) && !prop.startsWith("--")) {
        warnings.push({
          line: blockStartLine,
          severity: "warning",
          message: `Duplicate property "${prop}" in "${selector}"`,
        })
      }
      seenProps.add(prop)

      if (!prop.startsWith("--") && !prop.startsWith("-")) {
        const prefix = prop.split("-")[0]
        if (!KNOWN_CSS_PROPS_PREFIXES.has(prefix)) {
          warnings.push({
            line: blockStartLine,
            severity: "warning",
            message: `Unrecognized CSS property "${prop}"`,
          })
        }
      }
    }
  }

  const blockRe = /([^{}]+)\{([^{}]*)\}/g
  let m: RegExpExecArray | null
  let lastMatchedEnd = 0
  let ruleCount = 0
  let declarationCount = 0

  while ((m = blockRe.exec(stripped)) !== null) {
    lastMatchedEnd = blockRe.lastIndex
    const selector = m[1].trim()
    const body = m[2]
    const blockStartLine = stripped
      .slice(0, m.index + m[1].length)
      .split("\n").length
    analyzeBlock(selector, body, blockStartLine)
  }

  // Also check a trailing unclosed block so missing-brace snippets still validate declarations
  const remainder = stripped.slice(lastMatchedEnd)
  const openIdx = remainder.indexOf("{")
  if (openIdx !== -1) {
    const selector = remainder.slice(0, openIdx).trim()
    const body = remainder.slice(openIdx + 1)
    const blockStartLine = stripped
      .slice(0, lastMatchedEnd + openIdx)
      .split("\n").length
    analyzeBlock(selector, body, blockStartLine)
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    ruleCount,
    declarationCount,
  }
}

export function formatLess(
  input: string,
  options: { indentSize?: number | "tab"; minify?: boolean } = {}
): string {
  const trimmed = input.trim()
  if (!trimmed) return ""

  if (options.minify) {
    // Preserve /* */ comments? Standard minify strips comments and extra whitespace
    return trimmed
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|[^:])\/\/.*$/gm, "$1")
      .replace(/\s+/g, " ")
      .replace(/\s*([{}:;,>+~])\s*/g, "$1")
      .replace(/;}/g, "}")
      .trim()
  }

  const indentUnit =
    options.indentSize === "tab"
      ? "\t"
      : " ".repeat(
          typeof options.indentSize === "number" ? options.indentSize : 2
        )

  // Tokenize cleanly preserving strings, /* */ comments, and // line comments
  const tokens: Array<{
    type: "comment" | "linecomment" | "text" | "brace"
    value: string
  }> = []
  let i = 0
  let buf = ""

  const flush = () => {
    if (buf.trim()) tokens.push({ type: "text", value: buf.trim() })
    buf = ""
  }

  while (i < trimmed.length) {
    const ch = trimmed[i]
    const next = trimmed[i + 1]

    if (ch === "'" || ch === '"') {
      const quote = ch
      buf += ch
      i++
      while (i < trimmed.length) {
        buf += trimmed[i]
        if (trimmed[i] === "\\" && i + 1 < trimmed.length) {
          i++
          buf += trimmed[i]
        } else if (trimmed[i] === quote) {
          i++
          break
        }
        i++
      }
      continue
    }

    if (ch === "/" && next === "*") {
      flush()
      const end = trimmed.indexOf("*/", i + 2)
      const comment = end === -1 ? trimmed.slice(i) : trimmed.slice(i, end + 2)
      tokens.push({ type: "comment", value: comment })
      i = end === -1 ? trimmed.length : end + 2
      continue
    }

    if (
      ch === "/" &&
      next === "/" &&
      (i === 0 || /[\s{};]/.test(trimmed[i - 1]))
    ) {
      flush()
      const end = trimmed.indexOf("\n", i + 2)
      const comment = end === -1 ? trimmed.slice(i) : trimmed.slice(i, end)
      tokens.push({ type: "linecomment", value: comment.trim() })
      i = end === -1 ? trimmed.length : end + 1
      continue
    }

    if (ch === "{" || ch === "}") {
      flush()
      tokens.push({ type: "brace", value: ch })
      i++
      continue
    }

    if (ch === ";") {
      buf += ";"
      flush()
      i++
      continue
    }

    buf += ch
    i++
  }
  flush()

  const lines: string[] = []
  let depth = 0

  for (let t = 0; t < tokens.length; t++) {
    const tok = tokens[t]
    const nextTok = tokens[t + 1]
    const indent = indentUnit.repeat(depth)

    if (tok.type === "comment" || tok.type === "linecomment") {
      lines.push(`${indent}${tok.value}`)
    } else if (tok.type === "brace" && tok.value === "}") {
      depth = Math.max(0, depth - 1)
      lines.push(`${indentUnit.repeat(depth)}}`)
      if (nextTok && nextTok.type === "text" && depth === 0) {
        lines.push("")
      }
    } else if (
      tok.type === "text" &&
      nextTok?.type === "brace" &&
      nextTok.value === "{"
    ) {
      const selector = tok.value.replace(/\s+/g, " ")
      lines.push(`${indent}${selector} {`)
      depth++
      t++ // consume '{'
    } else if (tok.type === "brace" && tok.value === "{") {
      lines.push(`${indent}{`)
      depth++
    } else {
      const cleanedDecl = tok.value
        .replace(/\s+/g, " ")
        .replace(/\s*:\s*/g, ": ")
      lines.push(`${indent}${cleanedDecl}`)
    }
  }

  return lines
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}
