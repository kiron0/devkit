"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildMarkdownTable,
  parseDelimited,
  type ColumnAlign,
} from "@/lib/tools/calc-tools"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import {
  AlignLeft,
  ArrowLeftRight,
  Plus,
  RotateCcw,
  Trash2,
} from "@/components/icons"
import { CodeOutputCard } from "@/components/tools/shared/tool-panels"

const INITIAL: string[][] = [
  ["Tool", "Runs in", "Output", "Price"],
  ["JSON Formatter", "Browser", "JSON", "$0"],
  ["Sitemap Generator", "Browser", "XML", "$0"],
  ["Key Generator", "Web Crypto", "PEM, JWK", "$0"],
]

const ALIGN_CYCLE: ColumnAlign[] = ["none", "left", "center", "right"]
const ALIGN_LABEL: Record<ColumnAlign, string> = {
  none: "Default",
  left: "Left",
  center: "Center",
  right: "Right",
}

export function MarkdownTableGenerator() {
  const [rows, setRows] = useState<string[][]>(INITIAL)
  const [aligns, setAligns] = useState<ColumnAlign[]>([
    "left",
    "left",
    "center",
    "right",
  ])
  const [pretty, setPretty] = useState(true)
  const [paste, setPaste] = useState("")

  const cols = Math.max(1, ...rows.map((r) => r.length))
  const markdown = useMemo(
    () => buildMarkdownTable(rows, aligns, pretty),
    [rows, aligns, pretty]
  )

  const setCell = (r: number, c: number, value: string) =>
    setRows((rs) =>
      rs.map((row, ri) =>
        ri === r
          ? Array.from({ length: cols }, (_, ci) =>
              ci === c ? value : (row[ci] ?? "")
            )
          : row
      )
    )

  const addRow = () => setRows((rs) => [...rs, Array(cols).fill("")])
  const addCol = () => {
    setRows((rs) =>
      rs.map((r, i) => [...r, i === 0 ? `Column ${cols + 1}` : ""])
    )
    setAligns((a) => [...a, "none"])
  }
  const removeRow = (r: number) =>
    setRows((rs) => (rs.length > 1 ? rs.filter((_, i) => i !== r) : rs))
  const removeCol = (c: number) => {
    if (cols <= 1) return
    setRows((rs) => rs.map((r) => r.filter((_, i) => i !== c)))
    setAligns((a) => a.filter((_, i) => i !== c))
  }
  const transpose = () => {
    setRows((rs) =>
      Array.from({ length: cols }, (_, c) => rs.map((r) => r[c] ?? ""))
    )
    setAligns([])
  }
  const importPaste = () => {
    const parsed = parseDelimited(paste)
    if (parsed.length === 0) return
    setRows(parsed)
    setAligns([])
    setPaste("")
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Markdown Table Generator"
      description="Edit a grid or paste CSV, TSV, spreadsheet cells, or an existing Markdown table, set column alignment, and copy a padded GitHub-flavored Markdown table"
    >
      <div className="space-y-6">
        <ToolControls className="items-center">
          <Button variant="outline" onClick={addRow}>
            <Plus className="h-4 w-4" />
            Row
          </Button>
          <Button variant="outline" onClick={addCol}>
            <Plus className="h-4 w-4" />
            Column
          </Button>
          <Button variant="outline" onClick={transpose}>
            <ArrowLeftRight className="h-4 w-4" />
            Transpose
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setRows([
                ["Column 1", "Column 2"],
                ["", ""],
              ])
              setAligns([])
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
          <div className="ml-auto flex items-center gap-2">
            <Switch
              id="md-pretty"
              checked={pretty}
              onCheckedChange={setPretty}
            />
            <Label htmlFor="md-pretty">Pad columns</Label>
          </div>
        </ToolControls>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Table</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto pt-0">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  {Array.from({ length: cols }, (_, c) => {
                    const align = aligns[c] ?? "none"
                    return (
                      <th key={c} className="p-1 text-left font-normal">
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs"
                            onClick={() =>
                              setAligns((a) => {
                                const next = Array.from(
                                  { length: cols },
                                  (_, i) => a[i] ?? "none"
                                )
                                next[c] =
                                  ALIGN_CYCLE[
                                    (ALIGN_CYCLE.indexOf(align) + 1) %
                                      ALIGN_CYCLE.length
                                  ]
                                return next
                              })
                            }
                            aria-label={`Column ${c + 1} alignment: ${ALIGN_LABEL[align]}`}
                          >
                            <AlignLeft className="h-3.5 w-3.5" />
                            {ALIGN_LABEL[align]}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0"
                            onClick={() => removeCol(c)}
                            disabled={cols <= 1}
                            aria-label={`Remove column ${c + 1}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </th>
                    )
                  })}
                  <th className="w-9" />
                </tr>
              </thead>
              <tbody>
                {rows.map((row, r) => (
                  <tr key={r}>
                    {Array.from({ length: cols }, (_, c) => (
                      <td key={c} className="border p-0">
                        <input
                          aria-label={`Row ${r + 1}, column ${c + 1}`}
                          value={row[c] ?? ""}
                          onChange={(e) => setCell(r, c, e.target.value)}
                          className={`focus:bg-accent/50 w-full min-w-[120px] bg-transparent px-2 py-1.5 outline-none ${r === 0 ? "font-semibold" : ""}`}
                          style={{
                            textAlign:
                              (aligns[c] ?? "none") === "none"
                                ? "left"
                                : (aligns[c] as "left" | "center" | "right"),
                          }}
                        />
                      </td>
                    ))}
                    <td className="pl-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 w-7 p-0"
                        onClick={() => removeRow(r)}
                        disabled={rows.length <= 1}
                        aria-label={`Remove row ${r + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="text-muted-foreground mt-2 text-xs">
              The first row is the header.
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Import</CardTitle>
                <Button
                  size="sm"
                  onClick={importPaste}
                  disabled={!paste.trim()}
                >
                  Replace table
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Paste CSV, TSV, or Markdown"
                value={paste}
                onChange={(e) => setPaste(e.target.value)}
                placeholder={
                  "Paste CSV, TSV, cells copied from a spreadsheet, or a Markdown table\nname,role\nAna,maintainer"
                }
                className="min-h-[200px] font-mono text-sm"
                spellCheck={false}
              />
            </CardContent>
          </Card>
          <CodeOutputCard
            title="Markdown"
            code={markdown}
            language="markdown"
            filename="table.md"
            minHeightClass="min-h-[200px]"
          />
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
