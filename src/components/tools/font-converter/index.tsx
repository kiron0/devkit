"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildMinimalSampleTtf,
  convertSfntToWoff,
  convertWoffToSfnt,
  parseFontBinary,
} from "@/lib/tools/font-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { ArrowLeftRight, Download, Upload } from "@/components/icons"

function triggerFontDownload(filename: string, bytes: Uint8Array) {
  const copy = new Uint8Array(bytes.length)
  copy.set(bytes)
  const blob = new Blob([copy.buffer], { type: "font/woff" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function FontConverter() {
  const [sourceName, setSourceName] = useState("DevKitSans-Regular.ttf")
  const [sourceBytes, setSourceBytes] = useState<Uint8Array>(() =>
    buildMinimalSampleTtf("DevKit Sans")
  )
  const [targetFormat, setTargetFormat] = useState<"woff" | "ttf">("woff")
  const [convertedBytes, setConvertedBytes] = useState<Uint8Array | null>(() =>
    convertSfntToWoff(buildMinimalSampleTtf("DevKit Sans"))
  )
  const [error, setError] = useState("")

  const sourceMeta = useMemo(() => parseFontBinary(sourceBytes), [sourceBytes])
  const outputMeta = useMemo(
    () => (convertedBytes ? parseFontBinary(convertedBytes) : null),
    [convertedBytes]
  )

  const handleUpload = async (file?: File) => {
    if (!file) return
    const buf = new Uint8Array(await file.arrayBuffer())
    setSourceName(file.name)
    setSourceBytes(buf)
    setError("")
    const meta = parseFontBinary(buf)
    if (meta.format === "WOFF") {
      setTargetFormat("ttf")
    } else if (meta.format === "TTF" || meta.format === "OTF") {
      setTargetFormat("woff")
    }
    setConvertedBytes(null)
  }

  const handleConvert = () => {
    setError("")
    try {
      if (targetFormat === "woff") {
        if (sourceMeta.format !== "TTF" && sourceMeta.format !== "OTF") {
          throw new Error("Source must be TTF or OTF to wrap into WOFF")
        }
        setConvertedBytes(convertSfntToWoff(sourceBytes))
      } else {
        if (sourceMeta.format !== "WOFF") {
          throw new Error("Source must be WOFF to unwrap into TTF/OTF")
        }
        setConvertedBytes(convertWoffToSfnt(sourceBytes))
      }
    } catch (err) {
      setConvertedBytes(null)
      setError(err instanceof Error ? err.message : "Conversion failed")
    }
  }

  const features = getCommonFeatures(["PRIVACY", "REAL_TIME"])

  return (
    <ToolLayout
      title="Font Converter"
      description="Convert SFNT (TTF/OTF) fonts to WOFF containers and unwrap uncompressed WOFF binaries back to SFNT completely offline"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Upload Font (.ttf / .otf / .woff)</span>
            <input
              type="file"
              accept=".ttf,.otf,.woff"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>

          <Button
            size="sm"
            variant={targetFormat === "woff" ? "secondary" : "outline"}
            onClick={() => setTargetFormat("woff")}
          >
            To WOFF
          </Button>
          <Button
            size="sm"
            variant={targetFormat === "ttf" ? "secondary" : "outline"}
            onClick={() => setTargetFormat("ttf")}
          >
            To TTF/OTF
          </Button>

          <Button onClick={handleConvert}>
            <ArrowLeftRight className="h-4 w-4" />
            Convert Font
          </Button>
        </ToolControls>

        {error && (
          <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Source Font</CardTitle>
                <Badge variant="outline" data-testid="fc-src-badge">
                  {sourceMeta.format} · {sourceBytes.length} B
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-2 pt-0 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Filename</span>
                <span className="font-mono">{sourceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Family</span>
                <span className="font-mono">
                  {sourceMeta.names.family || "-"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tables</span>
                <span className="font-mono">{sourceMeta.numTables}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Converted Output</CardTitle>
                {outputMeta && (
                  <Badge variant="secondary" data-testid="fc-out-badge">
                    {outputMeta.format} · {convertedBytes?.length ?? 0} B
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0 text-sm">
              {convertedBytes && outputMeta ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Detected Container
                    </span>
                    <span className="font-mono font-medium">
                      {outputMeta.format}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Preserved Family
                    </span>
                    <span className="font-mono">
                      {outputMeta.names.family || "-"}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() =>
                      triggerFontDownload(
                        `converted.${targetFormat}`,
                        convertedBytes
                      )
                    }
                  >
                    <Download className="h-4 w-4" />
                    Download .{targetFormat}
                  </Button>
                </>
              ) : (
                <div className="text-muted-foreground">
                  Click &quot;Convert Font&quot; to produce the target binary
                  container.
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
