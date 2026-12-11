"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  cleanTrackingParams,
  parseUrlDetails,
} from "@/lib/tools/dev-tools-part2"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Globe, RotateCcw } from "@/components/icons"

const SAMPLE_URL =
  "https://user:pass@docs.example.com:8443/api/v2/search?q=devkit&sort=asc&utm_source=newsletter&fbclid=abc123#results"

export function UrlParser() {
  const [urlInput, setUrlInput] = useState(SAMPLE_URL)

  const parsed = useMemo(() => parseUrlDetails(urlInput), [urlInput])
  const trackingCount = parsed.params.filter((p) => p.isTracking).length
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="URL Parser"
      description="Inspect protocol, credentials, host, path, hash, and query parameters, or strip UTM/ad tracking params in one click"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            variant="outline"
            disabled={!parsed.valid || trackingCount === 0}
            onClick={() => setUrlInput((u) => cleanTrackingParams(u))}
          >
            Strip Tracking Params ({trackingCount})
          </Button>
          <Button
            variant="outline"
            disabled={!parsed.valid}
            onClick={() =>
              setUrlInput((u) => cleanTrackingParams(u, { sortParams: true }))
            }
          >
            Clean & Sort Params
          </Button>
          <Button variant="outline" onClick={() => setUrlInput(SAMPLE_URL)}>
            Sample URL
          </Button>
          <Button
            variant="outline"
            onClick={() => setUrlInput("")}
            disabled={!urlInput}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={parsed.href} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Globe className="h-5 w-5" />
                URL Input
              </CardTitle>
              <Badge variant={parsed.valid ? "secondary" : "destructive"}>
                {parsed.valid ? "Valid URL" : "Invalid"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-1.5">
              <Label htmlFor="url-parser-input">Target URL</Label>
              <Input
                id="url-parser-input"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://example.com/path?foo=bar"
                className="font-mono text-sm"
              />
            </div>

            {parsed.valid ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="bg-muted/40 space-y-2 rounded-lg border p-3 text-sm">
                  {[
                    { label: "Protocol", value: parsed.protocol },
                    { label: "Origin", value: parsed.origin },
                    { label: "Hostname", value: parsed.hostname },
                    { label: "Port", value: parsed.port || "(default)" },
                    { label: "Pathname", value: parsed.pathname },
                    { label: "Hash", value: parsed.hash || "(none)" },
                  ].map((row) => (
                    <div key={row.label} className="flex justify-between gap-3">
                      <span className="text-muted-foreground">{row.label}</span>
                      <span className="truncate font-mono">{row.value}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">
                    Query Parameters ({parsed.params.length})
                  </div>
                  {parsed.params.length === 0 ? (
                    <div className="text-muted-foreground rounded-md border border-dashed p-4 text-sm">
                      No query parameters present.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {parsed.params.map((p, idx) => (
                        <div
                          key={`${p.key}-${idx}`}
                          className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm"
                        >
                          <span className="font-mono font-medium">{p.key}</span>
                          <div className="flex items-center gap-2">
                            {p.isTracking && (
                              <Badge
                                variant="outline"
                                className="text-amber-600"
                              >
                                tracking
                              </Badge>
                            )}
                            <span className="text-muted-foreground font-mono">
                              {p.value}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                {parsed.error}
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
