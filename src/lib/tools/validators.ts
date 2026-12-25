import { findDuplicateJsonKeys } from "@/lib/tools/json-xml"

export interface ValidationMessage {
  line: number
  severity: "error" | "warning"
  message: string
}

const VOID_HTML_TAGS = new Set([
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
  "param",
  "source",
  "track",
  "wbr",
])

const OPTIONAL_END_TAGS = new Set([
  "body",
  "colgroup",
  "dd",
  "dt",
  "head",
  "html",
  "li",
  "optgroup",
  "option",
  "p",
  "rp",
  "rt",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
])

const P_CLOSERS =
  "address article aside blockquote details div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr main menu nav ol p pre search section table ul".split(
    " "
  )

const IMPLIED_CLOSERS: Record<string, string[]> = {
  dd: ["dd", "dt"],
  dt: ["dd", "dt"],
  li: ["li"],
  optgroup: ["option", "optgroup"],
  option: ["option"],
  tbody: ["td", "th", "tr", "thead", "tbody"],
  td: ["td", "th"],
  tfoot: ["td", "th", "tr", "tbody"],
  th: ["td", "th"],
  tr: ["td", "th", "tr"],
  ...Object.fromEntries(P_CLOSERS.map((tag) => [tag, ["p"]])),
}

export function validateHtmlDocument(html: string): {
  valid: boolean
  errors: ValidationMessage[]
  warnings: ValidationMessage[]
  tagCount: number
} {
  const errors: ValidationMessage[] = []
  const warnings: ValidationMessage[] = []
  let tagCount = 0

  if (!html.trim()) {
    return { valid: true, errors, warnings, tagCount: 0 }
  }

  if (/<html\b/i.test(html) && !/<!doctype\s+html>/i.test(html)) {
    warnings.push({
      line: 1,
      severity: "warning",
      message: "Document has <html> but is missing <!DOCTYPE html> declaration",
    })
  }

  const clean = html.replace(/<!--[\s\S]*?-->/g, (m) =>
    m.replace(/[^\n]/g, " ")
  )
  const stack: Array<{ tag: string; line: number }> = []
  const seenIds = new Map<string, number>()

  const tagRe = /<\/?([a-zA-Z][a-zA-Z0-9-]*)\b((?:"[^"]*"|'[^']*'|[^'">])*)>/g
  let m: RegExpExecArray | null
  let inRawText: string | null = null

  while ((m = tagRe.exec(clean)) !== null) {
    const full = m[0]
    const tag = m[1].toLowerCase()
    const attrs = m[2] ?? ""
    const line = clean.slice(0, m.index).split("\n").length
    const isClosing = full.startsWith("</")
    const isSelfClosing = full.endsWith("/>") || VOID_HTML_TAGS.has(tag)

    if (inRawText) {
      if (isClosing && tag === inRawText) {
        inRawText = null
      }
      continue
    }

    tagCount++

    if (isClosing) {
      if (VOID_HTML_TAGS.has(tag)) {
        warnings.push({
          line,
          severity: "warning",
          message: `Unnecessary closing tag </${tag}> for void element`,
        })
        continue
      }
      const matchIdx = [...stack].reverse().findIndex((s) => s.tag === tag)
      if (matchIdx === -1) {
        errors.push({
          line,
          severity: "error",
          message: `Unexpected closing tag </${tag}> with no matching opening tag`,
        })
      } else {
        const realIdx = stack.length - 1 - matchIdx
        for (let k = stack.length - 1; k > realIdx; k--) {
          if (OPTIONAL_END_TAGS.has(stack[k].tag)) continue
          errors.push({
            line: stack[k].line,
            severity: "error",
            message: `Unclosed tag <${stack[k].tag}> before </${tag}> on line ${line}`,
          })
        }
        stack.length = realIdx
      }
      continue
    }

    const implied = IMPLIED_CLOSERS[tag] ?? []
    while (stack.length > 0 && implied.includes(stack[stack.length - 1].tag)) {
      stack.pop()
    }

    const idMatch = attrs.match(/(?:^|\s)id\s*=\s*["']([^"']+)["']/i)
    if (idMatch) {
      const idVal = idMatch[1]
      if (seenIds.has(idVal)) {
        errors.push({
          line,
          severity: "error",
          message: `Duplicate id="${idVal}" (previously defined on line ${seenIds.get(idVal)})`,
        })
      } else {
        seenIds.set(idVal, line)
      }
    }

    if (tag === "img" && !/\balt\s*=/i.test(attrs)) {
      warnings.push({
        line,
        severity: "warning",
        message: "<img> element is missing an alt attribute",
      })
    }
    if (tag === "html" && !/\blang\s*=/i.test(attrs)) {
      warnings.push({
        line,
        severity: "warning",
        message: "<html> element should specify a lang attribute",
      })
    }

    if (!isSelfClosing) {
      if (tag === "script" || tag === "style") {
        inRawText = tag
      } else {
        stack.push({ tag, line })
      }
    }
  }

  for (const unclosed of stack) {
    if (OPTIONAL_END_TAGS.has(unclosed.tag)) continue
    errors.push({
      line: unclosed.line,
      severity: "error",
      message: `Unclosed <${unclosed.tag}> tag`,
    })
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    tagCount,
  }
}

