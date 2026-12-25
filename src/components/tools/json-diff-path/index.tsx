"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  diffJson,
  diffToJsonPatch,
  formatJsonPath,
  formatJsonPointer,
  queryJsonPath,
  type DiffKind,
} from "@/lib/tools/json-query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import {
  CodeOutputCard,
  EmptyOutput,
  ErrorNote,
} from "@/components/tools/shared/tool-panels"

const LEFT = `{
  "name": "devkit",
  "version": "1.4.0",
  "private": true,
  "tags": ["tools", "web", "json"],
  "engines": { "node": ">=20" },
  "contributors": [{ "name": "Ana", "role": "maintainer" }]
}`

const RIGHT = `{
  "name": "devkit",
  "version": "1.5.0",
  "tags": ["tools", "json"],
  "engines": { "node": ">=22", "bun": ">=1.2" },
  "contributors": [{ "name": "Ana", "role": "lead" }, { "name": "Ravi", "role": "maintainer" }],
  "private": "true"
}`

const QUERY_EXAMPLES = [
  "$.contributors[*].name",
  "$..role",
  "$.contributors[?(@.role == 'maintainer')]",
  "$.tags[-1]",
  "$..[?length(@) > 3]",
]

const KIND_STYLE: Record<DiffKind, string> = {
  added:
    "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  removed: "bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/30",
  changed:
    "bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-500/30",
  type: "bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-500/30",
}

function preview(v: unknown): string {
  const s = JSON.stringify(v)
  if (s === undefined) return "undefined"
  return s.length > 80 ? `${s.slice(0, 77)}…` : s
}

function parse(text: string): { value: unknown; error: string } {
  try {
    return { value: JSON.parse(text), error: "" }
  } catch (err) {
    return {
      value: undefined,
      error: err instanceof Error ? err.message : "Invalid JSON",
    }
  }
}

