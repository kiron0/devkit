"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { jsonToFlatTable } from "@/lib/tools/data-viewers"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Download,
  RotateCcw,
} from "@/components/icons"

const SAMPLE_ARRAY = `[
  { "id": 1, "name": "Alice", "meta": { "role": "Engineer" }, "active": true },
  { "id": 2, "name": "Bob", "meta": { "role": "Designer" }, "active": false },
  { "id": 3, "name": "Charlie", "meta": { "role": "PM" }, "active": true }
]`

export function JsonToTableViewer() {
  const [input, setInput] = useState(SAMPLE_ARRAY)
  const [search, setSearch] = useState("")
  const [sortCol, setSortCol] = useState<string | null>(null)
  const [sortAsc, setSortAsc] = useState(true)

  const { data, error } = useMemo(() => {
    if (!input.trim()) return { data: { columns: [], rows: [] }, error: "" }
    try {
      const parsed = JSON.parse(input) as unknown
      return { data: jsonToFlatTable(parsed), error: "" }
    } catch (err) {
      return {
        data: { columns: [], rows: [] },
        error: err instanceof Error ? err.message : "Invalid JSON",
      }
    }
  }, [input])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const base = q
      ? data.rows.filter((row) =>
          Object.values(row).some((v) => v.toLowerCase().includes(q))
        )
      : data.rows
    if (!sortCol) return base
    return [...base].sort((a, b) => {
      const av = a[sortCol] ?? ""
      const bv = b[sortCol] ?? ""
      const cmp = av.localeCompare(bv, undefined, { numeric: true })
      return sortAsc ? cmp : -cmp
    })
  }, [data.rows, search, sortCol, sortAsc])

  const toggleSort = (col: string) => {
    if (sortCol === col) setSortAsc((prev) => !prev)
    else {
      setSortCol(col)
      setSortAsc(true)
    }
  }

  const exportCsv = () => {
    if (data.columns.length === 0) return
    const esc = (s: string) =>
      /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    const csv = [
      data.columns.map(esc).join(","),
      ...filteredRows.map((row) =>
        data.columns.map((c) => esc(row[c] ?? "")).join(",")
      ),
    ].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "table.csv"
    a.click()
    URL.revokeObjectURL(url)
  }

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="JSON to Table Viewer"
      description="Flatten nested JSON arrays or objects into an interactive searchable, sortable table with instant CSV export"
    >
      <div className="space-y-6">
        <ToolControls>
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter rows..."
            className="w-56"
          />
          <Button
            variant="outline"
            onClick={exportCsv}
            disabled={data.columns.length === 0}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={() => setInput(SAMPLE_ARRAY)}>
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">JSON Input</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Paste JSON array or object..."
              className="min-h-[150px] font-mono text-sm"
            />
            {error && (
              <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </CardContent>
        </Card>

        {!error && data.columns.length > 0 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Table ({filteredRows.length} row
                {filteredRows.length === 1 ? "" : "s"})
              </CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto pt-0">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-border border-b">
                    {data.columns.map((col) => (
                      <th key={col} className="px-3 py-2 font-medium">
                        <Button
                          variant="bare"
                          size="bare"
                          type="button"
                          onClick={() => toggleSort(col)}
                          className="inline-flex items-center gap-1 font-mono text-xs"
                        >
                          {col}
                          {sortCol === col ? (
                            sortAsc ? (
                              <ArrowUp className="h-3 w-3" />
                            ) : (
                              <ArrowDown className="h-3 w-3" />
                            )
                          ) : (
                            <ArrowDown className="text-muted-foreground/50 h-3 w-3" />
                          )}
                        </Button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-border border-b last:border-0"
                    >
                      {data.columns.map((col) => (
                        <td key={col} className="px-3 py-2 font-mono text-xs">
                          {row[col] ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
