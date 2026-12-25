const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
])

const ATTRIBUTE_NAMES = [
  "acceptCharset",
  "accessKey",
  "allowFullScreen",
  "autoCapitalize",
  "autoComplete",
  "autoFocus",
  "autoPlay",
  "cellPadding",
  "cellSpacing",
  "charSet",
  "colSpan",
  "contentEditable",
  "crossOrigin",
  "dateTime",
  "encType",
  "enterKeyHint",
  "fetchPriority",
  "formAction",
  "formEncType",
  "formMethod",
  "formNoValidate",
  "formTarget",
  "frameBorder",
  "hrefLang",
  "imageSizes",
  "imageSrcSet",
  "inputMode",
  "itemProp",
  "itemScope",
  "itemType",
  "maxLength",
  "minLength",
  "noModule",
  "noValidate",
  "playsInline",
  "popoverTarget",
  "popoverTargetAction",
  "readOnly",
  "referrerPolicy",
  "rowSpan",
  "spellCheck",
  "srcDoc",
  "srcLang",
  "srcSet",
  "tabIndex",
  "useMap",
]

const EVENT_NAMES = [
  "onAnimationEnd",
  "onAnimationIteration",
  "onAnimationStart",
  "onBlur",
  "onCanPlay",
  "onChange",
  "onClick",
  "onContextMenu",
  "onCopy",
  "onCut",
  "onDoubleClick",
  "onDrag",
  "onDragEnd",
  "onDragEnter",
  "onDragLeave",
  "onDragOver",
  "onDragStart",
  "onDrop",
  "onEnded",
  "onError",
  "onFocus",
  "onInput",
  "onInvalid",
  "onKeyDown",
  "onKeyPress",
  "onKeyUp",
  "onLoad",
  "onMouseDown",
  "onMouseEnter",
  "onMouseLeave",
  "onMouseMove",
  "onMouseOut",
  "onMouseOver",
  "onMouseUp",
  "onPaste",
  "onPause",
  "onPlay",
  "onPointerDown",
  "onPointerMove",
  "onPointerUp",
  "onReset",
  "onScroll",
  "onSelect",
  "onSubmit",
  "onToggle",
  "onTouchEnd",
  "onTouchMove",
  "onTouchStart",
  "onTransitionEnd",
  "onWheel",
]

const TO_JSX = new Map<string, string>([
  ["class", "className"],
  ["for", "htmlFor"],
  ["accept-charset", "acceptCharset"],
  ["http-equiv", "httpEquiv"],
  ["ondblclick", "onDoubleClick"],
  ...[...ATTRIBUTE_NAMES, ...EVENT_NAMES].map(
    (name) => [name.toLowerCase(), name] as [string, string]
  ),
])

const TO_HTML = new Map<string, string>(
  [...TO_JSX].map(([html, jsx]) => [jsx, html])
)

const UNITLESS = new Set([
  "animationIterationCount",
  "aspectRatio",
  "columnCount",
  "columns",
  "fillOpacity",
  "flex",
  "flexGrow",
  "flexShrink",
  "fontWeight",
  "gridColumn",
  "gridRow",
  "lineClamp",
  "lineHeight",
  "opacity",
  "order",
  "orphans",
  "scale",
  "strokeOpacity",
  "tabSize",
  "widows",
  "zIndex",
  "zoom",
])

const HTML_TOKEN_RE =
  /<!--([\s\S]*?)-->|<![^>]*>|<(\/?)([a-zA-Z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g

const HTML_ATTR_RE =
  /([^\s=/"'<>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g

function cssPropToCamel(prop: string): string {
  const name = prop.trim()
  if (name.startsWith("--")) return `"${name}"`
  return name
    .toLowerCase()
    .replace(/^-ms-/, "ms-")
    .replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())
}

function splitTopLevel(input: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let quote = ""
  let current = ""
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === "\\") {
        current += ch + (input[++i] ?? "")
        continue
      }
      if (ch === quote) quote = ""
    } else if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch
    } else if ("([{".includes(ch)) {
      depth++
    } else if (")]}".includes(ch)) {
      depth--
    } else if (ch === separator && depth === 0) {
      parts.push(current)
      current = ""
      continue
    }
    current += ch
  }
  parts.push(current)
  return parts.map((part) => part.trim()).filter(Boolean)
}

