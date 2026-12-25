export interface ParsedSemver {
  major: number
  minor: number
  patch: number
  prerelease: Array<string | number>
  build: string[]
  raw: string
  formatted: string
}

const SEMVER_RE =
  /^[vV=]?\s*(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/

export function parseSemver(input: string): ParsedSemver | null {
  const m = input.trim().match(SEMVER_RE)
  if (!m) return null
  const major = Number(m[1])
  const minor = Number(m[2])
  const patch = Number(m[3])
  const prerelease = m[4]
    ? m[4].split(".").map((id) => (/^\d+$/.test(id) ? Number(id) : id))
    : []
  const build = m[5] ? m[5].split(".") : []
  const formatted = `${major}.${minor}.${patch}${prerelease.length ? `-${prerelease.join(".")}` : ""}`
  return {
    major,
    minor,
    patch,
    prerelease,
    build,
    raw: input.trim(),
    formatted,
  }
}

export function compareSemver(aStr: string, bStr: string): number {
  const a = parseSemver(aStr)
  const b = parseSemver(bStr)
  if (!a || !b)
    throw new Error("Both versions must be valid SemVer 2.0.0 strings")

  if (a.major !== b.major) return a.major > b.major ? 1 : -1
  if (a.minor !== b.minor) return a.minor > b.minor ? 1 : -1
  if (a.patch !== b.patch) return a.patch > b.patch ? 1 : -1

  if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0
  if (a.prerelease.length === 0) return 1
  if (b.prerelease.length === 0) return -1

  const maxLen = Math.max(a.prerelease.length, b.prerelease.length)
  for (let i = 0; i < maxLen; i++) {
    const ai = a.prerelease[i]
    const bi = b.prerelease[i]
    if (ai === undefined) return -1
    if (bi === undefined) return 1
    if (ai === bi) continue
    const aNum = typeof ai === "number"
    const bNum = typeof bi === "number"
    if (aNum && bNum) return ai > bi ? 1 : -1
    if (aNum) return -1
    if (bNum) return 1
    return String(ai) > String(bi) ? 1 : -1
  }
  return 0
}

export type SemverBumpType =
  | "major"
  | "minor"
  | "patch"
  | "premajor"
  | "preminor"
  | "prepatch"
  | "prerelease"

export function bumpSemver(
  version: string,
  release: SemverBumpType,
  preid = "beta"
): string | null {
  const v = parseSemver(version)
  if (!v) return null
  const tag = preid.trim() || "beta"

  switch (release) {
    case "major":
      return `${v.prerelease.length && v.minor === 0 && v.patch === 0 ? v.major : v.major + 1}.0.0`
    case "minor":
      return `${v.major}.${v.prerelease.length && v.patch === 0 ? v.minor : v.minor + 1}.0`
    case "patch":
      return v.prerelease.length
        ? `${v.major}.${v.minor}.${v.patch}`
        : `${v.major}.${v.minor}.${v.patch + 1}`
    case "premajor":
      return `${v.major + 1}.0.0-${tag}.0`
    case "preminor":
      return `${v.major}.${v.minor + 1}.0-${tag}.0`
    case "prepatch":
      return `${v.major}.${v.minor}.${v.patch + 1}-${tag}.0`
    case "prerelease": {
      if (v.prerelease.length === 0) {
        return `${v.major}.${v.minor}.${v.patch + 1}-${tag}.0`
      }
      const next = v.prerelease.slice()
      const last = next[next.length - 1]
      if (typeof last === "number") {
        next[next.length - 1] = last + 1
      } else {
        next.push(0)
      }
      return `${v.major}.${v.minor}.${v.patch}-${next.join(".")}`
    }
  }
}
