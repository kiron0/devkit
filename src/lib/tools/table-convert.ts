import { csvToRecords, parseCsv, toCsv } from "@/lib/tools/csv"
import { escapeXml } from "@/lib/tools/web-generators"

export type TableFormat = "csv" | "tsv" | "markdown" | "html" | "json" | "latex"

export interface ParsedTable {
  format: Exclude<TableFormat, "latex">
  rows: string[][]
}

export const TABLE_FORMATS: Array<{
  id: TableFormat
  label: string
  language: string
  extension: string
}> = [
  { id: "csv", label: "CSV", language: "text", extension: "csv" },
  {
    id: "tsv",
    label: "TSV (Excel, Sheets)",
    language: "text",
    extension: "tsv",
  },
  { id: "markdown", label: "Markdown", language: "markdown", extension: "md" },
  { id: "html", label: "HTML", language: "html", extension: "html" },
  { id: "json", label: "JSON", language: "json", extension: "json" },
  { id: "latex", label: "LaTeX", language: "latex", extension: "tex" },
]

function cellText(value: unknown): string {
  if (value === null || value === undefined) return ""
  return typeof value === "object" ? JSON.stringify(value) : String(value)
}

function parseHtmlTables(html: string): string[][][] {
  const doc = new DOMParser().parseFromString(html, "text/html")
  return Array.from(doc.querySelectorAll("table")).map((table) => {
    const grid: string[][] = []
    Array.from(table.rows).forEach((row, r) => {
      const target = (grid[r] ??= [])
      let column = 0
      for (const cell of Array.from(row.cells)) {
        while (target[column] !== undefined) column++
        for (const br of Array.from(cell.querySelectorAll("br"))) {
          br.replaceWith("\n")
        }
        const text = (cell.textContent ?? "")
          .replace(/[ \t\u00a0]+/g, " ")
          .replace(/ ?\n\s*/g, "\n")
          .trim()
        const height = Math.min(cell.rowSpan || 1, table.rows.length - r)
        for (let y = 0; y < height; y++) {
          for (let x = 0; x < (cell.colSpan || 1); x++) {
            ;(grid[r + y] ??= [])[column + x] = x === 0 && y === 0 ? text : ""
          }
        }
        column += cell.colSpan || 1
      }
    })
    return grid.map((row) => Array.from(row, (cell) => cell ?? ""))
  })
}

function parseMarkdownTable(text: string): string[][] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.includes("|"))
    .filter((line) => !/^\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?$/.test(line))
    .map((line) =>
      line
        .replace(/^\|/, "")
        .replace(/(^|[^\\])\|$/, "$1")
        .split(/(?<!\\)\|/)
        .map((cell) =>
          cell
            .trim()
            .replace(/\\\|/g, "|")
            .replace(/<br\s*\/?>/gi, "\n")
        )
    )
}

function parseJsonTable(text: string): string[][] {
  const parsed: unknown = JSON.parse(text)
  const list = Array.isArray(parsed)
    ? parsed
    : (Object.values(parsed as object).find(Array.isArray) ?? [parsed])
  if (list.every((row) => Array.isArray(row))) {
    return (list as unknown[][]).map((row) => row.map(cellText))
  }
  const headers = [
    ...new Set(
      list.flatMap((row) =>
        row !== null && typeof row === "object" ? Object.keys(row) : ["value"]
      )
    ),
  ]
  return [
    headers,
    ...list.map((row) =>
      headers.map((key) =>
        cellText(
          row !== null && typeof row === "object"
            ? (row as Record<string, unknown>)[key]
            : row
        )
      )
    ),
  ]
}

