"use client"

import { Fragment, useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parseHar, sanitizeHar, type HarEntry } from "@/lib/tools/har"
import { formatBytes } from "@/lib/tools/image-tools"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  FeatureGrid,
  StatsDisplay,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { ChevronDown, Download, FileText } from "@/components/icons"
import {
  downloadText,
  EmptyOutput,
  errorMessage,
  ErrorNote,
  FileButton,
  FindingList,
} from "@/components/tools/shared/tool-panels"

const PAGE_SIZE = 200

const PHASE_STYLE: Record<string, { label: string; className: string }> = {
  blocked: { label: "Queued", className: "bg-muted-foreground/40" },
  dns: { label: "DNS", className: "bg-teal-500" },
  connect: { label: "Connect", className: "bg-orange-400" },
  ssl: { label: "TLS", className: "bg-violet-500" },
  send: { label: "Send", className: "bg-sky-400" },
  wait: { label: "Server wait", className: "bg-emerald-500" },
  receive: { label: "Download", className: "bg-blue-500" },
}

function buildSample(): string {
  const entry = (
    start: number,
    path: string,
    status: number,
    mimeType: string,
    size: number,
    timings: Record<string, number>,
    headers: Array<{ name: string; value: string }> = []
  ) => ({
    startedDateTime: new Date(Date.UTC(2026, 0, 5, 9) + start).toISOString(),
    time: Object.values(timings).reduce((sum, value) => sum + value, 0),
    request: {
      method: "GET",
      url: `https://shop.example.com${path}`,
      headers: [{ name: "Cookie", value: "session=8f2c11" }],
    },
    response: {
      status,
      headers: [{ name: "Content-Type", value: mimeType }, ...headers],
      content: { size, mimeType },
      bodySize: size,
    },
    timings,
  })
  const gzip = { name: "Content-Encoding", value: "gzip" }
  const cached = { name: "Cache-Control", value: "max-age=31536000" }
  return JSON.stringify({
    log: {
      entries: [
        entry(
          0,
          "/",
          200,
          "text/html",
          18400,
          { dns: 24, connect: 60, wait: 210, receive: 18 },
          [gzip]
        ),
        entry(
          320,
          "/assets/app.js",
          200,
          "text/javascript",
          412000,
          { blocked: 4, wait: 48, receive: 190 },
          [cached]
        ),
        entry(
          326,
          "/assets/app.css",
          200,
          "text/css",
          38200,
          { blocked: 6, wait: 40, receive: 22 },
          [gzip, cached]
        ),
        entry(330, "/img/hero.webp", 200, "image/webp", 184000, {
          blocked: 12,
          wait: 52,
          receive: 130,
        }),
        entry(
          590,
          "/api/cart?token=9aa1",
          200,
          "application/json",
          1300,
          { wait: 1240, receive: 3 },
          [gzip]
        ),
        entry(600, "/api/recommendations", 503, "application/json", 90, {
          wait: 380,
          receive: 1,
        }),
        entry(610, "/old-banner", 302, "text/html", 0, { wait: 35 }),
      ],
    },
  })
}

function formatTime(milliseconds: number): string {
  return milliseconds >= 1000
    ? `${(milliseconds / 1000).toFixed(2)} s`
    : `${Math.round(milliseconds)} ms`
}

