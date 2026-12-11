"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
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
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { CopyButton, FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Download, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

type BadgeShape = "squircle" | "circle" | "square" | "hexagon"
type EmblemMotif = "none" | "spark" | "brackets" | "orbit" | "bolt"

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

function buildLogoSvg(opts: {
  text: string
  tagline: string
  shape: BadgeShape
  motif: EmblemMotif
  bgStart: string
  bgEnd: string
  fgColor: string
  size: number
  radius: number
  showRing: boolean
}): string {
  const s = opts.size
  const safeText = escapeXml((opts.text || "DK").slice(0, 6))
  const safeTag = escapeXml(opts.tagline.slice(0, 24))
  const hasGrad = opts.bgStart !== opts.bgEnd
  const fill = hasGrad ? "url(#logo-grad)" : escapeXml(opts.bgStart)
  const fg = escapeXml(opts.fgColor)
  const rx =
    opts.shape === "circle"
      ? s / 2
      : opts.shape === "squircle"
        ? Math.round((s * opts.radius) / 100)
        : 0

  const bgElement =
    opts.shape === "hexagon"
      ? `<polygon points="${s * 0.5},${s * 0.04} ${s * 0.92},${s * 0.27} ${s * 0.92},${s * 0.73} ${s * 0.5},${s * 0.96} ${s * 0.08},${s * 0.73} ${s * 0.08},${s * 0.27}" fill="${fill}"${opts.showRing ? ` stroke="${fg}" stroke-opacity="0.25" stroke-width="${Math.max(2, s * 0.025)}"` : ""}/>`
      : `<rect x="${s * 0.04}" y="${s * 0.04}" width="${s * 0.92}" height="${s * 0.92}" rx="${rx}" fill="${fill}"${opts.showRing ? ` stroke="${fg}" stroke-opacity="0.25" stroke-width="${Math.max(2, s * 0.025)}"` : ""}/>`

  let motifSvg = ""
  const cy = safeTag ? s * 0.34 : s * 0.36
  if (opts.motif === "spark") {
    motifSvg = `<path d="M${s * 0.5} ${cy - s * 0.14} L${s * 0.55} ${cy - s * 0.04} L${s * 0.65} ${cy} L${s * 0.55} ${cy + s * 0.04} L${s * 0.5} ${cy + s * 0.14} L${s * 0.45} ${cy + s * 0.04} L${s * 0.35} ${cy} L${s * 0.45} ${cy - s * 0.04} Z" fill="${fg}" opacity="0.9"/>`
  } else if (opts.motif === "brackets") {
    motifSvg = `<path d="M${s * 0.39} ${cy - s * 0.09} L${s * 0.31} ${cy} L${s * 0.39} ${cy + s * 0.09} M${s * 0.61} ${cy - s * 0.09} L${s * 0.69} ${cy} L${s * 0.61} ${cy + s * 0.09}" fill="none" stroke="${fg}" stroke-width="${Math.max(3, s * 0.035)}" stroke-linecap="round" stroke-linejoin="round"/>`
  } else if (opts.motif === "orbit") {
    motifSvg = `<circle cx="${s * 0.5}" cy="${cy}" r="${s * 0.11}" fill="none" stroke="${fg}" stroke-width="${Math.max(3, s * 0.03)}"/><circle cx="${s * 0.58}" cy="${cy - s * 0.08}" r="${s * 0.03}" fill="${fg}"/>`
  } else if (opts.motif === "bolt") {
    motifSvg = `<polygon points="${s * 0.52},${cy - s * 0.13} ${s * 0.41},${cy + s * 0.02} ${s * 0.5},${cy + s * 0.02} ${s * 0.47},${cy + s * 0.14} ${s * 0.59},${cy - s * 0.02} ${s * 0.5},${cy - s * 0.02}" fill="${fg}"/>`
  }

  const hasMotif = opts.motif !== "none"
  const textY = hasMotif ? (safeTag ? s * 0.62 : s * 0.68) : safeTag ? s * 0.48 : s * 0.54
  const fontSize = Math.round(
    s * (safeText.length <= 2 ? 0.32 : safeText.length <= 4 ? 0.22 : 0.16)
  )

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">`,
    hasGrad
      ? `  <defs><linearGradient id="logo-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${escapeXml(opts.bgStart)}"/><stop offset="100%" stop-color="${escapeXml(opts.bgEnd)}"/></linearGradient></defs>`
      : "",
    `  ${bgElement}`,
    motifSvg ? `  ${motifSvg}` : "",
    `  <text x="50%" y="${textY}" dominant-baseline="middle" text-anchor="middle" fill="${fg}" font-family="Inter, system-ui, sans-serif" font-weight="800" font-size="${fontSize}" letter-spacing="-0.03em">${safeText}</text>`,
    safeTag
      ? `  <text x="50%" y="${s * 0.81}" dominant-baseline="middle" text-anchor="middle" fill="${fg}" opacity="0.8" font-family="Inter, system-ui, sans-serif" font-weight="600" font-size="${Math.round(s * 0.07)}">${safeTag}</text>`
      : "",
    `</svg>`,
  ]
    .filter(Boolean)
    .join("\n")
}

