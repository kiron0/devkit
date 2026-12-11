"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { auditHtmlAltText } from "@/lib/tools/seo-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_HTML = `<div>
  <img src="/hero.png" alt="Architecture diagram of DevKit client modules" />
  <img src="/banner.jpg" />
  <img src="/icon.svg" alt="" />
  <img src="/thumb.png" alt="image.png" />
</div>`

export function AltTextChecker() {
  const [html, setHtml] = useState(SAMPLE_HTML)

  const audit = useMemo(() => auditHtmlAltText(html), [html])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Alt Text Checker"
      description="Audit HTML <img> elements for missing, empty, generic/filename, or overly long alt attributes to improve accessibility and image SEO"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setHtml(SAMPLE_HTML)}>
            <FileText className="h-4 w-4" />
            Sample HTML
          </Button>
          <Button
            variant="outline"
            onClick={() => setHtml("")}
            disabled={!html}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <div className="ml-auto flex gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Images: {audit.items.length}
            </Badge>
            <Badge variant={audit.missingCount > 0 ? "destructive" : "default"}>
              Score: {audit.score}%
            </Badge>
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">HTML Markup</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={html}
                onChange={(e) => setHtml(e.target.value)}
                placeholder="Paste HTML containing <img> elements..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Image Alt Audit</CardTitle>
            </CardHeader>
            <CardContent className="max-h-[360px] space-y-2.5 overflow-y-auto pt-0 pr-1">
              {audit.items.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No &lt;img&gt; elements detected.
                </p>
              ) : (
                audit.items.map((item, idx) => (
                  <div
                    key={`${item.src}-${idx}`}
                    className="bg-secondary/25 space-y-1 rounded-md border p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-medium">
                        {item.src}
                      </span>
                      <Badge
                        variant={
                          item.status === "missing"
                            ? "destructive"
                            : item.status === "good"
                              ? "default"
                              : "secondary"
                        }
                      >
                        {item.status}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground text-xs">
                      {item.note}
                    </div>
                    {item.alt !== null && item.alt !== "" && (
                      <div className="font-mono text-xs">
                        alt=&quot;{item.alt}&quot;
                      </div>
                    )}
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