export function validateJsonDocument(input: string): {
  valid: boolean
  error?: string
  line?: number
  column?: number
  rootType: string
  bytes: number
  formatted?: string
  minified?: string
  duplicateKeys?: string[]
} {
  const bytes = new TextEncoder().encode(input).length
  if (!input.trim()) {
    return {
      valid: false,
      error: "Enter JSON to validate",
      rootType: "none",
      bytes,
    }
  }
  try {
    const parsed = JSON.parse(input) as unknown
    const rootType = Array.isArray(parsed)
      ? `array (${parsed.length} items)`
      : parsed === null
        ? "null"
        : typeof parsed === "object"
          ? `object (${Object.keys(parsed as Record<string, unknown>).length} keys)`
          : typeof parsed
    return {
      valid: true,
      rootType,
      bytes,
      duplicateKeys: findDuplicateJsonKeys(input),
      formatted: JSON.stringify(parsed, null, 2),
      minified: JSON.stringify(parsed),
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Invalid JSON"
    const posMatch = msg.match(/position\s+(\d+)/i)
    let line: number | undefined
    let column: number | undefined
    if (posMatch) {
      const idx = Number(posMatch[1])
      const slice = input.slice(0, idx)
      const parts = slice.split("\n")
      line = parts.length
      column = parts[parts.length - 1].length + 1
    }
    return {
      valid: false,
      error: msg,
      line,
      column,
      rootType: "invalid",
      bytes,
    }
  }
}

export function validateXmlDocument(xml: string): {
  valid: boolean
  errors: ValidationMessage[]
  warnings: ValidationMessage[]
  elementCount: number
} {
  const errors: ValidationMessage[] = []
  const warnings: ValidationMessage[] = []
  let elementCount = 0

  if (!xml.trim()) {
    return { valid: true, errors, warnings, elementCount: 0 }
  }

  const masked = xml
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, " "))

  if (
    /<\?xml[^>]*\?>/i.test(masked) &&
    !masked.trimStart().startsWith("<?xml")
  ) {
    errors.push({
      line: 1,
      severity: "error",
      message:
        "XML declaration <?xml ...?> must appear at the start of the document",
    })
  }

  const textWithoutTags = masked.replace(/<[^>]+>/g, (m) =>
    m.replace(/[^\n]/g, " ")
  )
  textWithoutTags.split("\n").forEach((lnText, idx) => {
    const ampRe = /&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g
    if (ampRe.test(lnText)) {
      errors.push({
        line: idx + 1,
        severity: "error",
        message: "Unescaped '&' in XML character data (use &amp;)",
      })
    }
  })

  const stack: Array<{ tag: string; line: number }> = []
  let rootCount = 0

  const tagRe = /<(\/?)([a-zA-Z_:][\w:.-]*)([^>]*)>/g
  let m: RegExpExecArray | null

  while ((m = tagRe.exec(masked)) !== null) {
    const isClosing = m[1] === "/"
    const tag = m[2]
    const attrs = m[3] ?? ""
    const line = masked.slice(0, m.index).split("\n").length
    const isSelfClosing = attrs.trimEnd().endsWith("/")

    if (masked[m.index + 1] === "?" || masked[m.index + 1] === "!") continue

    if (isClosing) {
      if (stack.length === 0) {
        errors.push({
          line,
          severity: "error",
          message: `Unexpected closing tag </${tag}>`,
        })
      } else {
        const idx = [...stack].reverse().findIndex((s) => s.tag === tag)
        if (idx === -1) {
          errors.push({
            line,
            severity: "error",
            message: `Mismatched closing tag </${tag}>; expected </${stack[stack.length - 1].tag}> (opened on line ${stack[stack.length - 1].line})`,
          })
        } else {
          const realIdx = stack.length - 1 - idx
          for (let k = stack.length - 1; k > realIdx; k--) {
            errors.push({
              line: stack[k].line,
              severity: "error",
              message: `Unclosed XML element <${stack[k].tag}> before </${tag}>`,
            })
          }
          stack.length = realIdx
        }
      }
      continue
    }

    elementCount++
    if (stack.length === 0) {
      rootCount++
      if (rootCount > 1) {
        errors.push({
          line,
          severity: "error",
          message: `Multiple root elements detected (<${tag}>)`,
        })
      }
    }

    const attrClean = attrs.replace(/\/\s*$/, "").trim()
    if (attrClean && /\b[a-zA-Z_:]+\s*=\s*[^"'\s]/.test(attrClean)) {
      errors.push({
        line,
        severity: "error",
        message: `Unquoted attribute value inside <${tag}>`,
      })
    }

    if (!isSelfClosing) {
      stack.push({ tag, line })
    }
  }

  for (const left of stack) {
    errors.push({
      line: left.line,
      severity: "error",
      message: `Unclosed XML element <${left.tag}>`,
    })
  }

  if (elementCount === 0) {
    warnings.push({
      line: 1,
      severity: "warning",
      message: "No XML elements found",
    })
  }

  return { valid: errors.length === 0, errors, warnings, elementCount }
}

