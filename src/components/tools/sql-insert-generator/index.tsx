"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  generateSql,
  rowsFromCsv,
  rowsFromJson,
  sqlType,
  type SqlDialect,
} from "@/lib/tools/sql-generator"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import {
  CodeOutputCard,
  ErrorNote,
} from "@/components/tools/shared/tool-panels"

const SAMPLE_CSV = `id,email,Full Name,signup_date,plan,mrr,is_active
1,ana@example.com,Ana Souza,2026-01-04,pro,49.00,true
2,ravi@example.com,Ravi Patel,2026-02-11,free,0,true
3,lee@example.com,"O'Neil, Lee",2026-03-02T09:30:00Z,team,199.5,false`

const SAMPLE_JSON = `[
  { "sku": "A-100", "name": "Desk lamp", "price": 39.9, "stock": 120, "tags": ["home", "light"] },
  { "sku": "B-200", "name": "Notebook", "price": 4.5, "stock": 0, "tags": [] }
]`

const DIALECTS: Array<{ id: SqlDialect; label: string }> = [
  { id: "postgres", label: "PostgreSQL" },
  { id: "mysql", label: "MySQL" },
  { id: "sqlite", label: "SQLite" },
  { id: "sqlserver", label: "SQL Server" },
]

export function SqlInsertGenerator() {
  const [format, setFormat] = useState<"csv" | "json">("csv")
  const [input, setInput] = useState(SAMPLE_CSV)
  const [dialect, setDialect] = useState<SqlDialect>("postgres")
  const [table, setTable] = useState("customers")
  const [batchSize, setBatchSize] = useState(500)
  const [createTable, setCreateTable] = useState(true)
  const [ifNotExists, setIfNotExists] = useState(true)
  const [dropTable, setDropTable] = useState(false)
  const [snakeCase, setSnakeCase] = useState(true)
  const [primaryKey, setPrimaryKey] = useState<string>("id")

  const rows = useMemo(() => {
    if (!input.trim()) return { rows: [], error: "" }
    try {
      return {
        rows: format === "csv" ? rowsFromCsv(input) : rowsFromJson(input),
        error: "",
      }
    } catch (err) {
      return {
        rows: [],
        error: err instanceof Error ? err.message : "Could not parse input",
      }
    }
  }, [format, input])

  const result = useMemo(() => {
    if (!rows.rows.length) return null
    try {
      return generateSql(rows.rows, {
        dialect,
        table,
        batchSize,
        createTable,
        ifNotExists,
        dropTable,
        snakeCase,
        primaryKey: primaryKey === "none" ? null : primaryKey,
      })
    } catch {
      return null
    }
  }, [
    rows.rows,
    dialect,
    table,
    batchSize,
    createTable,
    ifNotExists,
    dropTable,
    snakeCase,
    primaryKey,
  ])

  const columns = result?.columns ?? []
  const pkOptions = columns.map((c) => c.source)
  const pkValue =
    primaryKey === "none" || pkOptions.includes(primaryKey)
      ? primaryKey
      : "none"

  const features = getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="CSV / JSON to SQL"
      description="Turn CSV or JSON into a CREATE TABLE with inferred column types and batched, safely escaped INSERT statements for PostgreSQL, MySQL, SQLite, or SQL Server"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Data</CardTitle>
                <Tabs
                  value={format}
                  onValueChange={(v) => {
                    const f = v as "csv" | "json"
                    setFormat(f)
                    setInput(f === "csv" ? SAMPLE_CSV : SAMPLE_JSON)
                    setTable(f === "csv" ? "customers" : "products")
                    setPrimaryKey(f === "csv" ? "id" : "sku")
                  }}
                >
                  <TabsList>
                    <TabsTrigger value="csv">CSV / TSV</TabsTrigger>
                    <TabsTrigger value="json">JSON</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label="Input data"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[200px] font-mono text-xs"
                spellCheck={false}
              />
              {rows.error && <ErrorNote>{rows.error}</ErrorNote>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="sql-dialect">Dialect</Label>
                  <Select
                    value={dialect}
                    onValueChange={(v) => setDialect(v as SqlDialect)}
                  >
                    <SelectTrigger id="sql-dialect">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {DIALECTS.map((d) => (
                        <SelectItem key={d.id} value={d.id}>
                          {d.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sql-table">Table</Label>
                  <Input
                    id="sql-table"
                    value={table}
                    onChange={(e) => setTable(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sql-batch">Rows per INSERT</Label>
                  <Input
                    id="sql-batch"
                    type="number"
                    min={1}
                    max={5000}
                    value={batchSize}
                    onChange={(e) =>
                      setBatchSize(Math.max(1, Number(e.target.value) || 1))
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sql-pk">Primary key</Label>
                  <Select value={pkValue} onValueChange={setPrimaryKey}>
                    <SelectTrigger id="sql-pk">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {pkOptions.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
                {(
                  [
                    ["sql-create", "CREATE TABLE", createTable, setCreateTable],
                    ["sql-ine", "IF NOT EXISTS", ifNotExists, setIfNotExists],
                    ["sql-drop", "DROP TABLE first", dropTable, setDropTable],
                    [
                      "sql-snake",
                      "snake_case columns",
                      snakeCase,
                      setSnakeCase,
                    ],
                  ] as const
                ).map(([id, label, value, set]) => (
                  <div key={id} className="flex items-center gap-2">
                    <Switch id={id} checked={value} onCheckedChange={set} />
                    <Label htmlFor={id}>{label}</Label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          <CodeOutputCard
            title={result ? `SQL · ${result.rowCount} rows` : "SQL"}
            code={result?.sql ?? ""}
            language="sql"
            filename={`${table || "data"}.sql`}
            mime="application/sql"
            minHeightClass="min-h-[420px]"
          />
        </div>

        {columns.length > 0 && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Inferred columns</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto pt-0">
              <table className="w-full text-sm">
                <thead className="text-muted-foreground text-left text-xs">
                  <tr className="border-b">
                    <th className="py-2 pr-4 font-normal">Source</th>
                    <th className="py-2 pr-4 font-normal">Column</th>
                    <th className="py-2 pr-4 font-normal">Type</th>
                    <th className="py-2 pr-4 font-normal">Nullable</th>
                    <th className="py-2 font-normal">Longest value</th>
                  </tr>
                </thead>
                <tbody>
                  {columns.map((c) => (
                    <tr key={c.source} className="border-b last:border-b-0">
                      <td className="py-1.5 pr-4">{c.source}</td>
                      <td className="py-1.5 pr-4 font-mono text-xs">
                        {c.name}
                      </td>
                      <td className="py-1.5 pr-4">
                        <Badge
                          variant="outline"
                          className="font-mono font-normal"
                        >
                          {sqlType(c, dialect)}
                        </Badge>
                      </td>
                      <td className="py-1.5 pr-4">
                        {c.nullable ? "yes" : "no"}
                      </td>
                      <td className="py-1.5 font-mono text-xs">
                        {c.maxLength}
                      </td>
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
