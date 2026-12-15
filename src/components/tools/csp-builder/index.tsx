"use client"

import { useMemo, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  CSP_DIRECTIVES,
  evaluateCsp,
  gradeFindings,
  parseCsp,
  serializeCsp,
} from "@/lib/tools/web-security"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Plus, Trash2 } from "@/components/icons"
import { FindingList } from "@/components/tools/shared/tool-panels"

interface Row {
  id: number
  name: string
  value: string
}

const PRESETS: Record<string, Array<[string, string]>> = {
  "Strict (nonce)": [
    ["script-src", "'nonce-{RANDOM}' 'strict-dynamic' https: 'unsafe-inline'"],
    ["object-src", "'none'"],
    ["base-uri", "'none'"],
    ["frame-ancestors", "'self'"],
    ["form-action", "'self'"],
  ],
  "Same-origin app": [
    ["default-src", "'self'"],
    ["img-src", "'self' data: https:"],
    ["style-src", "'self' 'unsafe-inline'"],
    ["object-src", "'none'"],
    ["base-uri", "'self'"],
    ["frame-ancestors", "'none'"],
    ["form-action", "'self'"],
    ["upgrade-insecure-requests", ""],
  ],
  "Lock down": [
    ["default-src", "'none'"],
    ["frame-ancestors", "'none'"],
    ["base-uri", "'none'"],
    ["form-action", "'none'"],
  ],
}

const SOURCE_HINTS = [
  "'self'",
  "'none'",
  "'unsafe-inline'",
  "'strict-dynamic'",
  "'nonce-…'",
  "'sha256-…'",
  "https:",
  "data:",
  "blob:",
  "*.example.com",
]

