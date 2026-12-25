"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  CURL_TARGETS,
  generateFromCurl,
  parseCurl,
  type CurlTarget,
} from "@/lib/tools/curl"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import {
  CodeOutputCard,
  errorMessage,
  ErrorNote,
  SelectField,
  WarningList,
} from "@/components/tools/shared/tool-panels"

const SAMPLES = [
  {
    label: "JSON POST",
    command: `curl -X POST 'https://api.example.com/v1/orders' \\
  -H 'Authorization: Bearer YOUR_TOKEN' \\
  -H 'Content-Type: application/json' \\
  -d '{"sku":"A-100","quantity":2,"gift":true,"note":null}'`,
  },
  {
    label: "File upload",
    command: `curl https://api.example.com/v1/files \\
  -u admin:changeme \\
  -F 'file=@report.pdf' \\
  -F 'folder=2026/reports'`,
  },
  {
    label: "Query",
    command: `curl -G https://api.example.com/search \\
  --data-urlencode 'q=red shoes' \\
  -d limit=20 --max-time 10`,
  },
]

export function CurlConverter() {
  const [command, setCommand] = useState(SAMPLES[0].command)
  const [target, setTarget] = useState<CurlTarget>("fetch")

  const result = useMemo(() => {
    if (!command.trim()) return { request: null, error: "" }
    try {
      return { request: parseCurl(command), error: "" }
    } catch (err) {
      return {
        request: null,
        error: errorMessage(err, "Could not read this command"),
      }
    }
  }, [command])

  const { request, error } = result
  const active = CURL_TARGETS.find(({ id }) => id === target) ?? CURL_TARGETS[0]
  const code = request ? generateFromCurl(request, target) : ""

  return (
    <ToolLayout
      title="cURL Converter"
      description="Turn a cURL command, including one copied from browser DevTools, into fetch, Axios, Python, Go, PHP or a raw HTTP request"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">cURL command</CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLES.map((sample) => (
                    <Button
                      key={sample.label}
                      size="sm"
                      variant="outline"
                      onClick={() => setCommand(sample.command)}
                    >
                      {sample.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="cURL command"
                value={command}
                onChange={(e) => setCommand(e.target.value)}
                placeholder="curl https://api.example.com"
                className="min-h-[220px] font-mono text-xs"
                spellCheck={false}
              />
              <SelectField
                id="curl-target"
                label="Convert to"
                value={target}
                options={CURL_TARGETS}
                onChange={setTarget}
                className="max-w-60"
              />
              {error && <ErrorNote>{error}</ErrorNote>}
              {request && <WarningList items={request.warnings} />}
            </CardContent>
          </Card>

          <CodeOutputCard
            title={active.label}
            code={code}
            language={active.language}
            filename={`request.${active.extension}`}
            empty="Paste a cURL command to see the code"
            minHeightClass="min-h-[320px]"
          />
        </div>

        {request && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Request</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0 text-sm">
              <div className="flex items-start gap-2">
                <Badge variant="outline" className="font-mono">
                  {request.method}
                </Badge>
                <code className="min-w-0 font-mono text-xs leading-6 break-all">
                  {request.url}
                </code>
              </div>
              {request.headers.length > 0 && (
                <dl className="divide-y rounded-md border text-xs">
                  {request.headers.map(([name, value], i) => (
                    <div
                      key={`${i}-${name}`}
                      className="grid gap-1 px-3 py-2 sm:grid-cols-[200px_1fr]"
                    >
                      <dt className="text-muted-foreground">{name}</dt>
                      <dd className="font-mono break-all">{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </CardContent>
          </Card>
        )}

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