const DOMAIN_TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gamil.com": "gmail.com",
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "hotmial.com": "hotmail.com",
  "outlok.com": "outlook.com",
  "icoud.com": "icloud.com",
}

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "10minutemail.com",
  "tempmail.com",
  "yopmail.com",
  "trashmail.com",
])

const ROLE_PREFIXES = new Set([
  "admin",
  "support",
  "info",
  "noreply",
  "no-reply",
  "sales",
  "contact",
  "postmaster",
])

export interface EmailCheckResult {
  email: string
  valid: boolean
  localPart: string
  domain: string
  suggestedFix?: string
  isDisposable: boolean
  isRoleBased: boolean
  hasSubaddress: boolean
  error?: string
}

export function validateEmailAddress(raw: string): EmailCheckResult {
  const email = raw.trim()
  const atIdx = email.lastIndexOf("@")
  if (!email || atIdx <= 0 || atIdx === email.length - 1) {
    return {
      email,
      valid: false,
      localPart: "",
      domain: "",
      isDisposable: false,
      isRoleBased: false,
      hasSubaddress: false,
      error: "Missing valid local-part@domain structure",
    }
  }

  const localPart = email.slice(0, atIdx)
  const domain = email.slice(atIdx + 1).toLowerCase()

  const emailRe =
    /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/
  if (
    localPart.length > 64 ||
    email.length > 254 ||
    /\.\./.test(email) ||
    /^\.|\.$/.test(localPart) ||
    !/\.(?:[a-z]{2,}|xn--[a-z0-9-]+)$/i.test(domain) ||
    !emailRe.test(email)
  ) {
    return {
      email,
      valid: false,
      localPart,
      domain,
      isDisposable: DISPOSABLE_DOMAINS.has(domain),
      isRoleBased: false,
      hasSubaddress: localPart.includes("+"),
      error: "Invalid email syntax or domain TLD",
    }
  }

  const baseLocal = localPart.split("+")[0].toLowerCase()
  const typoFix = DOMAIN_TYPOS[domain]
  return {
    email,
    valid: true,
    localPart,
    domain,
    suggestedFix: typoFix ? `${localPart}@${typoFix}` : undefined,
    isDisposable: DISPOSABLE_DOMAINS.has(domain),
    isRoleBased: ROLE_PREFIXES.has(baseLocal),
    hasSubaddress: localPart.includes("+"),
  }
}

export interface UrlCheckResult {
  raw: string
  valid: boolean
  protocol: string
  hostname: string
  port: string
  pathname: string
  searchParams: Array<[string, string]>
  hash: string
  warnings: string[]
  error?: string
}

export function validateUrlDetails(rawInput: string): UrlCheckResult {
  const raw = rawInput.trim()
  if (!raw) {
    return {
      raw,
      valid: false,
      protocol: "",
      hostname: "",
      port: "",
      pathname: "",
      searchParams: [],
      hash: "",
      warnings: [],
      error: "Enter a URL to validate",
    }
  }

  try {
    const u = new URL(raw)
    const warnings: string[] = []
    if (u.protocol === "http:") {
      warnings.push("Uses unencrypted http:// instead of https://")
    }
    if (u.username || u.password) {
      warnings.push("Contains embedded credentials in URL")
    }
    if (!["http:", "https:", "ws:", "wss:", "ftp:"].includes(u.protocol)) {
      warnings.push(`Non-standard web scheme "${u.protocol}"`)
    }
    if (
      u.hostname === "localhost" ||
      /^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname)
    ) {
      warnings.push("Points to localhost or raw IPv4 address")
    }

    return {
      raw,
      valid: true,
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port,
      pathname: u.pathname,
      searchParams: Array.from(u.searchParams.entries()),
      hash: u.hash,
      warnings,
    }
  } catch {
    return {
      raw,
      valid: false,
      protocol: "",
      hostname: "",
      port: "",
      pathname: "",
      searchParams: [],
      hash: "",
      warnings: [],
      error: "Invalid URL (include protocol such as https://)",
    }
  }
}

