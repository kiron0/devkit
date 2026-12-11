"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  buildFaviconHtmlTags,
  buildIcoBinary,
  buildMonogramSvg,
  buildWebManifest,
} from "@/lib/tools/image-tools"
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
import { Download } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

function downloadBinary(filename: string, data: Uint8Array, mime: string) {
  const copy = new Uint8Array(data.length)
  copy.set(data)
  const blob = new Blob([copy.buffer], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function FaviconGenerator() {
  const [text, setText] = useState("DK")
  const [appName, setAppName] = useState("DevKit App")
  const [bgStart, setBgStart] = useState("#18181b")
  const [bgEnd, setBgEnd] = useState("#2563eb")
  const [fg, setFg] = useState("#ffffff")
  const [shape, setShape] = useState<"square" | "rounded" | "circle">("rounded")

  const svgMarkup = useMemo(
    () => buildMonogramSvg({ text, bgStart, bgEnd, fg, shape, size: 512 }),
    [text, bgStart, bgEnd, fg, shape]
  )
  const svgDataUrl = useMemo(
    () => `data:image/svg+xml;utf8,${encodeURIComponent(svgMarkup)}`,
    [svgMarkup]
  )
  const htmlTags = useMemo(() => buildFaviconHtmlTags(appName), [appName])
  const manifest = useMemo(
    () =>
      buildWebManifest({
        name: appName,
        themeColor: bgStart,
        bgColor: bgStart,
      }),
    [appName, bgStart]
  )

  const handleDownloadIco = () => {
    const svgBytes = new TextEncoder().encode(svgMarkup)
    const ico = buildIcoBinary([{ width: 32, height: 32, pngBytes: svgBytes }])
    downloadBinary("favicon.ico", ico, "image/x-icon")
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Favicon Generator"
      description="Create crisp SVG monogram favicons, multi-size previews, site.webmanifest, and link tags locally"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="fav-text" className="text-sm whitespace-nowrap">
              Monogram
            </Label>
            <Input
              id="fav-text"
              maxLength={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-[75px] font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fav-shape" className="text-sm whitespace-nowrap">
              Shape
            </Label>
            <Select
              value={shape}
              onValueChange={(v) =>
                setShape(v as "square" | "rounded" | "circle")
              }
            >
              <SelectTrigger id="fav-shape" className="w-[125px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rounded">Rounded</SelectItem>
                <SelectItem value="circle">Circle</SelectItem>
                <SelectItem value="square">Square</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="fav-app" className="text-sm whitespace-nowrap">
              App Name
            </Label>
            <Input
              id="fav-app"
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              className="w-[140px]"
            />
          </div>

          <Button onClick={handleDownloadIco}>
            <Download className="h-4 w-4" />
            Download .ico
          </Button>
          <CopyButton text={svgMarkup} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Colors & Size Previews</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="fav-bg1">Start Color</Label>
                  <Input
                    id="fav-bg1"
                    type="color"
                    value={bgStart}
                    onChange={(e) => setBgStart(e.target.value)}
                    className="h-9 p-1"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fav-bg2">End Color</Label>
                  <Input
                    id="fav-bg2"
                    type="color"
                    value={bgEnd}
                    onChange={(e) => setBgEnd(e.target.value)}
                    className="h-9 p-1"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="fav-fg">Text Color</Label>
                  <Input
                    id="fav-fg"
                    type="color"
                    value={fg}
                    onChange={(e) => setFg(e.target.value)}
                    className="h-9 p-1"
                  />
                </div>
              </div>

              <div className="bg-muted/30 flex flex-wrap items-end gap-6 rounded-lg border p-4">
                {[16, 32, 64, 128].map((sz) => (
                  <div key={sz} className="flex flex-col items-center gap-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={svgDataUrl}
                      alt={`Favicon ${sz}px`}
                      width={sz}
                      height={sz}
                    />
                    <span className="text-muted-foreground font-mono text-xs">
                      {sz}×{sz}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">HTML Head & Manifest</CardTitle>
                <CopyButton text={htmlTags} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <CodeHighlighter language="html">{htmlTags}</CodeHighlighter>
              <CodeHighlighter language="json">{manifest}</CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