function styleToJsx(raw: string): string {
  const entries = splitTopLevel(raw, ";").flatMap((declaration) => {
    const idx = declaration.indexOf(":")
    if (idx === -1) return []
    const value = declaration
      .slice(idx + 1)
      .trim()
      .replace(/"/g, "'")
    return [`${cssPropToCamel(declaration.slice(0, idx))}: "${value}"`]
  })
  return entries.length ? `style={{ ${entries.join(", ")} }}` : ""
}

function attributeName(name: string): string {
  const known = TO_JSX.get(name.toLowerCase())
  if (known) return known
  if (/^(data|aria)-/i.test(name)) return name
  return name.replace(/[-:]([a-z])/g, (_, ch: string) => ch.toUpperCase())
}

function attributesToJsx(raw: string): string {
  const out: string[] = []
  for (const m of raw.matchAll(HTML_ATTR_RE)) {
    const value = m[2] ?? m[3] ?? m[4]
    const name = attributeName(m[1])
    if (value === undefined) {
      out.push(name)
    } else if (name === "style") {
      const style = styleToJsx(value)
      if (style) out.push(style)
    } else if (/^on[A-Z]/.test(name)) {
      out.push(`${name}={() => { ${value.trim().replace(/;$/, "")} }}`)
    } else {
      out.push(
        value.includes('"') ? `${name}='${value}'` : `${name}="${value}"`
      )
    }
  }
  return out.length ? ` ${out.join(" ")}` : ""
}

function escapeJsxText(text: string): string {
  return text.replace(/[{}]/g, (ch) => `{"${ch}"}`)
}

export function htmlToJsx(html: string): string {
  if (!html.trim()) return ""
  let out = ""
  let cursor = 0
  let depth = 0
  let roots = 0
  const addText = (text: string) => {
    if (depth === 0 && text.trim()) roots++
    out += escapeJsxText(text)
  }

  HTML_TOKEN_RE.lastIndex = 0
  let m: RegExpExecArray | null
  while ((m = HTML_TOKEN_RE.exec(html)) !== null) {
    addText(html.slice(cursor, m.index))
    cursor = HTML_TOKEN_RE.lastIndex
    if (m[1] !== undefined) {
      out += `{/*${m[1].replace(/\*\//g, "* /")}*/}`
      continue
    }
    if (!m[3]) continue
    const tag = m[3]
    const lower = tag.toLowerCase()
    if (m[2]) {
      if (VOID_TAGS.has(lower)) continue
      depth = Math.max(0, depth - 1)
      out += `</${tag}>`
      continue
    }
    if (depth === 0) roots++
    const selfClosing = /\/\s*$/.test(m[4]) || VOID_TAGS.has(lower)
    const attrs = attributesToJsx(m[4].replace(/\/\s*$/, ""))
    if (selfClosing) {
      out += `<${tag}${attrs} />`
      continue
    }
    out += `<${tag}${attrs}>`
    if (lower === "script" || lower === "style") {
      const end = html.toLowerCase().indexOf(`</${lower}`, cursor)
      const body = html.slice(cursor, end === -1 ? undefined : end)
      if (body.trim()) {
        out += `{\`${body.replace(/[`\\]|\$\{/g, (ch) => `\\${ch}`)}\`}`
      }
      cursor = end === -1 ? html.length : end
      HTML_TOKEN_RE.lastIndex = cursor
    }
    depth++
  }
  addText(html.slice(cursor))
  if (roots <= 1) return out
  const body = out
    .trim()
    .split("\n")
    .map((line) => (line ? `  ${line}` : line))
    .join("\n")
  return `<>\n${body}\n</>`
}

function camelToKebab(prop: string): string {
  if (prop.startsWith("--")) return prop
  return prop
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/^(webkit|moz|ms)-/, "-$1-")
}