export interface CreditCardValidation {
  digits: string
  formatted: string
  masked: string
  network: string
  luhnValid: boolean
  lengthValid: boolean
  valid: boolean
}

export function detectCardNetwork(digits: string): {
  name: string
  validLengths: number[]
} {
  if (/^4/.test(digits)) return { name: "Visa", validLengths: [13, 16, 19] }
  if (/^(5[1-5]|222[1-9]|22[3-9]|2[3-6]|27[01]|2720)/.test(digits)) {
    return { name: "Mastercard", validLengths: [16] }
  }
  if (/^3[47]/.test(digits)) {
    return { name: "American Express", validLengths: [15] }
  }
  if (/^(6011|65|64[4-9])/.test(digits)) {
    return { name: "Discover", validLengths: [16, 19] }
  }
  if (/^(30[0-5]|36|38)/.test(digits)) {
    return { name: "Diners Club", validLengths: [14, 16] }
  }
  if (/^35(2[89]|[3-8])/.test(digits)) {
    return { name: "JCB", validLengths: [16, 19] }
  }
  return { name: "Unknown", validLengths: [13, 14, 15, 16, 19] }
}

export function checkLuhn(digits: string): boolean {
  if (!/^\d{12,19}$/.test(digits)) return false
  let sum = 0
  let doubleNext = false
  for (let i = digits.length - 1; i >= 0; i--) {
    let d = Number(digits[i])
    if (doubleNext) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
    doubleNext = !doubleNext
  }
  return sum % 10 === 0
}

export function validateCreditCardNumber(raw: string): CreditCardValidation {
  const digits = raw.replace(/\D/g, "")
  const { name, validLengths } = detectCardNetwork(digits)
  const luhnValid = checkLuhn(digits)
  const lengthValid = validLengths.includes(digits.length)
  const formatted =
    digits.length === 15 && /^3[47]/.test(digits)
      ? digits.replace(/^(.{4})(.{6})(.{5})$/, "$1 $2 $3")
      : digits.replace(/(.{4})/g, "$1 ").trim()
  const masked =
    digits.length >= 4
      ? `${"•".repeat(Math.max(0, digits.length - 4))}${digits.slice(-4)}`
      : digits

  return {
    digits,
    formatted,
    masked,
    network: name,
    luhnValid,
    lengthValid,
    valid: luhnValid && lengthValid,
  }
}

export interface FaviconAuditResult {
  score: number
  checks: Array<{ id: string; label: string; found: boolean; detail: string }>
  recommendedHeadSnippet: string
}

export function auditFaviconHead(html: string): FaviconAuditResult {
  const checks = [
    {
      id: "icon",
      label: 'Standard <link rel="icon">',
      found: /<link[^>]*\brel\s*=\s*["'][^"']*\bicon\b[^"']*["'][^>]*>/i.test(
        html
      ),
      detail: "Primary browser tab icon (SVG or ICO)",
    },
    {
      id: "apple",
      label: 'Apple Touch Icon (<link rel="apple-touch-icon">)',
      found: /<link[^>]*\brel\s*=\s*["']apple-touch-icon["'][^>]*>/i.test(html),
      detail: "180×180 icon for iOS home screen bookmarks",
    },
    {
      id: "manifest",
      label: 'Web Manifest (<link rel="manifest">)',
      found: /<link[^>]*\brel\s*=\s*["']manifest["'][^>]*>/i.test(html),
      detail: "PWA icon set and install metadata",
    },
    {
      id: "svg",
      label: 'Vector SVG Favicon (type="image/svg+xml")',
      found: /<link[^>]*image\/svg\+xml[^>]*>/i.test(html),
      detail: "Crisp light/dark scaling across HiDPI screens",
    },
    {
      id: "theme",
      label: '<meta name="theme-color">',
      found: /<meta[^>]*\bname\s*=\s*["']theme-color["'][^>]*>/i.test(html),
      detail: "Mobile address bar accent tint",
    },
  ]

  const passed = checks.filter((c) => c.found).length
  const score = Math.round((passed / checks.length) * 100)

  const missingLines: string[] = []
  if (!checks[0].found)
    missingLines.push('<link rel="icon" href="/favicon.ico" sizes="any" />')
  if (!checks[3].found)
    missingLines.push(
      '<link rel="icon" href="/icon.svg" type="image/svg+xml" />'
    )
  if (!checks[1].found)
    missingLines.push(
      '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />'
    )
  if (!checks[2].found)
    missingLines.push('<link rel="manifest" href="/manifest.webmanifest" />')
  if (!checks[4].found)
    missingLines.push('<meta name="theme-color" content="#0f172a" />')

  return {
    score,
    checks,
    recommendedHeadSnippet:
      missingLines.length > 0
        ? missingLines.join("\n")
        : "<!-- All recommended favicon & manifest tags present -->",
  }
}
