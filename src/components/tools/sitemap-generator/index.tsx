"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { buildSitemap, type ChangeFreq } from "@/lib/tools/web-generators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DatePicker } from "@/components/ui/date-picker"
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
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Download } from "@/components/icons"
import {
  CodeOutputCard,
  downloadText,
  WarningList,
} from "@/components/tools/shared/tool-panels"

const SAMPLE = `/
/about
/pricing
/blog
/blog/launch-week 2026-11-20
/blog/json-tips 2026-12-02
/docs/getting-started
/docs/api/authentication`

const FREQS: ChangeFreq[] = [
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never",
]

export function SitemapGenerator() {
  const [input, setInput] = useState(SAMPLE)
  const [baseUrl, setBaseUrl] = useState("https://example.com")
  const [lastmod, setLastmod] = useState("")
  const [changefreq, setChangefreq] = useState<ChangeFreq | "none">("weekly")
  const [priorityMode, setPriorityMode] = useState<"none" | "depth" | "fixed">(
    "depth"
  )
  const [priority, setPriority] = useState("0.5")
  const [sort, setSort] = useState(false)
  const [maxPerFile, setMaxPerFile] = useState(50000)
  const [fileIndex, setFileIndex] = useState(0)

  const result = useMemo(
    () =>
      buildSitemap(input, {
        baseUrl: baseUrl.trim() || undefined,
        lastmod: lastmod || null,
        changefreq: changefreq === "none" ? null : changefreq,
        priorityByDepth: priorityMode === "depth",
        priority:
          priorityMode === "fixed"
            ? Math.min(1, Math.max(0, Number(priority) || 0))
            : null,
        sort,
        maxPerFile,
      }),
    [
      input,
      baseUrl,
      lastmod,
      changefreq,
      priorityMode,
      priority,
      sort,
      maxPerFile,
    ]
  )

  const safeIndex = Math.min(fileIndex, Math.max(0, result.files.length - 1))
  const current = result.files[safeIndex]
  const warnings = [
    ...result.invalid.map((l) => `Skipped invalid URL: ${l}`),
    ...(result.duplicates
      ? [
          `Removed ${result.duplicates} duplicate URL${result.duplicates === 1 ? "" : "s"}`,
        ]
      : []),
  ]

  const features = getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="XML Sitemap Generator"
      description="Turn a list of URLs or paths into a valid sitemap.xml with lastmod, changefreq, and priority, split at 50,000 URLs with a sitemap index"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">URLs</CardTitle>
                <Badge variant="outline">{result.entries.length} URLs</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="URLs, one per line"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[220px] font-mono text-sm"
                spellCheck={false}
              />
              <p className="text-muted-foreground text-xs">
                One URL or path per line. Add a date after a URL to set its own
                lastmod.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="sm-base">Base URL for paths</Label>
                  <Input
                    id="sm-base"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    className="font-mono text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sm-lastmod">Default lastmod</Label>
                  <DatePicker
                    id="sm-lastmod"
                    value={lastmod}
                    onChange={setLastmod}
                    clearable
                    placeholder="Omit lastmod"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sm-freq">Change frequency</Label>
                  <Select
                    value={changefreq}
                    onValueChange={(v) =>
                      setChangefreq(v as ChangeFreq | "none")
                    }
                  >
                    <SelectTrigger id="sm-freq">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Omit</SelectItem>
                      {FREQS.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sm-priority">Priority</Label>
                  <div className="flex gap-2">
                    <Select
                      value={priorityMode}
                      onValueChange={(v) =>
                        setPriorityMode(v as "none" | "depth" | "fixed")
                      }
                    >
                      <SelectTrigger id="sm-priority">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Omit</SelectItem>
                        <SelectItem value="depth">By URL depth</SelectItem>
                        <SelectItem value="fixed">Fixed</SelectItem>
                      </SelectContent>
                    </Select>
                    {priorityMode === "fixed" && (
                      <Input
                        aria-label="Fixed priority"
                        type="number"
                        step={0.1}
                        min={0}
                        max={1}
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                        className="w-20"
                      />
                    )}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sm-max">URLs per file</Label>
                  <Input
                    id="sm-max"
                    type="number"
                    min={1}
                    max={50000}
                    value={maxPerFile}
                    onChange={(e) =>
                      setMaxPerFile(
                        Math.max(
                          1,
                          Math.min(50000, Number(e.target.value) || 50000)
                        )
                      )
                    }
                  />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <Switch
                    id="sm-sort"
                    checked={sort}
                    onCheckedChange={setSort}
                  />
                  <Label htmlFor="sm-sort">Sort alphabetically</Label>
                </div>
              </div>
              <WarningList items={warnings} />
            </CardContent>
          </Card>

          <div className="min-w-0 space-y-3">
            {result.files.length > 1 && (
              <div className="flex flex-wrap gap-2">
                {result.files.map((f, i) => (
                  <Button
                    key={f.name}
                    size="sm"
                    variant={i === safeIndex ? "default" : "outline"}
                    onClick={() => setFileIndex(i)}
                  >
                    {f.name}
                  </Button>
                ))}
                {result.index && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      downloadText(
                        "sitemap-index.xml",
                        result.index!,
                        "application/xml"
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                    sitemap-index.xml
                  </Button>
                )}
              </div>
            )}
            <CodeOutputCard
              title={current?.name ?? "sitemap.xml"}
              code={current?.xml ?? ""}
              language="xml"
              filename={current?.name ?? "sitemap.xml"}
              mime="application/xml"
              minHeightClass="min-h-[480px]"
              empty="Add URLs to build a sitemap"
            />
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
