"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  parseTable,
  renderTable,
  TABLE_FORMATS,
  transposeRows,
  type TableFormat,
} from "@/lib/tools/table-convert"
import { useClientValue } from "@/hooks/use-client-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import {
  CodeOutputCard,
  errorMessage,
  ErrorNote,
  SelectField,
} from "@/components/tools/shared/tool-panels"

const SAMPLES = [
  {
    label: "Markdown",
    text: "| Plan | Price | Seats |\n| --- | ---: | --- |\n| Free | 0 | 1 |\n| Team | 12.5 | 10 |\n| Business | 49 | Unlimited |",
  },
  {
    label: "HTML",
    text: '<table>\n  <tr><th>City</th><th>Country</th></tr>\n  <tr><td>Dhaka</td><td rowspan="2">Bangladesh</td></tr>\n  <tr><td>Sylhet</td></tr>\n</table>',
  },
  {
    label: "JSON",
    text: '[\n  { "id": 1, "name": "Ana", "tags": ["a", "b"] },\n  { "id": 2, "name": "Lee, Kim" }\n]',
  },
]

const PREVIEW_ROWS = 50
const isBrowser = () => true

export function TableConverter() {
  const [input, setInput] = useState(SAMPLES[0].text)
  const [target, setTarget] = useState<TableFormat>("csv")
  const [tableIndex, setTableIndex] = useState("0")
  const [header, setHeader] = useState(true)
  const [transpose, setTranspose] = useState(false)
  const [coerceTypes, setCoerceTypes] = useState(true)
  const ready = useClientValue(isBrowser, false)

  const { table, error } = useMemo(() => {
    if (!input.trim() || !ready) return { table: null, error: "" }
    try {
      const parsed = parseTable(input, Number(tableIndex))
      return {
        table: transpose
          ? { ...parsed, rows: transposeRows(parsed.rows) }
          : parsed,
        error: "",
      }
    } catch (err) {
      return { table: null, error: errorMessage(err, "No table was found") }
    }
  }, [input, ready, tableIndex, transpose])

  const { output, outputError } = useMemo(() => {
    if (!table) return { output: "", outputError: "" }
    try {
      return {
        output: renderTable(table.rows, target, { header, coerceTypes }),
        outputError: "",
      }
    } catch (err) {
      return { output: "", outputError: errorMessage(err, "Conversion failed") }
    }
  }, [table, target, header, coerceTypes])

  const active = TABLE_FORMATS.find(({ id }) => id === target)!
  const [head = [], ...rest] = table?.rows ?? []
  const body = header ? rest : (table?.rows ?? [])
  const detected = TABLE_FORMATS.find(({ id }) => id === table?.format)

  const changeInput = (text: string) => {
    setInput(text)
    setTableIndex("0")
  }

  return (
    <ToolLayout
      title="Table Converter"
      description="Convert a table between CSV, TSV, Markdown, HTML, JSON and LaTeX. Paste straight from Excel, Google Sheets or a web page's source"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-lg">
                  Table
                  {detected && (
                    <Badge variant="outline">Read as {detected.label}</Badge>
                  )}
                </CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLES.map((sample) => (
                    <Button
                      key={sample.label}
                      size="sm"
                      variant="outline"
                      onClick={() => changeInput(sample.text)}
                    >
                      {sample.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="Table to convert"
                value={input}
                onChange={(e) => changeInput(e.target.value)}
                placeholder="Paste cells from a spreadsheet, or a CSV, Markdown, HTML or JSON table"
                className="min-h-[220px] font-mono text-xs"
                spellCheck={false}
              />
              <div className="flex flex-wrap items-end gap-3">
                <SelectField
                  id="table-target"
                  label="Convert to"
                  value={target}
                  options={TABLE_FORMATS}
                  onChange={setTarget}
                  className="w-48"
                />
                {table && table.tableCount > 1 && (
                  <SelectField
                    id="table-index"
                    label="Table on the page"
                    value={tableIndex}
                    options={Array.from(
                      { length: table.tableCount },
                      (_, i) => ({ id: String(i), label: `Table ${i + 1}` })
                    )}
                    onChange={setTableIndex}
                    className="w-40"
                  />
                )}
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <div className="flex items-center gap-2">
                  <Switch
                    id="table-header"
                    checked={header}
                    onCheckedChange={setHeader}
                  />
                  <Label htmlFor="table-header">First row is a header</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="table-transpose"
                    checked={transpose}
                    onCheckedChange={setTranspose}
                  />
                  <Label htmlFor="table-transpose">Swap rows and columns</Label>
                </div>
                {target === "json" && (
                  <div className="flex items-center gap-2">
                    <Switch
                      id="table-types"
                      checked={coerceTypes}
                      onCheckedChange={setCoerceTypes}
                    />
                    <Label htmlFor="table-types">
                      Convert numbers and booleans
                    </Label>
                  </div>
                )}
              </div>
              {(error || outputError) && (
                <ErrorNote>{error || outputError}</ErrorNote>
              )}
            </CardContent>
          </Card>

          <CodeOutputCard
            title={active.label}
            code={output}
            language={active.language}
            filename={`table.${active.extension}`}
            empty="The converted table appears here"
            minHeightClass="min-h-[320px]"
          />
        </div>

        {table && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Preview · {body.length} {body.length === 1 ? "row" : "rows"},{" "}
                {head.length} {head.length === 1 ? "column" : "columns"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="max-h-[420px] overflow-auto rounded-md border">
                <table className="w-full text-sm">
                  {header && (
                    <thead className="bg-card sticky top-0 text-left">
                      <tr className="border-b">
                        {head.map((cell, i) => (
                          <th key={i} className="px-3 py-2 font-medium">
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {body.slice(0, PREVIEW_ROWS).map((row, r) => (
                      <tr key={r} className="border-b last:border-b-0">
                        {row.map((cell, i) => (
                          <td
                            key={i}
                            className="px-3 py-1.5 whitespace-pre-wrap"
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {body.length > PREVIEW_ROWS && (
                <p className="text-muted-foreground mt-2 text-xs">
                  Showing the first {PREVIEW_ROWS} rows. The output has all of
                  them.
                </p>
              )}
            </CardContent>
          </Card>
        )}

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
