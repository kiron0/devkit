"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  MIME_TYPES,
  mimeForFilename,
  searchMime,
  type MimeEntry,
} from "@/lib/tools/reference-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Upload } from "@/components/icons"

const CATEGORIES = [
  "All",
  ...Array.from(new Set(MIME_TYPES.map((m) => m.category))),
] as const

export function MimeTypeLookup() {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All")
  const [fileInfo, setFileInfo] = useState<{
    name: string
    browser: string
    match: MimeEntry | null
  } | null>(null)

  const results = useMemo(
    () =>
      searchMime(query).filter(
        (m) => category === "All" || m.category === category
      ),
    [query, category]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="MIME Type Lookup"
      description="Find the Content-Type for a file extension or the extensions for a MIME type, see whether it benefits from compression, and check what your browser reports for a local file"
    >
      <div className="space-y-6">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                aria-label="Extension or MIME type"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder=".webp, json, image/avif, font…"
                className="font-mono"
              />
              <Button variant="outline" asChild>
                <label className="cursor-pointer whitespace-nowrap">
                  <Upload className="h-4 w-4" />
                  Check a file
                  <input
                    type="file"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f)
                        setFileInfo({
                          name: f.name,
                          browser: f.type || "(empty)",
                          match: mimeForFilename(f.name),
                        })
                    }}
                  />
                </label>
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <Button
                  variant="bare"
                  size="bare"
                  key={c}
                  type="button"
                  aria-pressed={category === c}
                  onClick={() => setCategory(c)}
                  className={`rounded-md border px-2.5 py-1 text-xs ${category === c ? "bg-foreground text-background border-foreground" : "hover:bg-accent"}`}
                >
                  {c}
                </Button>
              ))}
            </div>
            {fileInfo && (
              <div className="rounded-md border p-3 text-sm">
                <div className="font-medium break-all">{fileInfo.name}</div>
                <div className="text-muted-foreground mt-1 grid gap-1 sm:grid-cols-2">
                  <span>
                    Browser reports{" "}
                    <code className="text-foreground font-mono">
                      {fileInfo.browser}
                    </code>
                  </span>
                  <span>
                    By extension{" "}
                    <code className="text-foreground font-mono">
                      {fileInfo.match?.type ?? "unknown"}
                    </code>
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">
              {results.length} type{results.length === 1 ? "" : "s"}
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto pt-0">
            <table className="w-full text-sm">
              <thead className="text-muted-foreground text-left text-xs">
                <tr className="border-b">
                  <th className="py-2 pr-4 font-normal">MIME type</th>
                  <th className="py-2 pr-4 font-normal">Extensions</th>
                  <th className="py-2 pr-4 font-normal">Description</th>
                  <th className="py-2 font-normal">Compress</th>
                </tr>
              </thead>
              <tbody>
                {results.map((m) => (
                  <tr
                    key={`${m.type}-${m.extensions.join()}`}
                    className="border-b last:border-b-0"
                  >
                    <td className="py-1.5 pr-4">
                      <span className="flex items-center gap-1">
                        <code className="font-mono text-xs break-all">
                          {m.type}
                        </code>
                        <CopyButton text={m.type} />
                      </span>
                    </td>
                    <td className="py-1.5 pr-4">
                      <div className="flex flex-wrap gap-1">
                        {m.extensions.map((e) => (
                          <Badge
                            key={e}
                            variant="outline"
                            className="font-mono font-normal"
                          >
                            .{e}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-1.5 pr-4">
                      {m.description}{" "}
                      <span className="text-muted-foreground text-xs">
                        · {m.category}
                      </span>
                    </td>
                    <td className="py-1.5 text-xs">
                      {m.compressible ? "gzip / br" : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