function HeaderTable({
  title,
  headers,
}: {
  title: string
  headers: HarEntry["requestHeaders"]
}) {
  return (
    <div className="min-w-0">
      <h3 className="mb-1.5 text-xs font-medium">{title}</h3>
      {headers.length === 0 ? (
        <p className="text-muted-foreground text-xs">None recorded</p>
      ) : (
        <dl className="space-y-1 text-xs">
          {headers.map((header, i) => (
            <div key={i} className="break-all">
              <dt className="text-muted-foreground inline">{header.name}: </dt>
              <dd className="inline font-mono">{header.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

export function HarViewer() {
  const [text, setText] = useState("")
  const [fileName, setFileName] = useState("")
  const [query, setQuery] = useState("")
  const [type, setType] = useState("all")
  const [expanded, setExpanded] = useState<number | null>(null)
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [notice, setNotice] = useState("")

  const { report, error } = useMemo(() => {
    if (!text) return { report: null, error: "" }
    try {
      return { report: parseHar(text), error: "" }
    } catch (err) {
      return { report: null, error: errorMessage(err, "Could not read file") }
    }
  }, [text])

  const load = (name: string, content: string) => {
    setFileName(name)
    setText(content)
    setQuery("")
    setType("all")
    setExpanded(null)
    setLimit(PAGE_SIZE)
    setNotice("")
  }

  const needle = query.trim().toLowerCase()
  const visible = (report?.entries ?? []).filter(
    (entry) =>
      (type === "all" || entry.type === type) &&
      (!needle ||
        entry.url.toLowerCase().includes(needle) ||
        String(entry.status).startsWith(needle) ||
        entry.method.toLowerCase() === needle)
  )
  const span = Math.max(1, report?.totalTime ?? 1)

  return (
    <ToolLayout
      title="HAR Viewer & Sanitizer"
      description="Open a HAR file from browser DevTools to see its waterfall, slow or failed requests and page weight, then remove secrets before you share it"
    >
      <div className="space-y-6">
        <ToolControls>
          <FileButton
            label="Open a HAR file"
            accept=".har,.json,application/json"
            onFiles={([file]) =>
              void file.text().then((content) => load(file.name, content))
            }
          >
            Open HAR
          </FileButton>
          <Button
            variant="outline"
            onClick={() => load("sample.har", buildSample())}
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            disabled={!report}
            onClick={() => {
              const { output, redacted } = sanitizeHar(text)
              downloadText(
                fileName.replace(/(\.har|\.json)?$/i, "-sanitized.har"),
                output,
                "application/json"
              )
              setNotice(
                `Removed ${redacted} cookies, tokens and bodies. Check the file before you share it.`
              )
            }}
          >
            <Download className="h-4 w-4" />
            Download sanitized
          </Button>
        </ToolControls>

        {error && <ErrorNote>{error}</ErrorNote>}
        {notice && (
          <p role="status" className="text-muted-foreground text-sm">
            {notice}
          </p>
        )}

        {!report && !error && (
          <EmptyOutput>
            Open a HAR file to begin. In DevTools, right-click the Network list
            and choose Save all as HAR. It stays in this browser.
          </EmptyOutput>
        )}

        {report && (
          <>
            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg break-all">{fileName}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <StatsDisplay
                  stats={[
                    { label: "requests", value: report.entries.length },
                    {
                      label: "total time",
                      value: formatTime(report.totalTime),
                    },
                    {
                      label: "transferred",
                      value: formatBytes(report.transferSize),
                    },
                    {
                      label: "uncompressed",
                      value: formatBytes(report.contentSize),
                    },
                    { label: "hosts", value: report.byHost.length },
                  ]}
                />
                <FindingList items={report.findings} />
              </CardContent>
            </Card>

            <Card className="min-w-0">
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle className="text-lg">Requests</CardTitle>
                  <Input
                    aria-label="Filter requests"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter by URL, status or method"
                    className="w-full sm:w-72"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-4 pt-0">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { type: "all", count: report.entries.length },
                    ...report.byType,
                  ].map((group) => (
                    <Button
                      key={group.type}
                      size="sm"
                      variant={type === group.type ? "secondary" : "ghost"}
                      aria-pressed={type === group.type}
                      onClick={() => setType(group.type)}
                      className="capitalize"
                    >
                      {group.type}
                      <span className="text-muted-foreground font-mono text-xs">
                        {group.count}
                      </span>
                    </Button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-md border">
                  <table className="w-full min-w-[760px] table-fixed text-sm">
                    <thead className="text-muted-foreground text-left text-xs">
                      <tr className="border-b">
                        <th className="w-[38%] px-3 py-2 font-normal">
                          Request
                        </th>
                        <th className="w-20 px-3 py-2 font-normal">Status</th>
                        <th className="w-24 px-3 py-2 text-right font-normal">
                          Size
                        </th>
                        <th className="w-24 px-3 py-2 text-right font-normal">
                          Time
                        </th>
                        <th className="px-3 py-2 font-normal">Waterfall</th>
                      </tr>
                    </thead>
                    <tbody>
                      {visible.slice(0, limit).map((entry) => {
                        const isOpen = expanded === entry.index
                        return (
                          <Fragment key={entry.index}>
                            <tr className="border-b last:border-b-0">
                              <td className="px-3 py-1.5">
                                <Button
                                  variant="bare"
                                  size="bare"
                                  type="button"
                                  aria-expanded={isOpen}
                                  title={entry.url}
                                  onClick={() =>
                                    setExpanded(isOpen ? null : entry.index)
                                  }
                                  className="flex w-full items-center gap-2 text-left"
                                >
                                  <ChevronDown
                                    className={cn(
                                      "h-3.5 w-3.5 shrink-0 transition-transform",
                                      !isOpen && "-rotate-90"
                                    )}
                                  />
                                  <span className="text-muted-foreground font-mono text-xs">
                                    {entry.method}
                                  </span>
                                  <span className="truncate font-mono text-xs">
                                    {entry.path || entry.url}
                                  </span>
                                </Button>
                              </td>
                              <td className="px-3 py-1.5">
                                <Badge
                                  variant={
                                    entry.status >= 400 || entry.status === 0
                                      ? "destructive"
                                      : "outline"
                                  }
                                  className="font-mono"
                                >
                                  {entry.status || "none"}
                                </Badge>
                              </td>
                              <td className="px-3 py-1.5 text-right font-mono text-xs tabular-nums">
                                {formatBytes(entry.transferSize)}
                              </td>
                              <td className="px-3 py-1.5 text-right font-mono text-xs tabular-nums">
                                {formatTime(entry.duration)}
                              </td>
                              <td className="px-3 py-1.5">
                                <div
                                  className="flex h-3 min-w-0.5 overflow-hidden rounded-sm"
                                  style={{
                                    marginLeft: `${(entry.start / span) * 100}%`,
                                    width: `${(entry.duration / span) * 100}%`,
                                  }}
                                >
                                  {entry.phases.map((phase) => (
                                    <span
                                      key={phase.name}
                                      className={
                                        PHASE_STYLE[phase.name].className
                                      }
                                      style={{ flexGrow: phase.duration }}
                                    />
                                  ))}
                                </div>
                              </td>
                            </tr>
                            {isOpen && (
                              <tr className="bg-muted/30 border-b">
                                <td colSpan={5} className="space-y-4 p-4">
                                  <code className="block font-mono text-xs break-all">
                                    {entry.url}
                                  </code>
                                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                                    {entry.phases.map((phase) => (
                                      <span
                                        key={phase.name}
                                        className="flex items-center gap-1.5"
                                      >
                                        <span
                                          className={cn(
                                            "h-2 w-2 rounded-sm",
                                            PHASE_STYLE[phase.name].className
                                          )}
                                        />
                                        {PHASE_STYLE[phase.name].label}
                                        <span className="font-mono">
                                          {formatTime(phase.duration)}
                                        </span>
                                      </span>
                                    ))}
                                  </div>
                                  <div className="grid gap-4 md:grid-cols-2">
                                    <HeaderTable
                                      title="Request headers"
                                      headers={entry.requestHeaders}
                                    />
                                    <HeaderTable
                                      title="Response headers"
                                      headers={entry.responseHeaders}
                                    />
                                  </div>
                                  {entry.requestBody && (
                                    <pre className="max-h-48 overflow-auto rounded border p-2 font-mono text-xs break-all whitespace-pre-wrap">
                                      {entry.requestBody}
                                    </pre>
                                  )}
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        )
                      })}
                    </tbody>
                  </table>
                  {visible.length === 0 && (
                    <p className="text-muted-foreground p-6 text-center text-sm">
                      No requests match this filter
                    </p>
                  )}
                </div>
                {visible.length > limit && (
                  <Button
                    variant="outline"
                    onClick={() => setLimit(limit + PAGE_SIZE)}
                  >
                    Show {Math.min(PAGE_SIZE, visible.length - limit)} more of{" "}
                    {visible.length - limit}
                  </Button>
                )}
              </CardContent>
            </Card>
          </>
        )}

        <FeatureGrid
          features={getCommonFeatures(["FILE_SUPPORT", "EXPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
