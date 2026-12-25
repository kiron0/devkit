"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { extractImagesFromSource } from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, ImageIcon, RotateCcw } from "@/components/icons"

const SAMPLE_HTML = `<header>
  <img src="/assets/logo.svg" alt="Brand Logo" />
  <img src="https://cdn.example.com/hero.webp" alt="Hero Banner" />
</header>
<style>
  .hero { background-image: url('/images/pattern.png'); }
</style>
<!-- ![Diagram](diagrams/architecture.png) -->`

export function ImageExtractor() {
  const [source, setSource] = useState(SAMPLE_HTML)
  const [baseUrl, setBaseUrl] = useState("https://example.com")

  const items = useMemo(
    () => extractImagesFromSource(source, baseUrl),
    [source, baseUrl]
  )
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Image Extractor"
      description="Discover and extract all <img>, CSS url(...), Markdown ![alt](...), and data:image URIs from HTML/Markdown snippets"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex min-w-[220px] flex-1 items-center gap-2">
            <Label htmlFor="ie-base" className="text-sm whitespace-nowrap">
              Base URL
            </Label>
            <Input
              id="ie-base"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com"
              className="font-mono text-sm"
            />
          </div>

          <Button variant="outline" onClick={() => setSource(SAMPLE_HTML)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setSource("")}
            disabled={!source}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={items.map((i) => i.resolvedUrl).join("\n")} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <ImageIcon className="h-5 w-5" />
                HTML / CSS / Markdown Source
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Extractor Source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="Paste HTML, CSS, or Markdown containing images..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Extracted Images</CardTitle>
                <Badge variant="secondary" data-testid="ie-count">
                  {items.length} found
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="max-h-[360px] space-y-2.5 overflow-y-auto pt-0 pr-1">
              {items.length === 0 ? (
                <div className="text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm">
                  No image URLs found in the source.
                </div>
              ) : (
                items.map((item, idx) => (
                  <div
                    key={`${item.resolvedUrl}-${idx}`}
                    data-testid={`img-item-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-medium">
                        {item.resolvedUrl}
                      </div>
                      <div className="mt-1 flex gap-1.5">
                        <Badge variant="outline" className="text-[0.6875rem]">
                          {item.format}
                        </Badge>
                        <Badge variant="outline" className="text-[0.6875rem]">
                          {item.sourceType}
                        </Badge>
                        {item.alt && (
                          <span className="text-muted-foreground truncate text-xs">
                            alt=&quot;{item.alt}&quot;
                          </span>
                        )}
                      </div>
                    </div>
                    <CopyButton text={item.resolvedUrl} />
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