export function CspBuilder() {
  const idRef = useRef(100)
  const nextId = () => idRef.current++
  const [rows, setRows] = useState<Row[]>(() =>
    PRESETS["Same-origin app"].map(([name, value], i) => ({
      id: i,
      name,
      value,
    }))
  )
  const [pasted, setPasted] = useState(
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https:; img-src *"
  )
  const [header, setHeader] = useState<"enforce" | "report">("enforce")

  const built = useMemo(
    () =>
      serializeCsp(
        rows.map((r) => [r.name.trim(), r.value.trim().split(/\s+/)])
      ),
    [rows]
  )
  const builtFindings = useMemo(() => evaluateCsp(built), [built])
  const pastedPolicy = pasted.replace(
    /^content-security-policy(-report-only)?\s*:\s*/i,
    ""
  )
  const pastedFindings = useMemo(
    () => evaluateCsp(pastedPolicy),
    [pastedPolicy]
  )
  const pastedParsed = useMemo(() => parseCsp(pastedPolicy), [pastedPolicy])

  const headerName =
    header === "enforce"
      ? "Content-Security-Policy"
      : "Content-Security-Policy-Report-Only"
  const snippets = [
    { label: "HTTP header", value: `${headerName}: ${built}` },
    {
      label: "Meta tag",
      value: `<meta http-equiv="Content-Security-Policy" content="${built.replace(/"/g, "&quot;")}">`,
    },
    { label: "nginx", value: `add_header ${headerName} "${built}" always;` },
    { label: "Apache", value: `Header always set ${headerName} "${built}"` },
  ]

  const order = (items: ReturnType<typeof evaluateCsp>) =>
    [...items].sort(
      (a, b) =>
        ["fail", "warn", "info", "pass"].indexOf(a.level) -
        ["fail", "warn", "info", "pass"].indexOf(b.level)
    )

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "COPY_READY"])

  return (
    <ToolLayout
      title="CSP Builder & Evaluator"
      description="Build a Content-Security-Policy directive by directive from tested presets, or paste an existing policy to find unsafe-inline, wildcards, missing object-src and base-uri, and deprecated directives"
    >
      <div className="space-y-6">
        <Tabs defaultValue="build">
          <TabsList>
            <TabsTrigger value="build">Build</TabsTrigger>
            <TabsTrigger value="evaluate">Evaluate</TabsTrigger>
          </TabsList>

          <TabsContent value="build" className="mt-4 space-y-6">
            <div className="flex flex-wrap gap-2">
              {Object.keys(PRESETS).map((p) => (
                <Button
                  key={p}
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setRows(
                      PRESETS[p].map(([name, value]) => ({
                        id: nextId(),
                        name,
                        value,
                      }))
                    )
                  }
                >
                  {p}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="min-w-0">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Directives</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 pt-0">
                  {rows.map((r) => (
                    <div
                      key={r.id}
                      className="grid grid-cols-[minmax(0,180px)_minmax(0,1fr)_auto] gap-2"
                    >
                      <Select
                        value={r.name}
                        onValueChange={(v) =>
                          setRows((rs) =>
                            rs.map((x) =>
                              x.id === r.id ? { ...x, name: v } : x
                            )
                          )
                        }
                      >
                        <SelectTrigger
                          aria-label="Directive"
                          className="font-mono text-xs"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CSP_DIRECTIVES.map((d) => (
                            <SelectItem
                              key={d}
                              value={d}
                              className="font-mono text-xs"
                            >
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Input
                        aria-label={`${r.name} sources`}
                        value={r.value}
                        onChange={(e) =>
                          setRows((rs) =>
                            rs.map((x) =>
                              x.id === r.id
                                ? { ...x, value: e.target.value }
                                : x
                            )
                          )
                        }
                        className="font-mono text-xs"
                        placeholder="'self' https://cdn.example.com"
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          setRows((rs) => rs.filter((x) => x.id !== r.id))
                        }
                        aria-label={`Remove ${r.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setRows((rs) => [
                        ...rs,
                        {
                          id: nextId(),
                          name:
                            CSP_DIRECTIVES.find(
                              (d) => !rs.some((r) => r.name === d)
                            ) ?? "img-src",
                          value: "'self'",
                        },
                      ])
                    }
                  >
                    <Plus className="h-4 w-4" />
                    Directive
                  </Button>
                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {SOURCE_HINTS.map((s) => (
                      <code
                        key={s}
                        className="bg-muted rounded px-1.5 py-0.5 font-mono text-xs"
                      >
                        {s}
                      </code>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <div className="min-w-0 space-y-6">
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle className="text-lg">Policy</CardTitle>
                      <Tabs
                        value={header}
                        onValueChange={(v) =>
                          setHeader(v as "enforce" | "report")
                        }
                      >
                        <TabsList>
                          <TabsTrigger value="enforce">Enforce</TabsTrigger>
                          <TabsTrigger value="report">Report-only</TabsTrigger>
                        </TabsList>
                      </Tabs>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-0">
                    {snippets.map((s) => (
                      <div
                        key={s.label}
                        className="flex items-start gap-3 rounded-md border p-2.5"
                      >
                        <span className="text-muted-foreground w-20 shrink-0 pt-0.5 text-xs">
                          {s.label}
                        </span>
                        <code className="min-w-0 flex-1 font-mono text-xs break-all">
                          {s.value}
                        </code>
                        <CopyButton text={s.value} />
                      </div>
                    ))}
                    {built.includes("{RANDOM}") && (
                      <p className="text-muted-foreground text-xs">
                        Replace {"{RANDOM}"} with a fresh random nonce on every
                        response and add it to each script tag.
                      </p>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Review</CardTitle>
                      <Badge variant="outline">
                        Grade {gradeFindings(builtFindings).grade}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <FindingList items={order(builtFindings)} />
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          <TabsContent
            value="evaluate"
            className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2"
          >
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Existing policy</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <Textarea
                  aria-label="Content-Security-Policy to evaluate"
                  value={pasted}
                  onChange={(e) => setPasted(e.target.value)}
                  className="min-h-[160px] font-mono text-xs"
                  spellCheck={false}
                />
                <ul className="divide-y rounded-md border text-xs">
                  {[...pastedParsed.directives.entries()].map(
                    ([name, sources]) => (
                      <li
                        key={name}
                        className="grid grid-cols-[minmax(0,150px)_1fr] gap-3 p-2"
                      >
                        <code className="font-mono font-medium">{name}</code>
                        <code className="text-muted-foreground font-mono break-all">
                          {sources.join(" ") || "(no value)"}
                        </code>
                      </li>
                    )
                  )}
                </ul>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setRows(
                      [...pastedParsed.directives.entries()].map(
                        ([name, sources]) => ({
                          id: nextId(),
                          name,
                          value: sources.join(" "),
                        })
                      )
                    )
                  }
                >
                  Open in builder
                </Button>
              </CardContent>
            </Card>
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Findings</CardTitle>
                  <Badge variant="outline">
                    Grade {gradeFindings(pastedFindings).grade}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <FindingList items={order(pastedFindings)} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