function styleToHtml(body: string): string {
  return splitTopLevel(body, ",")
    .flatMap((pair) => {
      const idx = pair.indexOf(":")
      if (idx === -1) return []
      const prop = pair.slice(0, idx).trim().replace(/['"]/g, "")
      const raw = pair.slice(idx + 1).trim()
      const value = raw.replace(/^(['"`])([\s\S]*)\1$/, "$2")
      const needsPx =
        /^-?\d*\.?\d+$/.test(raw) && Number(raw) !== 0 && !UNITLESS.has(prop)
      return [`${camelToKebab(prop)}: ${value}${needsPx ? "px" : ""}`]
    })
    .join("; ")
}

function readBraces(input: string, start: number): number {
  let depth = 0
  let quote = ""
  for (let i = start; i < input.length; i++) {
    const ch = input[i]
    if (quote) {
      if (ch === "\\") i++
      else if (ch === quote) quote = ""
    } else if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch
    } else if (ch === "{") {
      depth++
    } else if (ch === "}" && --depth === 0) {
      return i
    }
  }
  return input.length - 1
}

function literalValue(expression: string): string | null {
  const m = expression.match(/^(['"`])([\s\S]*)\1$/)
  if (m && !(m[1] === "`" && m[2].includes("${"))) {
    return m[2].replace(/\\([`"'\\$])/g, "$1")
  }
  return /^-?\d*\.?\d+$/.test(expression) ? expression : null
}

function htmlAttributeName(name: string): string {
  const known = TO_HTML.get(name)
  if (known) return known
  if (/^(viewBox|preserveAspectRatio)$/.test(name)) return name
  if (/^xlink[A-Z]/.test(name)) {
    return `xlink:${name.slice(5).toLowerCase()}`
  }
  return /^(stroke|fill|clip|font|text|marker|stop|dominant|color)[A-Z]/.test(
    name
  )
    ? camelToKebab(name)
    : name
}

function convertJsxTag(jsx: string, start: number): [string, number] {
  let i = start + 1
  let out = "<"
  while (i < jsx.length && /[\w:./-]/.test(jsx[i])) {
    if (jsx[i] === "/" && jsx[i + 1] === ">") break
    out += jsx[i++]
  }
  while (i < jsx.length) {
    const ch = jsx[i]
    if (ch === ">") return [`${out}>`, i + 1]
    if (ch === "{") {
      i = readBraces(jsx, i) + 1
      continue
    }
    const name = jsx.slice(i).match(/^[A-Za-z_][\w:.-]*/)?.[0]
    if (!name) {
      out += ch
      i++
      continue
    }
    i += name.length
    const htmlName = htmlAttributeName(name)
    if (jsx[i] !== "=") {
      out += htmlName
      continue
    }
    i++
    if (jsx[i] === "{") {
      const end = readBraces(jsx, i)
      const expression = jsx.slice(i + 1, end).trim()
      i = end + 1
      if (name === "style" && expression.startsWith("{")) {
        out += `style="${styleToHtml(expression.slice(1, -1)).replace(/"/g, "'")}"`
        continue
      }
      if (expression === "true") {
        out += htmlName
        continue
      }
      const handler = expression.match(/^\(\)\s*=>\s*\{([\s\S]*)\}$/)
      const value =
        literalValue(expression) ??
        (handler ? handler[1].trim() : `{${expression}}`)
      out += `${htmlName}="${value.replace(/"/g, "&quot;")}"`
      continue
    }
    const quoted = jsx.slice(i).match(/^"[^"]*"|^'[^']*'/)?.[0] ?? ""
    i += quoted.length
    out += `${htmlName}=${quoted}`
  }
  return [out, i]
}

export function jsxToHtml(jsx: string): string {
  if (!jsx.trim()) return ""
  let out = ""
  let i = 0
  while (i < jsx.length) {
    const ch = jsx[i]
    if (ch === "<" && /^<\/?>/.test(jsx.slice(i, i + 3))) {
      i += jsx[i + 1] === "/" ? 3 : 2
      continue
    }
    if (ch === "<" && /[A-Za-z/]/.test(jsx[i + 1] ?? "")) {
      const [tag, next] = convertJsxTag(jsx, i)
      const name = tag.match(/^<([\w:.-]+)/)?.[1] ?? ""
      out +=
        tag.endsWith("/>") && !VOID_TAGS.has(name.toLowerCase())
          ? `${tag.replace(/\s*\/>$/, "")}></${name}>`
          : tag
      i = next
      continue
    }
    if (ch === "{") {
      const end = readBraces(jsx, i)
      const expression = jsx.slice(i + 1, end).trim()
      const comment = expression.match(/^\/\*([\s\S]*)\*\/$/)
      const literal = literalValue(expression)
      if (comment) out += `<!--${comment[1]}-->`
      else if (literal !== null) out += literal
      else if (expression) out += `{${expression}}`
      i = end + 1
      continue
    }
    out += ch
    i++
  }
  const dedented = jsx.trim().startsWith("<>")
    ? out.replace(/^ {2}/gm, "").trim()
    : out
  return dedented
}
