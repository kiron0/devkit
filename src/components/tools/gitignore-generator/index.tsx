"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildGitignore,
  GITIGNORE_TEMPLATES,
  isIgnored,
  type GitignoreTemplate,
} from "@/lib/tools/reference-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle, XCircle } from "@/components/icons"
import { CodeOutputCard } from "@/components/tools/shared/tool-panels"

const GROUPS: GitignoreTemplate["group"][] = [
  "Language",
  "Framework",
  "Tooling",
  "OS",
  "Editor",
]

export function GitignoreGenerator() {
  const [selected, setSelected] = useState<string[]>([
    "node",
    "nextjs",
    "env",
    "macos",
    "vscode",
  ])
  const [filter, setFilter] = useState("")
  const [custom, setCustom] = useState("")
  const [paths, setPaths] = useState(
    "node_modules/react/index.js\n.env.local\n.env.example\n.next/cache/x\nsrc/app/page.tsx\n.DS_Store"
  )

  const output = useMemo(
    () => buildGitignore(selected, custom),
    [selected, custom]
  )
  const pathResults = useMemo(
    () =>
      paths
        .split(/\r?\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => ({ path: p, ...isIgnored(output, p) })),
    [paths, output]
  )

  const toggle = (id: string) =>
    setSelected((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id]
    )
  const q = filter.trim().toLowerCase()
  const features = getCommonFeatures(["REAL_TIME", "EXPORT", "COPY_READY"])

  return (
    <ToolLayout
      title=".gitignore Generator"
      description="Combine curated .gitignore templates for languages, frameworks, operating systems, and editors without duplicate rules, then test which paths the result ignores"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Templates</CardTitle>
                <Badge variant="outline">{selected.length} selected</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Input
                aria-label="Filter templates"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Filter: python, jetbrains…"
              />
              {GROUPS.map((g) => {
                const items = GITIGNORE_TEMPLATES.filter(
                  (t) =>
                    t.group === g &&
                    (!q ||
                      t.label.toLowerCase().includes(q) ||
                      t.id.includes(q))
                )
                if (!items.length) return null
                return (
                  <div key={g} className="space-y-2">
                    <div className="text-muted-foreground text-xs font-medium">
                      {g}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {items.map((t) => {
                        const on = selected.includes(t.id)
                        return (
                          <Button
                            variant="bare"
                            size="bare"
                            key={t.id}
                            type="button"
                            aria-pressed={on}
                            onClick={() => toggle(t.id)}
                            className={`rounded-md border px-2.5 py-1 text-sm transition-colors ${on ? "bg-foreground text-background border-foreground" : "hover:bg-accent"}`}
                          >
                            {t.label}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
              <div className="space-y-1.5 border-t pt-4">
                <Label htmlFor="gi-custom">Project-specific rules</Label>
                <Textarea
                  id="gi-custom"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  placeholder={"uploads/\n*.sqlite"}
                  className="min-h-[80px] font-mono text-xs"
                />
              </div>
            </CardContent>
          </Card>
          <CodeOutputCard
            title=".gitignore"
            code={output}
            filename=".gitignore"
            language="bash"
            minHeightClass="min-h-[420px]"
            empty="Pick templates to build a .gitignore"
          />
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Test paths</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 pt-0 lg:grid-cols-2">
            <Textarea
              aria-label="Paths to test"
              value={paths}
              onChange={(e) => setPaths(e.target.value)}
              className="min-h-[140px] font-mono text-xs"
            />
            <ul className="divide-y rounded-md border text-sm">
              {pathResults.map((r, i) => (
                <li
                  key={`${i}-${r.path}`}
                  className="flex items-center gap-2 px-3 py-1.5"
                >
                  {r.ignored ? (
                    <XCircle className="text-muted-foreground h-4 w-4 shrink-0" />
                  ) : (
                    <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  )}
                  <code className="min-w-0 flex-1 font-mono text-xs break-all">
                    {r.path}
                  </code>
                  <span className="text-muted-foreground text-xs">
                    {r.ignored ? "ignored" : "tracked"}
                  </span>
                  {r.rule && (
                    <code className="bg-muted rounded px-1 font-mono text-xs">
                      {r.rule}
                    </code>
                  )}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
