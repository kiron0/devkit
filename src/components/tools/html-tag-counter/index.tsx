"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeHtmlTags } from "@/lib/tools/seo-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_DOC = `<main>
  <header><h1>DevKit</h1><nav><a href="/">Home</a></nav></header>
  <section>
    <article><p>Paragraph one.</p><p>Paragraph two.</p></article>
  </section>
</main>`

export function HtmlTagCounter() {
  const [html, setHtml] = useState(SAMPLE_DOC)
  const [filter, setFilter] = useState("")

  const stats = useMemo(() => analyzeHtmlTags(html), [html])
  const visible = stats.counts.filter((item) =>
    item.tag.includes(filter.trim().toLowerCase())
  )
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="HTML Tag Counter"
      description="Count every HTML element in a document, distinguish semantic HTML5 landmarks, and measure DOM nesting depth"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setHtml(SAMPLE_DOC)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setHtml("")}
            disabled={!html}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <Input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter tag name..."
            className="ml-auto w-52"
          />
        </ToolControls>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "Total Elements",
              value: stats.totalTags,
              id: "tag-total",
            },
            { label: "Unique Tags", value: stats.uniqueTags, id: "tag-unique" },
            {
              label: "Semantic HTML5",
              value: stats.semanticCount,
              id: "tag-semantic",
            },
            {
              label: "Max Nesting Depth",
              value: stats.maxDepth,
              id: "tag-depth",
            },
          ].map((stat) => (
            <Card key={stat.id}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">
                  {stat.label}
                </div>
                <div
                  data-testid={stat.id}
                  className="mt-1 font-mono text-2xl font-semibold"
                >
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">HTML Markup</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="Paste HTML document or fragment..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Tag Frequency</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[360px] space-y-2 overflow-y-auto pt-0 pr-1">
              {visible.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No matching tags found.
                </p>
              ) : (
                visible.map((item) => (
                  <div
                    key={item.tag}
                    className="bg-secondary/25 flex items-center justify-between rounded-md border px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <code className="font-mono font-semibold">
                        &lt;{item.tag}&gt;
                      </code>
                      {item.semantic && (
                        <Badge variant="secondary">semantic</Badge>
                      )}
                    </div>
                    <Badge variant="outline" className="font-mono">
                      {item.count}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