export function LogoGenerator() {
  const [text, setText] = useState("DK")
  const [tagline, setTagline] = useState("DEVKIT")
  const [shape, setShape] = useState<BadgeShape>("squircle")
  const [motif, setMotif] = useState<EmblemMotif>("spark")
  const [bgStart, setBgStart] = useState("#2563eb")
  const [bgEnd, setBgEnd] = useState("#7c3aed")
  const [fgColor, setFgColor] = useState("#ffffff")
  const [size, setSize] = useState(256)
  const [radius, setRadius] = useState(22)
  const [showRing, setShowRing] = useState(true)

  const svgCode = useMemo(
    () =>
      buildLogoSvg({
        text,
        tagline,
        shape,
        motif,
        bgStart,
        bgEnd,
        fgColor,
        size,
        radius,
        showRing,
      }),
    [text, tagline, shape, motif, bgStart, bgEnd, fgColor, size, radius, showRing]
  )

  const svgDataUrl = useMemo(
    () =>
      `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgCode)}`,
    [svgCode]
  )

  const downloadSvg = () => {
    const blob = new Blob([svgCode], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${(text || "logo").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}.svg`
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadPng = async () => {
    const img = new Image()
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve()
      img.onerror = () => reject(new Error("SVG render failed"))
      img.src = svgDataUrl
    })
    const canvas = document.createElement("canvas")
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.drawImage(img, 0, 0, size, size)
    const a = document.createElement("a")
    a.href = canvas.toDataURL("image/png")
    a.download = `${(text || "logo").toLowerCase().replace(/[^a-z0-9-]+/g, "-")}-${size}px.png`
    a.click()
  }

  const resetDefaults = () => {
    setText("DK")
    setTagline("DEVKIT")
    setShape("squircle")
    setMotif("spark")
    setBgStart("#2563eb")
    setBgEnd("#7c3aed")
    setFgColor("#ffffff")
    setSize(256)
    setRadius(22)
    setShowRing(true)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Logo & SVG Badge Maker"
      description="Create crisp vector SVG logos and app badges with geometric frames, custom emblems, gradients, and SVG/PNG downloads"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button type="button" onClick={downloadSvg}>
            <Download className="h-4 w-4" />
            Download SVG
          </Button>
          <Button type="button" variant="outline" onClick={downloadPng}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
          <CopyButton text={svgCode} />
          <Button type="button" variant="outline" onClick={resetDefaults}>
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Logo Customization</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="logo-text">Monogram / Title</Label>
                  <Input
                    id="logo-text"
                    value={text}
                    maxLength={6}
                    onChange={(e) => setText(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="logo-tagline">Tagline (optional)</Label>
                  <Input
                    id="logo-tagline"
                    value={tagline}
                    maxLength={24}
                    onChange={(e) => setTagline(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="logo-shape">Frame Shape</Label>
                  <Select
                    value={shape}
                    onValueChange={(v) => setShape(v as BadgeShape)}
                  >
                    <SelectTrigger id="logo-shape">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="squircle">Rounded Squircle</SelectItem>
                      <SelectItem value="circle">Circle</SelectItem>
                      <SelectItem value="hexagon">Hexagon</SelectItem>
                      <SelectItem value="square">Square</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logo-motif">Emblem Icon</Label>
                  <Select
                    value={motif}
                    onValueChange={(v) => setMotif(v as EmblemMotif)}
                  >
                    <SelectTrigger id="logo-motif">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spark">Spark</SelectItem>
                      <SelectItem value="brackets">Code Brackets</SelectItem>
                      <SelectItem value="orbit">Orbit</SelectItem>
                      <SelectItem value="bolt">Bolt</SelectItem>
                      <SelectItem value="none">None</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="logo-start">Start Color</Label>
                  <Input
                    id="logo-start"
                    type="color"
                    value={bgStart}
                    onChange={(e) => setBgStart(e.target.value)}
                    className="h-9 cursor-pointer p-1"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="logo-end">End Color</Label>
                  <Input
                    id="logo-end"
                    type="color"
                    value={bgEnd}
                    onChange={(e) => setBgEnd(e.target.value)}
                    className="h-9 cursor-pointer p-1"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="logo-fg">Foreground</Label>
                  <Input
                    id="logo-fg"
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="h-9 cursor-pointer p-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Size: {size}px</Label>
                  <Slider
                    value={[size]}
                    min={64}
                    max={512}
                    step={32}
                    onValueChange={([v]) => setSize(v)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Radius: {radius}%</Label>
                  <Slider
                    value={[radius]}
                    min={0}
                    max={45}
                    step={1}
                    onValueChange={([v]) => setRadius(v)}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  id="logo-ring"
                  checked={showRing}
                  onCheckedChange={setShowRing}
                />
                <Label htmlFor="logo-ring">Subtle inner border ring</Label>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Live SVG Preview</CardTitle>
              </CardHeader>
              <CardContent className="flex min-h-[220px] items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={svgDataUrl}
                  alt="Generated SVG logo"
                  className="h-44 w-44 object-contain"
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">SVG Source</CardTitle>
                  <CopyButton text={svgCode} />
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <CodeHighlighter language="xml" className="max-h-[200px]">
                  {svgCode}
                </CodeHighlighter>
              </CardContent>
            </Card>
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
