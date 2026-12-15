export type FindingLevel = "pass" | "info" | "warn" | "fail"

export interface Finding {
  level: FindingLevel
  title: string
  detail: string
  fix?: string
}

export interface ParsedHeaders {
  status: string | null
  headers: Array<{ name: string; value: string }>
  get(name: string): string | null
  getAll(name: string): string[]
}

export function parseHttpHeaders(text: string): ParsedHeaders {
  const lines = text.replace(/\r\n/g, "\n").split("\n")
  const headers: Array<{ name: string; value: string }> = []
  let status: string | null = null
  for (const raw of lines) {
    if (!raw.trim()) continue
    if (/^HTTP\/\d/i.test(raw.trim())) {
      status = raw.trim()
      continue
    }
    if (/^[ \t]/.test(raw) && headers.length) {
      headers[headers.length - 1].value += ` ${raw.trim()}`
      continue
    }
    const idx = raw.indexOf(":")
    if (idx <= 0) continue
    headers.push({
      name: raw.slice(0, idx).trim().toLowerCase(),
      value: raw.slice(idx + 1).trim(),
    })
  }
  return {
    status,
    headers,
    get: (name) => {
      const found = headers.filter((h) => h.name === name.toLowerCase())
      return found.length ? found.map((h) => h.value).join(", ") : null
    },
    getAll: (name) =>
      headers.filter((h) => h.name === name.toLowerCase()).map((h) => h.value),
  }
}

export type CspDirectives = Map<string, string[]>

export interface ParsedCsp {
  directives: CspDirectives
  duplicates: string[]
}

export function parseCsp(policy: string): ParsedCsp {
  const directives: CspDirectives = new Map()
  const duplicates: string[] = []
  for (const part of policy.split(";")) {
    const tokens = part.trim().split(/\s+/).filter(Boolean)
    if (!tokens.length) continue
    const name = tokens[0].toLowerCase()
    if (directives.has(name)) {
      duplicates.push(name)
      continue
    }
    directives.set(name, tokens.slice(1))
  }
  return { directives, duplicates }
}

export function serializeCsp(directives: Array<[string, string[]]>): string {
  return directives
    .filter(([name]) => name.trim())
    .map(([name, sources]) => [name, ...sources.filter(Boolean)].join(" "))
    .join("; ")
}

export const CSP_DIRECTIVES = [
  "default-src",
  "script-src",
  "script-src-elem",
  "script-src-attr",
  "style-src",
  "style-src-elem",
  "style-src-attr",
  "img-src",
  "font-src",
  "connect-src",
  "media-src",
  "object-src",
  "frame-src",
  "child-src",
  "worker-src",
  "manifest-src",
  "base-uri",
  "form-action",
  "frame-ancestors",
  "upgrade-insecure-requests",
  "report-to",
  "report-uri",
  "require-trusted-types-for",
  "trusted-types",
  "sandbox",
  "fenced-frame-src",
]

const DEPRECATED = new Set([
  "block-all-mixed-content",
  "plugin-types",
  "prefetch-src",
  "referrer",
  "reflected-xss",
  "navigate-to",
])

const FETCH_FALLBACK: Record<string, string> = {
  "script-src-elem": "script-src",
  "script-src-attr": "script-src",
  "style-src-elem": "style-src",
  "style-src-attr": "style-src",
}

function effectiveSources(
  d: CspDirectives,
  name: string
): { sources: string[] | null; from: string | null } {
  if (d.has(name)) return { sources: d.get(name)!, from: name }
  const parent = FETCH_FALLBACK[name]
  if (parent && d.has(parent)) return { sources: d.get(parent)!, from: parent }
  if (d.has("default-src"))
    return { sources: d.get("default-src")!, from: "default-src" }
  return { sources: null, from: null }
}

