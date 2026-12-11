"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  formatByteDelta,
  formatBytes,
  optimizeBase64SvgDataUrl,
} from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { RotateCcw } from "@/components/icons"

const SAMPLE_DATA_URL =
  "data:image/svg+xml;base64," +
  btoa(
    '<!-- sample logo -->\n<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">\n  <title>Logo</title>\n  <rect x="8.0000" y="8.0000" width="48.0000" height="48.0000" rx="12" fill="#2563eb" />\n</svg>'
  )

export function Base64ImageOptimizer() {
  const [input, setInput] = useState(SAMPLE_DATA_URL)
  const [preferUtf8, setPreferUtf8] = useState(true)

  const result = useMemo(() => optimizeBase64SvgDataUrl(input), [input])
  const chosenUrl = result.valid
    ? preferUtf8
      ? result.optimizedUtf8Url
      : result.optimizedBase64Url
    : ""
  const delta = result.valid
    ? formatByteDelta(
        result.originalBytes,
        preferUtf8 ? result.optimizedUtf8Bytes : result.optimizedBase64Bytes
      )
    : null

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Base64 Image Optimizer"
      description="Analyze Base64 image data URLs and shrink embedded SVG data URIs via metadata stripping and UTF-8 URL compaction"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            size="sm"
            variant={preferUtf8 ? "secondary" : "outline"}
            onClick={() => setPreferUtf8(true)}
          >
            Compact UTF-8 URI
          </Button>
          <Button
            size="sm"
            variant={!preferUtf8 ? "secondary" : "outline"}
            onClick={() => setPreferUtf8(false)}
          >
            Keep Base64 URI
          </Button>
          <Button variant="outline" onClick={() => setInput(SAMPLE_DATA_URL)}>
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Input Data URL</CardTitle>
                <Badge variant="outline">
                  {formatBytes(result.originalBytes)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Input Base64 URL"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste data:image/...;base64,... string"
                className="min-h-[240px] font-mono text-xs break-all"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="text-lg">Optimized Data URL</CardTitle>
                <div className="flex items-center gap-2">
                  {delta && (
                    <Badge variant="secondary" data-testid="b64-opt-badge">
                      {formatBytes(delta.after)} ({delta.savedPercent}% saved)
                    </Badge>
                  )}
                  <CopyButton text={chosenUrl} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {result.valid ? (
                <Textarea
                  aria-label="Optimized Data URL"
                  readOnly
                  value={chosenUrl}
                  className="min-h-[240px] font-mono text-xs break-all"
                />
              ) : (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {result.error}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
