"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { auditLinksInput } from "@/lib/tools/seo-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_LINKS = `<nav>
  <a href="https://devkit.kiron.dev/docs">Docs</a>
  <a href="#">Placeholder anchor</a>
  <a href="javascript:void(0)">Dead script link</a>
  <a href="http://legacy.example.com" target="_blank">External HTTP</a>
  <a href="not a url">Broken relative/syntax</a>
</nav>`

export function BrokenLinkChecker() {
  const [input, setInput] = useState(SAMPLE_LINKS)

  const audit = useMemo(() => auditLinksInput(input), [input])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Broken Link Checker"
      description="Audit HTML anchors, Markdown links, or URL lists for placeholder '#', javascript: pseudo-links, malformed URLs, insecure HTTP, and missing rel='noopener'"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_LINKS)}>
            <FileText className="h-4 w-4" />
            Sample HTML
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <div className="ml-auto flex gap-2">
            <Badge variant="destructive" className="font-mono text-xs">
              Broken: {audit.brokenCount}
            </Badge>
            <Badge variant="secondary" className="font-mono text-xs">
              Warnings: {audit.warningCount}
            </Badge>
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Links / HTML / Markdown</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste HTML <a> tags, Markdown links, or one URL per line..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                Audited Links ({audit.entries.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[360px] space-y-2.5 overflow-y-auto pt-0 pr-1">
              {audit.entries.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  No links detected.
                </p>
              ) : (
                audit.entries.map((entry, idx) => (
                  <div
                    key={`${entry.url}-${idx}`}
                    className="bg-secondary/25 space-y-1 rounded-md border p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-medium">
                        {entry.url}
                      </span>
                      <Badge
                        variant={
                          entry.status === "broken"
                            ? "destructive"
                            : entry.status === "warning"
                              ? "secondary"
                              : "default"
                        }
                      >
                        {entry.status}
                      </Badge>
                    </div>
                    <p className="text-muted-foreground text-xs">
                      {entry.reason}
                    </p>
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