const hasNonceOrHash = (s: string[]) =>
  s.some((x) => /^'(nonce-|sha(256|384|512)-)/i.test(x))

export function evaluateCsp(policy: string): Finding[] {
  const findings: Finding[] = []
  const { directives: d, duplicates } = parseCsp(policy)
  if (d.size === 0) {
    return [
      {
        level: "fail",
        title: "Empty policy",
        detail: "No directives were found.",
      },
    ]
  }
  for (const dup of duplicates) {
    findings.push({
      level: "warn",
      title: `Duplicate ${dup}`,
      detail: "Browsers use the first occurrence and ignore the rest.",
      fix: `Merge the ${dup} values into one directive.`,
    })
  }
  for (const name of d.keys()) {
    if (DEPRECATED.has(name)) {
      findings.push({
        level: "warn",
        title: `Deprecated ${name}`,
        detail: "This directive is deprecated or no longer supported.",
        fix: `Remove ${name}.`,
      })
    } else if (!CSP_DIRECTIVES.includes(name)) {
      findings.push({
        level: "warn",
        title: `Unknown directive ${name}`,
        detail:
          "Browsers ignore directives they do not recognize; check the spelling.",
      })
    }
  }

  const script = effectiveSources(d, "script-src")
  if (!script.sources) {
    findings.push({
      level: "fail",
      title: "No script-src or default-src",
      detail: "Scripts can load from anywhere.",
      fix: "Add script-src with nonces or hashes, or a restrictive default-src.",
    })
  } else {
    const s = script.sources
    const nonce = hasNonceOrHash(s)
    const strictDynamic = s.includes("'strict-dynamic'")
    if (s.includes("'unsafe-inline'") && !nonce) {
      findings.push({
        level: "fail",
        title: `'unsafe-inline' in ${script.from}`,
        detail:
          "Inline scripts run freely, so the policy gives little XSS protection.",
        fix: "Use nonces or hashes for inline scripts.",
      })
    } else if (s.includes("'unsafe-inline'") && nonce) {
      findings.push({
        level: "info",
        title: "'unsafe-inline' with nonce or hash",
        detail:
          "Modern browsers ignore 'unsafe-inline' when a nonce or hash is present; it only helps very old browsers.",
      })
    }
    if (s.includes("'unsafe-eval'")) {
      findings.push({
        level: "warn",
        title: `'unsafe-eval' in ${script.from}`,
        detail: "eval() and new Function() are allowed.",
        fix: "Remove 'unsafe-eval' or use 'wasm-unsafe-eval' if only WebAssembly needs it.",
      })
    }
    const broad = s.filter(
      (x) =>
        x === "*" ||
        /^(https?:|data:|blob:|filesystem:)$/i.test(x) ||
        /^\*\./.test(x)
    )
    if (broad.length && !strictDynamic) {
      findings.push({
        level: "fail",
        title: `Broad script sources: ${broad.join(" ")}`,
        detail: "Attackers can host scripts on any matching origin.",
        fix: "List exact origins or switch to a nonce with 'strict-dynamic'.",
      })
    }
    const insecure = s.filter((x) => /^http:\/\//i.test(x))
    if (insecure.length) {
      findings.push({
        level: "warn",
        title: "Scripts allowed over http://",
        detail: insecure.join(" "),
        fix: "Use https:// origins.",
      })
    }
    if (strictDynamic && !nonce) {
      findings.push({
        level: "warn",
        title: "'strict-dynamic' without nonce or hash",
        detail:
          "'strict-dynamic' blocks all scripts unless a nonce or hash bootstraps trust.",
      })
    }
    if (nonce && strictDynamic) {
      findings.push({
        level: "pass",
        title: "Nonce or hash with 'strict-dynamic'",
        detail: "This is the recommended strict CSP pattern.",
      })
    } else if (nonce) {
      findings.push({
        level: "pass",
        title: "Script nonces or hashes",
        detail: "Inline scripts must carry a matching nonce or hash.",
      })
    }
  }

  const object = effectiveSources(d, "object-src")
  if (
    !object.sources ||
    !(object.sources.length === 1 && object.sources[0] === "'none'")
  ) {
    findings.push({
      level: "warn",
      title: "object-src is not 'none'",
      detail: "Plugins such as <object> and <embed> can load content.",
      fix: "Add object-src 'none'.",
    })
  }
  if (!d.has("base-uri")) {
    findings.push({
      level: "warn",
      title: "Missing base-uri",
      detail: "An injected <base> tag can redirect relative script URLs.",
      fix: "Add base-uri 'none' or 'self'.",
    })
  }
  if (!d.has("frame-ancestors")) {
    findings.push({
      level: "info",
      title: "Missing frame-ancestors",
      detail: "The page can be framed unless X-Frame-Options blocks it.",
      fix: "Add frame-ancestors 'none' or 'self' to prevent clickjacking.",
    })
  } else {
    findings.push({
      level: "pass",
      title: "frame-ancestors set",
      detail: `Framing is limited to: ${d.get("frame-ancestors")!.join(" ") || "nothing"}`,
    })
  }
  if (!d.has("form-action")) {
    findings.push({
      level: "info",
      title: "Missing form-action",
      detail:
        "Forms can submit to any origin; form-action does not fall back to default-src.",
      fix: "Add form-action 'self'.",
    })
  }
  const style = effectiveSources(d, "style-src")
  if (style.sources?.includes("'unsafe-inline'")) {
    findings.push({
      level: "info",
      title: `'unsafe-inline' in ${style.from} for styles`,
      detail: "Common and lower risk than scripts, but allows CSS injection.",
    })
  }
  if (d.has("report-uri") && !d.has("report-to")) {
    findings.push({
      level: "info",
      title: "report-uri without report-to",
      detail:
        "report-uri is deprecated in favor of report-to; keep both for compatibility.",
    })
  }
  if (!d.has("upgrade-insecure-requests")) {
    findings.push({
      level: "info",
      title: "No upgrade-insecure-requests",
      detail: "Optional: upgrades http:// subresource URLs to https://.",
    })
  }
  return findings
}

const LEVEL_WEIGHT: Record<FindingLevel, number> = {
  pass: 0,
  info: 0,
  warn: 1,
  fail: 3,
}

export function gradeFindings(findings: Finding[]): {
  score: number
  grade: string
} {
  const penalty = findings.reduce((s, f) => s + LEVEL_WEIGHT[f.level], 0)
  const score = Math.max(0, 100 - penalty * 8)
  const grade =
    score >= 95
      ? "A+"
      : score >= 85
        ? "A"
        : score >= 70
          ? "B"
          : score >= 55
            ? "C"
            : score >= 40
              ? "D"
              : "F"
  return { score, grade }
}

function parseCookie(value: string) {
  const [pair, ...attrs] = value.split(";").map((s) => s.trim())
  const name = pair.split("=")[0]
  const map = new Map<string, string>()
  for (const a of attrs) {
    const [k, ...v] = a.split("=")
    map.set(k.toLowerCase(), v.join("="))
  }
  return { name, attrs: map }
}

export interface HeaderReport {
  findings: Finding[]
  score: number
  grade: string
  headerCount: number
  status: string | null
}

export function analyzeSecurityHeaders(text: string): HeaderReport {
  const h = parseHttpHeaders(text)
  const f: Finding[] = []

  const hsts = h.get("strict-transport-security")
  if (!hsts) {
    f.push({
      level: "fail",
      title: "Strict-Transport-Security missing",
      detail: "Browsers may connect over plain HTTP first.",
      fix: "Strict-Transport-Security: max-age=63072000; includeSubDomains; preload",
    })
  } else {
    const maxAge = Number(/max-age=(\d+)/i.exec(hsts)?.[1] ?? 0)
    if (maxAge < 15552000) {
      f.push({
        level: "warn",
        title: "HSTS max-age is short",
        detail: `max-age=${maxAge} (${Math.round(maxAge / 86400)} days).`,
        fix: "Use at least 31536000 (1 year).",
      })
    } else {
      f.push({
        level: "pass",
        title: "Strict-Transport-Security",
        detail: `max-age ${Math.round(maxAge / 86400)} days${/includesubdomains/i.test(hsts) ? ", includeSubDomains" : ""}${/preload/i.test(hsts) ? ", preload" : ""}.`,
      })
    }
    if (!/includesubdomains/i.test(hsts)) {
      f.push({
        level: "info",
        title: "HSTS without includeSubDomains",
        detail: "Subdomains are not covered.",
      })
    }
  }

  const csp = h.get("content-security-policy")
  const cspRo = h.get("content-security-policy-report-only")
  if (!csp) {
    f.push({
      level: cspRo ? "warn" : "fail",
      title: cspRo ? "CSP is report-only" : "Content-Security-Policy missing",
      detail: cspRo
        ? "Violations are reported but not blocked."
        : "No policy limits where scripts and other resources load from.",
      fix: "Start with: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'",
    })
  } else {
    const issues = evaluateCsp(csp).filter(
      (x) => x.level === "fail" || x.level === "warn"
    )
    f.push(
      issues.length
        ? {
            level: issues.some((i) => i.level === "fail") ? "warn" : "info",
            title: "Content-Security-Policy has gaps",
            detail: issues.map((i) => i.title).join("; "),
            fix: "Open the CSP evaluator for details.",
          }
        : {
            level: "pass",
            title: "Content-Security-Policy",
            detail: "No major issues found.",
          }
    )
  }

  const xfo = h.get("x-frame-options")
  const frameAncestors = csp
    ? parseCsp(csp).directives.has("frame-ancestors")
    : false
  if (frameAncestors) {
    f.push({
      level: "pass",
      title: "Clickjacking protection",
      detail: "CSP frame-ancestors is set.",
    })
  } else if (xfo && /^(deny|sameorigin)$/i.test(xfo.trim())) {
    f.push({ level: "pass", title: "X-Frame-Options", detail: xfo })
  } else {
    f.push({
      level: "warn",
      title: "No clickjacking protection",
      detail: xfo
        ? `X-Frame-Options '${xfo}' is not DENY or SAMEORIGIN.`
        : "Neither X-Frame-Options nor frame-ancestors is set.",
      fix: "X-Frame-Options: DENY, or CSP frame-ancestors 'none'",
    })
  }

  const xcto = h.get("x-content-type-options")
  f.push(
    xcto?.trim().toLowerCase() === "nosniff"
      ? { level: "pass", title: "X-Content-Type-Options", detail: "nosniff" }
      : {
          level: "warn",
          title: "X-Content-Type-Options missing",
          detail: "Browsers may MIME-sniff responses.",
          fix: "X-Content-Type-Options: nosniff",
        }
  )

  const referrer = h.get("referrer-policy")
  if (!referrer) {
    f.push({
      level: "warn",
      title: "Referrer-Policy missing",
      detail:
        "Browsers default to strict-origin-when-cross-origin, but older ones leak full URLs.",
      fix: "Referrer-Policy: strict-origin-when-cross-origin",
    })
  } else if (/unsafe-url|no-referrer-when-downgrade/i.test(referrer)) {
    f.push({
      level: "warn",
      title: "Referrer-Policy leaks URLs",
      detail: referrer,
      fix: "Use strict-origin-when-cross-origin or no-referrer.",
    })
  } else {
    f.push({ level: "pass", title: "Referrer-Policy", detail: referrer })
  }

  const pp = h.get("permissions-policy")
  f.push(
    pp
      ? {
          level: "pass",
          title: "Permissions-Policy",
          detail: pp.length > 120 ? `${pp.slice(0, 117)}…` : pp,
        }
      : {
          level: "info",
          title: "Permissions-Policy missing",
          detail:
            "Powerful features such as camera and geolocation are not restricted.",
          fix: "Permissions-Policy: camera=(), microphone=(), geolocation=()",
        }
  )

  const coop = h.get("cross-origin-opener-policy")
  f.push(
    coop
      ? { level: "pass", title: "Cross-Origin-Opener-Policy", detail: coop }
      : {
          level: "info",
          title: "Cross-Origin-Opener-Policy missing",
          detail: "Other windows can keep a reference to this page.",
          fix: "Cross-Origin-Opener-Policy: same-origin",
        }
  )

  const acao = h.get("access-control-allow-origin")
  const acac = h.get("access-control-allow-credentials")
  if (acao?.trim() === "*") {
    f.push(
      acac?.trim().toLowerCase() === "true"
        ? {
            level: "fail",
            title: "CORS wildcard with credentials",
            detail:
              "Browsers reject this combination; it usually signals a misconfiguration.",
            fix: "Echo a vetted origin instead of *.",
          }
        : {
            level: "info",
            title: "CORS allows any origin",
            detail: "Fine for public APIs, risky for authenticated ones.",
          }
    )
  }

  for (const cookie of h.getAll("set-cookie")) {
    const { name, attrs } = parseCookie(cookie)
    const missing: string[] = []
    if (!attrs.has("secure")) missing.push("Secure")
    if (!attrs.has("httponly")) missing.push("HttpOnly")
    if (!attrs.has("samesite")) missing.push("SameSite")
    if (
      attrs.get("samesite")?.toLowerCase() === "none" &&
      !attrs.has("secure")
    ) {
      f.push({
        level: "fail",
        title: `Cookie ${name}: SameSite=None without Secure`,
        detail: "Browsers reject this cookie.",
      })
    }
    if (
      name.startsWith("__Host-") &&
      (attrs.has("domain") || attrs.get("path") !== "/" || !attrs.has("secure"))
    ) {
      f.push({
        level: "fail",
        title: `Cookie ${name}: invalid __Host- prefix`,
        detail: "__Host- cookies need Secure, Path=/, and no Domain.",
      })
    }
    f.push(
      missing.length
        ? {
            level: missing.includes("Secure") ? "warn" : "info",
            title: `Cookie ${name}`,
            detail: `Missing ${missing.join(", ")}.`,
            fix: `Set-Cookie: ${name}=…; Secure; HttpOnly; SameSite=Lax`,
          }
        : {
            level: "pass",
            title: `Cookie ${name}`,
            detail: "Secure, HttpOnly, SameSite.",
          }
    )
  }

  const server = h.get("server")
  if (server && /\d/.test(server)) {
    f.push({
      level: "warn",
      title: "Server version disclosed",
      detail: server,
      fix: "Hide version numbers in the Server header.",
    })
  }
  for (const leak of [
    "x-powered-by",
    "x-aspnet-version",
    "x-aspnetmvc-version",
  ]) {
    const v = h.get(leak)
    if (v)
      f.push({
        level: "warn",
        title: `${leak} disclosed`,
        detail: v,
        fix: `Remove the ${leak} header.`,
      })
  }
  const xss = h.get("x-xss-protection")
  if (xss && xss.trim() !== "0") {
    f.push({
      level: "info",
      title: "X-XSS-Protection is enabled",
      detail:
        "The legacy XSS auditor can introduce leaks; modern guidance is 0 or omit it.",
      fix: "X-XSS-Protection: 0",
    })
  }
  for (const dead of ["expect-ct", "public-key-pins"]) {
    if (h.get(dead))
      f.push({
        level: "info",
        title: `${dead} is deprecated`,
        detail: "Browsers ignore this header.",
        fix: `Remove ${dead}.`,
      })
  }

  const { score, grade } = gradeFindings(f)
  return {
    findings: f,
    score,
    grade,
    headerCount: h.headers.length,
    status: h.status,
  }
}
