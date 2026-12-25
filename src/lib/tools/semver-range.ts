import {
  compareSemver,
  parseSemver,
  type ParsedSemver,
} from "@/lib/tools/semver"

type Operator = ">" | ">=" | "<" | "<=" | "="

interface Comparator {
  operator: Operator
  version: string
}

interface PartialVersion {
  major?: number
  minor?: number
  patch?: number
  prerelease: string
}

const PARTIAL_RE =
  /^[vV=]?\s*(\d+|[xX*])(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/

const NOTHING: Comparator[] = [{ operator: "<", version: "0.0.0-0" }]

function toNumber(part: string | undefined): number | undefined {
  return part === undefined || /^[xX*]$/.test(part) ? undefined : Number(part)
}

function parsePartial(input: string): PartialVersion | null {
  if (!input) return { prerelease: "" }
  const m = input.match(PARTIAL_RE)
  if (!m) return null
  const major = toNumber(m[1])
  const minor = major === undefined ? undefined : toNumber(m[2])
  const patch = minor === undefined ? undefined : toNumber(m[3])
  return { major, minor, patch, prerelease: m[4] ?? "" }
}

function floorOf(p: PartialVersion): string {
  const pre = p.prerelease && p.patch !== undefined ? `-${p.prerelease}` : ""
  return `${p.major ?? 0}.${p.minor ?? 0}.${p.patch ?? 0}${pre}`
}

function ceilingOf(p: PartialVersion): string {
  return p.minor === undefined
    ? `${(p.major ?? 0) + 1}.0.0-0`
    : `${p.major}.${p.minor + 1}.0-0`
}

function between(low: string, high: string): Comparator[] {
  return [
    { operator: ">=", version: low },
    { operator: "<", version: high },
  ]
}

function expandCaret(p: PartialVersion): Comparator[] {
  if (p.major === undefined) return []
  const low = floorOf(p)
  if (p.major > 0 || p.minor === undefined) {
    return between(low, `${p.major + 1}.0.0-0`)
  }
  if (p.minor > 0 || p.patch === undefined) {
    return between(low, `0.${p.minor + 1}.0-0`)
  }
  return between(low, `0.0.${p.patch + 1}-0`)
}

function expandToken(token: string): Comparator[] | null {
  const m = token.match(/^(\^|~>?|>=|<=|>|<|=)?(.*)$/)
  if (!m) return null
  const operator = m[1] ?? ""
  const p = parsePartial(m[2])
  if (!p) return null
  const exact = p.patch !== undefined

  if (operator === "^") return expandCaret(p)
  if (operator.startsWith("~")) {
    return p.major === undefined ? [] : between(floorOf(p), ceilingOf(p))
  }
  if (operator === "" || operator === "=") {
    if (p.major === undefined) return []
    return exact
      ? [{ operator: "=", version: floorOf(p) }]
      : between(floorOf(p), ceilingOf(p))
  }
  if (p.major === undefined) {
    return operator === ">" || operator === "<" ? NOTHING : []
  }
  if (exact) return [{ operator: operator as Operator, version: floorOf(p) }]
  if (operator === ">") {
    return [{ operator: ">=", version: ceilingOf(p).replace(/-0$/, "") }]
  }
  if (operator === "<=") return [{ operator: "<", version: ceilingOf(p) }]
  if (operator === "<") return [{ operator: "<", version: `${floorOf(p)}-0` }]
  return [{ operator: ">=", version: floorOf(p) }]
}

function expandClause(clause: string): Comparator[] | null {
  const hyphen = clause.match(/^(\S+)\s+-\s+(\S+)$/)
  if (hyphen) {
    const low = parsePartial(hyphen[1])
    const high = parsePartial(hyphen[2])
    if (!low || !high) return null
    const comparators: Comparator[] =
      low.major === undefined ? [] : [{ operator: ">=", version: floorOf(low) }]
    if (high.major !== undefined) {
      comparators.push(
        high.patch === undefined
          ? { operator: "<", version: ceilingOf(high) }
          : { operator: "<=", version: floorOf(high) }
      )
    }
    return comparators
  }
  const tokens = clause
    .replace(/(\^|~>?|>=|<=|>|<|=)\s+/g, "$1")
    .split(/\s+/)
    .filter(Boolean)
  const comparators: Comparator[] = []
  for (const token of tokens) {
    const expanded = expandToken(token)
    if (!expanded) return null
    comparators.push(...expanded)
  }
  return comparators
}

function passes(version: ParsedSemver, comparator: Comparator): boolean {
  const cmp = compareSemver(version.formatted, comparator.version)
  switch (comparator.operator) {
    case ">":
      return cmp > 0
    case ">=":
      return cmp >= 0
    case "<":
      return cmp < 0
    case "<=":
      return cmp <= 0
    case "=":
      return cmp === 0
  }
}

function allowsPrerelease(
  version: ParsedSemver,
  comparators: Comparator[]
): boolean {
  if (version.prerelease.length === 0) return true
  return comparators.some((comparator) => {
    const bound = parseSemver(comparator.version)
    return (
      bound !== null &&
      bound.prerelease.length > 0 &&
      !(comparator.operator === "<" && bound.formatted.endsWith("-0")) &&
      bound.major === version.major &&
      bound.minor === version.minor &&
      bound.patch === version.patch
    )
  })
}

export function isValidSemverRange(range: string): boolean {
  return range.split("||").every((clause) => expandClause(clause.trim()))
}

export function satisfiesSemverRange(
  version: string,
  range: string,
  options: { includePrerelease?: boolean } = {}
): boolean {
  const parsed = parseSemver(version)
  if (!parsed) return false
  return range.split("||").some((raw) => {
    const comparators = expandClause(raw.trim())
    return (
      comparators !== null &&
      comparators.every((comparator) => passes(parsed, comparator)) &&
      (options.includePrerelease || allowsPrerelease(parsed, comparators))
    )
  })
}