export function JsonDiffPath() {
  const [left, setLeft] = useState(LEFT)
  const [right, setRight] = useState(RIGHT)
  const [ignoreOrder, setIgnoreOrder] = useState(false)
  const [query, setQuery] = useState(QUERY_EXAMPLES[0])

  const a = useMemo(() => parse(left), [left])
  const b = useMemo(() => parse(right), [right])

  const diff = useMemo(() => {
    if (a.error || b.error) return null
    return diffJson(a.value, b.value, { ignoreArrayOrder: ignoreOrder })
  }, [a, b, ignoreOrder])

  const patch = useMemo(
    () =>
      diff && !ignoreOrder
        ? JSON.stringify(diffToJsonPatch(diff), null, 2)
        : "",
    [diff, ignoreOrder]
  )

  const queryResult = useMemo(() => {
    if (a.error) return { nodes: [], error: "" }
    try {
      return { nodes: queryJsonPath(a.value, query), error: "" }
    } catch (err) {
      return {
        nodes: [],
        error: err instanceof Error ? err.message : "Invalid JSONPath",
      }
    }
  }, [a, query])

  const counts = useMemo(() => {
    const c: Record<DiffKind, number> = {
      added: 0,
      removed: 0,
      changed: 0,
      type: 0,
    }
    diff?.forEach((d) => c[d.kind]++)
    return c
  }, [diff])

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="JSON Diff & JSONPath Tester"
      description="Compare two JSON documents structurally with paths and RFC 6902 patches, and run RFC 9535 JSONPath queries with filters, slices, and functions"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[
            { label: "Original (A)", value: left, set: setLeft, err: a.error },
            { label: "Changed (B)", value: right, set: setRight, err: b.error },
          ].map((side) => (
            <Card key={side.label} className="min-w-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{side.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-0">
                <Textarea
                  aria-label={side.label}
                  value={side.value}
                  onChange={(e) => side.set(e.target.value)}
                  className="min-h-[240px] font-mono text-sm"
                  spellCheck={false}
                />
                {side.err && <ErrorNote>{side.err}</ErrorNote>}
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs defaultValue="diff">
          <TabsList>
            <TabsTrigger value="diff">Diff</TabsTrigger>
            <TabsTrigger value="patch" disabled={ignoreOrder}>
              JSON Patch
            </TabsTrigger>
            <TabsTrigger value="query">JSONPath (A)</TabsTrigger>
          </TabsList>

          <TabsContent value="diff" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {(Object.keys(counts) as DiffKind[]).map((k) => (
                      <Badge
                        key={k}
                        variant="outline"
                        className={KIND_STYLE[k]}
                      >
                        {counts[k]} {k === "type" ? "type changed" : k}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      id="diff-order"
                      checked={ignoreOrder}
                      onCheckedChange={setIgnoreOrder}
                    />
                    <Label htmlFor="diff-order">Ignore array order</Label>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {!diff ? (
                  <EmptyOutput>
                    Fix the JSON on both sides to compare
                  </EmptyOutput>
                ) : diff.length === 0 ? (
                  <EmptyOutput>
                    The documents are structurally identical
                  </EmptyOutput>
                ) : (
                  <ul className="divide-y rounded-md border">
                    {diff.map((d, i) => (
                      <li
                        key={`${i}-${formatJsonPointer(d.path)}`}
                        className="grid gap-1.5 p-3 text-sm sm:grid-cols-[110px_1fr]"
                      >
                        <Badge
                          variant="outline"
                          className={`w-fit ${KIND_STYLE[d.kind]}`}
                        >
                          {d.kind === "type" ? "type" : d.kind}
                        </Badge>
                        <div className="min-w-0 space-y-1">
                          <code className="font-mono text-xs font-medium break-all">
                            {formatJsonPath(d.path)}
                          </code>
                          <div className="text-muted-foreground font-mono text-xs break-all">
                            {d.kind !== "added" && (
                              <span className="line-through">
                                {preview(d.before)}
                              </span>
                            )}
                            {d.kind !== "added" &&
                              d.kind !== "removed" &&
                              " → "}
                            {d.kind !== "removed" && (
                              <span className="text-foreground">
                                {preview(d.after)}
                              </span>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="patch" className="mt-4">
            <CodeOutputCard
              title="RFC 6902 patch (A → B)"
              code={patch === "[]" ? "" : patch}
              language="json"
              filename="patch.json"
              mime="application/json"
              empty="No differences"
            />
          </TabsContent>

          <TabsContent value="query" className="mt-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Query document A</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <Input
                  aria-label="JSONPath query"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="font-mono"
                  spellCheck={false}
                />
                <div className="flex flex-wrap gap-2">
                  {QUERY_EXAMPLES.map((q) => (
                    <Button
                      variant="bare"
                      size="bare"
                      key={q}
                      type="button"
                      onClick={() => setQuery(q)}
                      className="hover:bg-accent rounded-md border px-2 py-1 font-mono text-xs"
                    >
                      {q}
                    </Button>
                  ))}
                </div>
                {queryResult.error ? (
                  <ErrorNote>{queryResult.error}</ErrorNote>
                ) : queryResult.nodes.length === 0 ? (
                  <EmptyOutput className="min-h-[120px]">
                    No matches
                  </EmptyOutput>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground text-sm">
                        {queryResult.nodes.length} match
                        {queryResult.nodes.length === 1 ? "" : "es"}
                      </span>
                      <CopyButton
                        text={JSON.stringify(
                          queryResult.nodes.map((n) => n.value),
                          null,
                          2
                        )}
                      />
                    </div>
                    <ul className="divide-y rounded-md border">
                      {queryResult.nodes.map((n, i) => (
                        <li
                          key={`${i}-${formatJsonPointer(n.path)}`}
                          className="grid gap-1 p-3 text-sm sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-4"
                        >
                          <code className="text-muted-foreground font-mono text-xs break-all">
                            {formatJsonPath(n.path)}
                          </code>
                          <code className="font-mono text-xs break-all">
                            {preview(n.value)}
                          </code>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
