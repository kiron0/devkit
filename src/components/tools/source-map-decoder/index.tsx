"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  originalPosition,
  parseSourceMap,
  parseStackTrace,
  type SourceMapData,
} from "@/lib/tools/source-map"
import { cn } from "@/lib/utils"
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
import { FileText, RotateCcw } from "@/components/icons"
import {
  EmptyOutput,
  errorMessage,
  ErrorNote,
  FileButton,
} from "@/components/tools/shared/tool-panels"

interface LoadedMap {
  name: string
  data: SourceMapData
}

const SAMPLE_SOURCE = `interface Item {
  price: number
  quantity: number
}

function lineTotal(item: Item) {
  if (item.quantity < 0) {
    throw new Error("Bad quantity")
  }
  return item.price * item.quantity
}

export function cartTotal(items: Item[]) {
  let total = 0
  for (const item of items) total += lineTotal(item)
  return total
}

console.log(cartTotal([{ price: 5, quantity: -1 }]))
`

const SAMPLE_MAP = JSON.stringify({
  version: 3,
  file: "app.min.js",
  sources: ["src/cart.ts"],
  sourcesContent: [SAMPLE_SOURCE],
  names: ["exports", "lineTotal", "item", "cartTotal", "items", "total"],
  mappings:
    "A,mFAKA,SAASC,EAAUC,EAAY,CAC7B,GAAIA,EAAK,SAAW,EAClB,MAAU,MAAM,cAAc,EAEhC,OAAOA,EAAK,MAAQA,EAAK,QAC3B,CAEA,SAAgBC,EAAUC,EAAe,CACvC,IAAIC,EAAQ,EACZ,IAAK,IAAMH,KAAQE,EAAOC,GAASJ,EAAUC,CAAI,EACjD,OAAOG,CACT,C,OAEA,QAAQ,IAAIF,EAAU,CAAC,CAAE,MAAO,EAAG,SAAU,EAAG,CAAC,CAAC,CAAC,E",
})

const SAMPLE_TRACE = `Error: Bad quantity
    at t (https://shop.example.com/app.min.js:1:120)
    at n (https://shop.example.com/app.min.js:1:208)
    at https://shop.example.com/app.min.js:1:241`

function baseName(path: string): string {
  return path.split(/[?#]/)[0].split("/").pop() ?? path
}

function pickMap(maps: LoadedMap[], file: string): LoadedMap | undefined {
  const name = baseName(file)
  return (
    maps.find(
      (map) =>
        name &&
        (map.name.replace(/\.map$/, "") === name ||
          baseName(map.data.file) === name)
    ) ?? (maps.length === 1 ? maps[0] : undefined)
  )
}

export function SourceMapDecoder() {
  const [maps, setMaps] = useState<LoadedMap[]>([])
  const [trace, setTrace] = useState("")
  const [error, setError] = useState("")

  const addFiles = async (files: File[]) => {
    const loaded: LoadedMap[] = []
    const problems: string[] = []
    for (const file of files) {
      try {
        loaded.push({
          name: file.name,
          data: parseSourceMap(await file.text()),
        })
      } catch (err) {
        problems.push(`${file.name}: ${errorMessage(err, "could not be read")}`)
      }
    }
    setMaps((current) => [
      ...current.filter((map) => !loaded.some((l) => l.name === map.name)),
      ...loaded,
    ])
    setError(problems.join(". "))
  }

  const frames = useMemo(
    () =>
      parseStackTrace(trace).map((frame) => {
        const map = pickMap(maps, frame.file)
        return {
          frame,
          position: map
            ? originalPosition(map.data, frame.line, frame.column)
            : null,
        }
      }),
    [trace, maps]
  )

  const decoded = frames
    .map(({ frame, position }) =>
      position
        ? `    at ${position.name ?? frame.functionName ?? "(anonymous)"} (${position.source}:${position.line}:${position.column})`
        : `    at ${frame.functionName ?? "(anonymous)"} (${frame.file}:${frame.line}:${frame.column})`
    )
    .join("\n")

  return (
    <ToolLayout
      title="Source Map Decoder"
      description="Paste a minified stack trace and add its .map files to see the original file, line, name and code for every frame"
    >
      <div className="space-y-6">
        <ToolControls>
          <FileButton
            label="Add source map files"
            accept=".map,.json,.js,.css"
            multiple
            onFiles={(files) => void addFiles(files)}
          >
            Add .map Files
          </FileButton>
          <Button
            variant="outline"
            onClick={() => {
              setMaps([
                { name: "app.min.js.map", data: parseSourceMap(SAMPLE_MAP) },
              ])
              setTrace(SAMPLE_TRACE)
              setError("")
            }}
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            disabled={!maps.length && !trace}
            onClick={() => {
              setMaps([])
              setTrace("")
              setError("")
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        {error && <ErrorNote>{error}</ErrorNote>}
        {maps.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {maps.map((map) => (
              <Badge key={map.name} variant="outline" className="font-mono">
                {map.name} · {map.data.sources.length}{" "}
                {map.data.sources.length === 1 ? "source" : "sources"}
              </Badge>
            ))}
          </div>
        )}

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Stack trace</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              aria-label="Minified stack trace"
              value={trace}
              onChange={(e) => setTrace(e.target.value)}
              placeholder={
                "Error: Bad quantity\n    at t (https://example.com/app.min.js:1:92)\n\nOr just a position: 1:92"
              }
              className="min-h-[150px] font-mono text-xs"
              spellCheck={false}
            />
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-lg">Original positions</CardTitle>
              <CopyButton text={decoded} title="Copy decoded stack trace" />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {frames.length === 0 ? (
              <EmptyOutput>
                {trace.trim()
                  ? "No line:column positions were found in this text"
                  : "Paste a stack trace, or load the sample"}
              </EmptyOutput>
            ) : (
              <ol className="space-y-4">
                {frames.map(({ frame, position }, i) => (
                  <li key={i} className="min-w-0 rounded-md border">
                    <div className="space-y-1 p-3 text-sm">
                      {position ? (
                        <p className="font-mono text-xs font-medium break-all">
                          {position.source}:{position.line}:{position.column}
                          {position.name && (
                            <span className="text-muted-foreground font-normal">
                              {" "}
                              in {position.name}
                            </span>
                          )}
                        </p>
                      ) : (
                        <p className="text-muted-foreground text-xs">
                          {maps.length
                            ? "No mapping for this frame"
                            : "Add the .map file for this frame"}
                        </p>
                      )}
                      <p className="text-muted-foreground font-mono text-xs break-all">
                        {frame.raw}
                      </p>
                    </div>
                    {position && position.snippet.length > 0 && (
                      <pre className="overflow-x-auto border-t py-2 font-mono text-xs leading-5">
                        {position.snippet.map((row) => (
                          <div
                            key={row.line}
                            className={cn(
                              "flex gap-4 px-3",
                              row.isTarget && "bg-amber-500/15"
                            )}
                          >
                            <span className="text-muted-foreground w-8 shrink-0 text-right select-none">
                              {row.line}
                            </span>
                            <code>{row.text || " "}</code>
                          </div>
                        ))}
                      </pre>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "FILE_SUPPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
