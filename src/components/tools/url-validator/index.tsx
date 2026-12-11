"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { validateUrlDetails } from "@/lib/tools/validators"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { AlertCircle, AlertTriangle, CheckCircle } from "@/components/icons"

export function UrlValidator() {
  const [url, setUrl] = useState(
    "https://devkit.kiron.dev:443/tools/uuid?v=4#top"
  )

  const report = useMemo(() => validateUrlDetails(url), [url])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="URL Validator"
      description="Validate web URLs according to WHATWG URL rules, inspect parsed components, and flag insecure HTTP or embedded credentials"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            "https://devkit.kiron.dev/tools?tab=docs#intro",
            "http://example.com/login",
            "https://user:pass@example.com/api",
            "missing-scheme.com/test",
          ].map((preset) => (
            <Button
              key={preset}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setUrl(preset)}
              className="h-auto min-h-8 max-w-full text-left break-all whitespace-normal"
            >
              {preset}
            </Button>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">URL Inspection</CardTitle>
              <Badge variant={report.valid ? "default" : "destructive"}>
                {report.valid ? "Valid URL" : "Invalid URL"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="url-val-input">URL</Label>
              <Input
                id="url-val-input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/path?key=val"
                className="font-mono"
              />
            </div>

            {!report.valid ? (
              <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{report.error}</span>
              </div>
            ) : (
              <>
                <div className="bg-secondary/30 flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-emerald-500" />
                  <span>Parsed {report.protocol} URL successfully.</span>
                </div>

                {report.warnings.map((w, i) => (
                  <div
                    key={i}
                    className="border-border bg-secondary/40 flex items-center gap-2 rounded-md border px-3 py-2 text-sm"
                  >
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500" />
                    <span>{w}</span>
                  </div>
                ))}

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    { label: "Scheme", value: report.protocol },
                    { label: "Hostname", value: report.hostname },
                    { label: "Port", value: report.port || "(default)" },
                    { label: "Pathname", value: report.pathname },
                    { label: "Hash", value: report.hash || "—" },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="bg-secondary/20 rounded-md border p-3"
                    >
                      <div className="text-muted-foreground text-xs">
                        {item.label}
                      </div>
                      <div className="mt-1 truncate font-mono text-xs font-semibold">
                        {item.value}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