export function parseTable(
  input: string,
  tableIndex = 0
): ParsedTable & {
  tableCount: number
} {
  const text = input.trim()
  if (!text) throw new Error("Paste a table to convert")
  let format: ParsedTable["format"]
  let rows: string[][]
  let tableCount = 1

  if (/<t(?:able|r|d|h)\b/i.test(text)) {
    format = "html"
    const tables = parseHtmlTables(
      /<table\b/i.test(text) ? text : `<table>${text}</table>`
    ).filter((table) => table.length > 0)
    tableCount = tables.length
    rows = tables[tableIndex] ?? tables[0] ?? []
  } else if (/^[[{]/.test(text)) {
    format = "json"
    try {
      rows = parseJsonTable(text)
    } catch (err) {
      throw new Error(
        `This looks like JSON but does not parse: ${err instanceof Error ? err.message : ""}`
      )
    }
  } else if (/^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/m.test(text)) {
    format = "markdown"
    rows = parseMarkdownTable(text)
  } else {
    const table = parseCsv(text)
    format = table.delimiter === "\t" ? "tsv" : "csv"
    rows = table.rows.map((row) => row.map((cell) => cell.trim()))
  }

  if (rows.length === 0) throw new Error("No table rows were found")
  const width = Math.max(...rows.map((row) => row.length))
  return {
    format,
    tableCount,
    rows: rows.map((row) =>
      Array.from({ length: width }, (_, i) => row[i] ?? "")
    ),
  }
}

export function transposeRows(rows: string[][]): string[][] {
  return (rows[0] ?? []).map((_, column) => rows.map((row) => row[column]))
}

const LATEX_ESCAPES: Record<string, string> = {
  "\\": "\\textbackslash{}",
  "~": "\\textasciitilde{}",
  "^": "\\textasciicircum{}",
}

function escapeLatex(text: string): string {
  return text
    .replace(/[\\~^&%$#_{}]/g, (ch) => LATEX_ESCAPES[ch] ?? `\\${ch}`)
    .replace(/\n/g, " ")
}

export function renderTable(
  rows: string[][],
  format: TableFormat,
  options: { header?: boolean; coerceTypes?: boolean } = {}
): string {
  const hasHeader = options.header ?? true
  const [first = [], ...others] = rows
  const header = hasHeader ? first : first.map((_, i) => `Column ${i + 1}`)
  const body = hasHeader ? others : rows

  switch (format) {
    case "csv":
      return toCsv(rows)
    case "tsv":
      return toCsv(rows, "\t")
    case "json":
      return JSON.stringify(
        csvToRecords(toCsv([header, ...body]), {
          delimiter: ",",
          coerceTypes: options.coerceTypes,
        }),
        null,
        2
      )
    case "markdown": {
      const clean = [header, ...body].map((row) =>
        row.map((cell) => cell.replace(/\|/g, "\\|").replace(/\n/g, "<br>"))
      )
      const widths = header.map((_, i) =>
        Math.max(3, ...clean.map((row) => Array.from(row[i]).length))
      )
      const line = (cells: string[]) =>
        `| ${cells.map((cell, i) => cell + " ".repeat(widths[i] - Array.from(cell).length)).join(" | ")} |`
      return [
        line(clean[0]),
        `| ${widths.map((width) => "-".repeat(width)).join(" | ")} |`,
        ...clean.slice(1).map(line),
      ].join("\n")
    }
    case "html": {
      const row = (cells: string[], tag: string, pad: string) =>
        [
          `${pad}<tr>`,
          ...cells.map(
            (cell) =>
              `${pad}  <${tag}>${escapeXml(cell).replace(/\n/g, "<br>")}</${tag}>`
          ),
          `${pad}</tr>`,
        ].join("\n")
      return [
        "<table>",
        ...(hasHeader
          ? ["  <thead>", row(header, "th", "    "), "  </thead>"]
          : []),
        "  <tbody>",
        ...body.map((cells) => row(cells, "td", "    ")),
        "  </tbody>",
        "</table>",
      ].join("\n")
    }
    case "latex": {
      const line = (cells: string[]) =>
        `  ${cells.map(escapeLatex).join(" & ")} \\\\`
      return [
        `\\begin{tabular}{${"l".repeat(header.length)}}`,
        "  \\hline",
        ...(hasHeader ? [line(header), "  \\hline"] : []),
        ...body.map(line),
        "  \\hline",
        "\\end{tabular}",
      ].join("\n")
    }
  }
}
