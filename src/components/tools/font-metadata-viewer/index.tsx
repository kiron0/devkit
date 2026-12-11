"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildMinimalSampleTtf,
  parseFontBinary,
  type ParsedFontMetadata,
} from "@/lib/tools/font-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, Info, Upload } from "@/components/icons"

export function FontMetadataViewer() {
  const [fileName, setFileName] = useState("DevKitSans-Regular.ttf")
  const [meta, setMeta] = useState<ParsedFontMetadata>(() =>
    parseFontBinary(buildMinimalSampleTtf("DevKit Sans"))
  )

  const handleUpload = async (file?: File) => {
    if (!file) return
    const buf = new Uint8Array(await file.arrayBuffer())
    setFileName(file.name)
    setMeta(parseFontBinary(buf))
  }

  const features = getCommonFeatures(["PRIVACY", "REAL_TIME"])

  return (
    <ToolLayout
      title="Font Metadata Viewer"
      description="Inspect OpenType/TrueType/WOFF binary headers, name tables, unitsPerEm, glyph counts, and SFNT table directories locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <label className="border-border bg-card hover:bg-accent inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3 py-1.5 text-sm font-medium">
            <Upload className="h-4 w-4" />
            <span>Upload Font (.ttf / .otf / .woff)</span>
            <input
              type="file"
              accept=".ttf,.otf,.woff,.woff2"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>

          <Button
            variant="outline"
            onClick={() => {
              setFileName("DevKitSans-Regular.ttf")
              setMeta(parseFontBinary(buildMinimalSampleTtf("DevKit Sans")))
            }}
          >
            <FileText className="h-4 w-4" />
            Load Sample TTF
          </Button>
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Info className="h-5 w-5" />
                {fileName}
              </CardTitle>
              <Badge variant={meta.valid ? "secondary" : "destructive"}>
                {meta.valid
                  ? `${meta.format} · ${meta.byteLength} B`
                  : "Invalid Font"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {meta.valid ? (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="bg-muted/40 space-y-2 rounded-lg border p-4 text-sm">
                  {[
                    {
                      label: "Family",
                      value: meta.names.family || "(unknown)",
                    },
                    {
                      label: "Subfamily",
                      value: meta.names.subfamily || "Regular",
                    },
                    { label: "Full Name", value: meta.names.fullName || "-" },
                    {
                      label: "PostScript Name",
                      value: meta.names.postScriptName || "-",
                    },
                    { label: "Version", value: meta.names.version || "-" },
                    {
                      label: "Units Per Em",
                      value: meta.unitsPerEm ? String(meta.unitsPerEm) : "-",
                    },
                    {
                      label: "Glyph Count",
                      value: meta.numGlyphs ? String(meta.numGlyphs) : "-",
                    },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between gap-3">
                      <span className="text-muted-foreground">{r.label}</span>
                      <span className="font-mono font-medium">{r.value}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">
                    SFNT Tables ({meta.numTables})
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {meta.tables.map((t) => (
                      <div
                        key={t.tag}
                        className="flex items-center justify-between rounded border px-3 py-1.5 font-mono text-xs"
                      >
                        <span className="font-semibold">{t.tag}</span>
                        <span className="text-muted-foreground">
                          {t.length} B
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                {meta.error}
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
