export type CsvDelimiter = "," | ";" | "\t" | "|"

export interface CsvTable {
  delimiter: CsvDelimiter
  rows: string[][]
  lines: number[]
}

const DELIMITERS: CsvDelimiter[] = [",", ";", "\t", "|"]

function readRows(
  text: string,
  delimiter: string
): { rows: string[][]; lines: number[]; unclosedLine: number | null } {
  const rows: string[][] = []
  const lines: number[] = []
  let row: string[] = []
  let cell = ""
  let quoted = false
  let line = 1
  let rowLine = 1
  let quoteLine = 0

  const endRow = () => {
    row.push(cell)
    if (row.length > 1 || row[0] !== "") {
      rows.push(row)
      lines.push(rowLine)
    }
    row = []
    cell = ""
    rowLine = line
  }

  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === "\n") line++
    if (quoted) {
      if (ch !== '"') cell += ch
      else if (text[i + 1] === '"') {
        cell += '"'
        i++
      } else quoted = false
    } else if (ch === '"' && cell.trim() === "") {
      quoted = true
      quoteLine = line
      cell = ""
    } else if (ch === delimiter) {
      row.push(cell)
      cell = ""
    } else if (ch === "\n") {
      endRow()
    } else if (ch !== "\r") {
      cell += ch
    }
  }
  if (cell !== "" || row.length > 0) endRow()
  return { rows, lines, unclosedLine: quoted ? quoteLine : null }
}

function detectDelimiter(text: string): CsvDelimiter {
  const sample = text.split(/\r?\n/).slice(0, 20).join("\n")
  let best: CsvDelimiter = ","
  let bestScore = 0
  for (const delimiter of DELIMITERS) {
    const widths = readRows(sample, delimiter).rows.map((row) => row.length)
    if (!widths.length || widths[0] < 2) continue
    const consistent = widths.filter((width) => width === widths[0]).length
    const score = (consistent / widths.length) * 100 + widths[0]
    if (score > bestScore) {
      best = delimiter
      bestScore = score
    }
  }
  return best
}

export function parseCsv(input: string, delimiter?: CsvDelimiter): CsvTable {
  const text = input.replace(/^\uFEFF/, "")
  const chosen = delimiter ?? detectDelimiter(text)
  const { rows, lines, unclosedLine } = readRows(text, chosen)
  if (unclosedLine !== null) {
    throw new Error(
      `Quoted value that starts on line ${unclosedLine} never ends`
    )
  }
  return { delimiter: chosen, rows, lines }
}

export function csvCell(value: unknown, delimiter: CsvDelimiter = ","): string {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? JSON.stringify(value)
        : String(value)
  return text.includes(delimiter) || /["\r\n]|^\s|\s$/.test(text)
    ? `"${text.replace(/"/g, '""')}"`
    : text
}

export function toCsv(
  rows: unknown[][],
  delimiter: CsvDelimiter = ","
): string {
  return rows
    .map((row) => row.map((cell) => csvCell(cell, delimiter)).join(delimiter))
    .join("\n")
}

function coerceCell(cell: string): unknown {
  const text = cell.trim()
  if (text === "") return null
  if (text === "true" || text === "false") return text === "true"
  if (text === "null") return null
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(text)) {
    const value = Number(text)
    if (
      Number.isSafeInteger(value) ||
      (text.includes(".") && text.length < 16)
    ) {
      return value
    }
  }
  return cell
}

export function csvToRecords(
  input: string,
  options: { delimiter?: CsvDelimiter; coerceTypes?: boolean } = {}
): Record<string, unknown>[] {
  const { rows, lines } = parseCsv(input, options.delimiter)
  if (rows.length === 0) throw new Error("CSV is empty")
  const seen = new Map<string, number>()
  const headers = rows[0].map((raw, i) => {
    const name = raw.trim() || `column_${i + 1}`
    const count = seen.get(name) ?? 0
    seen.set(name, count + 1)
    return count ? `${name}_${count + 1}` : name
  })
  return rows.slice(1).map((row, i) => {
    if (row.length !== headers.length) {
      throw new Error(
        `Row ${lines[i + 1]} has ${row.length} columns, expected ${headers.length}`
      )
    }
    return Object.fromEntries(
      headers.map((header, k) => [
        header,
        options.coerceTypes ? coerceCell(row[k]) : row[k],
      ])
    )
  })
}

export function recordsToCsv(
  records: Record<string, unknown>[],
  delimiter: CsvDelimiter = ","
): string {
  const headers = [...new Set(records.flatMap((record) => Object.keys(record)))]
  return toCsv(
    [headers, ...records.map((record) => headers.map((key) => record[key]))],
    delimiter
  )
}
