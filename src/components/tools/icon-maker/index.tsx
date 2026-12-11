"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildIcnsBinary,
  buildIcoBinary,
  buildMonogramSvg,
} from "@/lib/tools/image-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Download, Layers } from "@/components/icons"

const TARGET_SIZES = [16, 32, 48, 64, 128, 256, 512] as const

function triggerDownload(filename: string, bytes: Uint8Array, mime: string) {
  const copy = new Uint8Array(bytes.length)
  copy.set(bytes)
  const blob = new Blob([copy.buffer], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function IconMaker() {
  const [label, setLabel] = useState("APP")
  const [bgStart, setBgStart] = useState("#0f172a")
  const [bgEnd, setBgEnd] = useState("#4f46e5")
  const [fg, setFg] = useState("#ffffff")
  const [shape, setShape] = useState<"square" | "rounded" | "circle">("rounded")
  const [lastExportInfo, setLastExportInfo] = useState("")

  const svg512 = useMemo(
    () =>
      buildMonogramSvg({ text: label, bgStart, bgEnd, fg, shape, size: 512 }),
    [label, bgStart, bgEnd, fg, shape]
  )

  const icoBytes = useMemo(() => {
    const svgBytes = new TextEncoder().encode(svg512)
    return buildIcoBinary([
      { width: 16, height: 16, pngBytes: svgBytes },
      { width: 32, height: 32, pngBytes: svgBytes },
      { width: 48, height: 48, pngBytes: svgBytes },
    ])
  }, [svg512])

  const icnsBytes = useMemo(() => {
    const svgBytes = new TextEncoder().encode(svg512)
    return buildIcnsBinary([
      { osType: "icp4", pngBytes: svgBytes },
      { osType: "ic07", pngBytes: svgBytes },
      { osType: "ic08", pngBytes: svgBytes },
    ])
  }, [svg512])

  const previewUrl = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(svg512)}`,
    [svg512]
  )

  const features = getCommonFeatures(["PRIVACY", "REAL_TIME", "COPY_READY"])

  return (
    <ToolLayout
      title="Icon Maker (ICO/ICNS & Favicon)"
      description="Build multi-resolution desktop Windows (.ico), macOS (.icns), and scalable SVG app icon packs locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="im-text" className="text-sm whitespace-nowrap">
              Monogram
            </Label>
            <Input
              id="im-text"
              maxLength={3}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-[80px] font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="im-shape" className="text-sm whitespace-nowrap">
              Shape
            </Label>
            <Select
              value={shape}
              onValueChange={(v) =>
                setShape(v as "square" | "rounded" | "circle")
              }
            >
              <SelectTrigger id="im-shape" className="w-[125px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rounded">Squircle</SelectItem>
                <SelectItem value="circle">Circle</SelectItem>
                <SelectItem value="square">Square</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={() => {
              triggerDownload("app.ico", icoBytes, "image/x-icon")
              setLastExportInfo(`Generated app.ico (${icoBytes.length} bytes)`)
            }}
          >
            <Download className="h-4 w-4" />
            Export .ICO
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              triggerDownload("app.icns", icnsBytes, "image/icns")
              setLastExportInfo(
                `Generated app.icns (${icnsBytes.length} bytes)`
              )
            }}
          >
            <Download className="h-4 w-4" />
            Export .ICNS
          </Button>
          <CopyButton text={svg512} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Layers className="h-5 w-5" />
                Multi-Size Icon Grid
              </CardTitle>
              <div className="flex gap-2">
                <Badge variant="outline">ICO: {icoBytes.length} B</Badge>
                <Badge variant="outline">ICNS: {icnsBytes.length} B</Badge>
                {lastExportInfo && (
                  <Badge variant="secondary">{lastExportInfo}</Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-3 gap-3 sm:max-w-md">
              <div className="space-y-1">
                <Label htmlFor="im-bg1">Gradient Start</Label>
                <Input
                  id="im-bg1"
                  type="color"
                  value={bgStart}
                  onChange={(e) => setBgStart(e.target.value)}
                  className="h-9 p-1"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="im-bg2">Gradient End</Label>
                <Input
                  id="im-bg2"
                  type="color"
                  value={bgEnd}
                  onChange={(e) => setBgEnd(e.target.value)}
                  className="h-9 p-1"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="im-fg">Foreground</Label>
                <Input
                  id="im-fg"
                  type="color"
                  value={fg}
                  onChange={(e) => setFg(e.target.value)}
                  className="h-9 p-1"
                />
              </div>
            </div>

            <div className="bg-muted/30 flex flex-wrap items-end gap-5 rounded-lg border p-5">
              {TARGET_SIZES.map((sz) => (
                <div key={sz} className="flex flex-col items-center gap-1.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewUrl}
                    alt={`App icon ${sz}px`}
                    width={Math.min(sz, 128)}
                    height={Math.min(sz, 128)}
                  />
                  <span className="text-muted-foreground font-mono text-xs">
                    {sz}px
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
