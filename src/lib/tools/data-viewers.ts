export interface FlattenedTableData {
  columns: string[]
  rows: Array<Record<string, string>>
}

function flattenRecord(
  obj: unknown,
  prefix = "",
  target: Record<string, string> = {}
): Record<string, string> {
  if (obj === null || obj === undefined) {
    if (prefix) target[prefix] = "null"
    return target
  }
  if (typeof obj !== "object") {
    if (prefix) target[prefix] = String(obj)
    return target
  }
  if (Array.isArray(obj)) {
    target[prefix || "items"] = JSON.stringify(obj)
    return target
  }
  const entries = Object.entries(obj as Record<string, unknown>)
  if (entries.length === 0 && prefix) {
    target[prefix] = "{}"
    return target
  }
  for (const [k, v] of entries) {
    const nextKey = prefix ? `${prefix}.${k}` : k
    if (v !== null && typeof v === "object" && !Array.isArray(v)) {
      flattenRecord(v, nextKey, target)
    } else if (Array.isArray(v)) {
      target[nextKey] = JSON.stringify(v)
    } else {
      target[nextKey] = v === null ? "null" : String(v)
    }
  }
  return target
}

export function jsonToFlatTable(parsed: unknown): FlattenedTableData {
  const list = Array.isArray(parsed) ? parsed : [parsed]
  const rows = list.map((item) => {
    if (item !== null && typeof item === "object" && !Array.isArray(item)) {
      return flattenRecord(item)
    }
    return { value: String(item) }
  })

  const colSet = new Set<string>()
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      colSet.add(key)
    }
  }

  return {
    columns: Array.from(colSet),
    rows,
  }
}

export interface JsonSizeEntry {
  path: string
  type: string
  bytes: number
  percentage: number
}

export function exploreJsonSizes(parsed: unknown): {
  totalBytes: number
  entries: JsonSizeEntry[]
} {
  const serializedRoot = JSON.stringify(parsed)
  const totalBytes = new TextEncoder().encode(serializedRoot).length
  const entries: JsonSizeEntry[] = []

  const pushNode = (path: string, value: unknown) => {
    const b = new TextEncoder().encode(JSON.stringify(value)).length
    const type = Array.isArray(value)
      ? `array[${value.length}]`
      : value === null
        ? "null"
        : typeof value
    entries.push({
      path,
      type,
      bytes: b,
      percentage:
        totalBytes > 0 ? Number(((b / totalBytes) * 100).toFixed(1)) : 0,
    })
  }

  if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      pushNode(k, v)
      if (v !== null && typeof v === "object" && !Array.isArray(v)) {
        for (const [ck, cv] of Object.entries(v as Record<string, unknown>)) {
          pushNode(`${k}.${ck}`, cv)
        }
      }
    }
  } else if (Array.isArray(parsed)) {
    parsed.slice(0, 50).forEach((item, idx) => pushNode(`[${idx}]`, item))
  } else {
    pushNode("(root)", parsed)
  }

  entries.sort((a, b) => b.bytes - a.bytes)
  return { totalBytes, entries }
}

export interface JsonKeyAnalysis {
  totalKeys: number
  uniqueKeys: number
  maxDepth: number
  typeCounts: Record<string, number>
  keyFrequency: Array<{ key: string; count: number }>
}

export function analyzeJsonKeys(parsed: unknown): JsonKeyAnalysis {
  let totalKeys = 0
  let maxDepth = 0
  const freq = new Map<string, number>()
  const typeCounts: Record<string, number> = {
    object: 0,
    array: 0,
    string: 0,
    number: 0,
    boolean: 0,
    null: 0,
  }

  const walk = (node: unknown, depth: number) => {
    if (depth > maxDepth) maxDepth = depth
    if (node === null) {
      typeCounts.null++
      return
    }
    if (Array.isArray(node)) {
      typeCounts.array++
      for (const item of node) walk(item, depth + 1)
      return
    }
    if (typeof node === "object") {
      typeCounts.object++
      for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
        totalKeys++
        freq.set(k, (freq.get(k) ?? 0) + 1)
        walk(v, depth + 1)
      }
      return
    }
    const t = typeof node
    if (t in typeCounts) typeCounts[t]++
  }

  walk(parsed, 1)

  const keyFrequency = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([key, count]) => ({ key, count }))

  return {
    totalKeys,
    uniqueKeys: freq.size,
    maxDepth,
    typeCounts,
    keyFrequency,
  }
}

export interface DiffRow {
  type: "equal" | "added" | "removed"
  leftLine?: number
  rightLine?: number
  leftText: string
  rightText: string
}

export function computeLineDiff(
  leftInput: string,
  rightInput: string,
  opts: { ignoreWhitespace?: boolean; ignoreCase?: boolean } = {}
): { rows: DiffRow[]; added: number; removed: number; unchanged: number } {
  const leftLines = leftInput.split(/\r?\n/)
  const rightLines = rightInput.split(/\r?\n/)

  const norm = (s: string) => {
    let out = opts.ignoreWhitespace ? s.trim().replace(/\s+/g, " ") : s
    if (opts.ignoreCase) out = out.toLowerCase()
    return out
  }

  const m = leftLines.length
  const n = rightLines.length
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  )

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (norm(leftLines[i]) === norm(rightLines[j])) {
        dp[i][j] = 1 + dp[i + 1][j + 1]
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1])
      }
    }
  }

  const rows: DiffRow[] = []
  let i = 0
  let j = 0
  let added = 0
  let removed = 0
  let unchanged = 0

  while (i < m && j < n) {
    if (norm(leftLines[i]) === norm(rightLines[j])) {
      rows.push({
        type: "equal",
        leftLine: i + 1,
        rightLine: j + 1,
        leftText: leftLines[i],
        rightText: rightLines[j],
      })
      unchanged++
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({
        type: "removed",
        leftLine: i + 1,
        leftText: leftLines[i],
        rightText: "",
      })
      removed++
      i++
    } else {
      rows.push({
        type: "added",
        rightLine: j + 1,
        leftText: "",
        rightText: rightLines[j],
      })
      added++
      j++
    }
  }

  while (i < m) {
    rows.push({
      type: "removed",
      leftLine: i + 1,
      leftText: leftLines[i],
      rightText: "",
    })
    removed++
    i++
  }

  while (j < n) {
    rows.push({
      type: "added",
      rightLine: j + 1,
      leftText: "",
      rightText: rightLines[j],
    })
    added++
    j++
  }

  return { rows, added, removed, unchanged }
}
