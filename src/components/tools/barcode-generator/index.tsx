"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  barcodeToSvg,
  encodeBarcode,
  type BarcodeFormat,
} from "@/lib/tools/barcode"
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
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Download } from "@/components/icons"
import { downloadText, ErrorNote } from "@/components/tools/shared/tool-panels"

const FORMATS: Array<{
  id: BarcodeFormat
  label: string
  sample: string
  hint: string
  checkOption?: string
}> = [
  {
    id: "code128",
    label: "Code 128",
    sample: "DEVKIT-2026-0042",
    hint: "Any ASCII text; shipping labels and inventory",
  },
  {
    id: "ean13",
    label: "EAN-13",
    sample: "400638133393",
    hint: "12 digits (check digit added) or 13 digits",
  },
  {
    id: "upca",
    label: "UPC-A",
    sample: "03600029145",
    hint: "11 digits (check digit added) or 12 digits",
  },
  {
    id: "ean8",
    label: "EAN-8",
    sample: "9638507",
    hint: "7 digits (check digit added) or 8 digits",
  },
  {
    id: "code39",
    label: "Code 39",
    sample: "PART-7781",
    hint: "0–9, A–Z, space and - . $ / + %",
    checkOption: "Add mod-43 check character",
  },
  {
    id: "itf",
    label: "ITF (Interleaved 2 of 5)",
    sample: "1540014128876",
    hint: "Digits; padded to even length",
    checkOption: "Add mod-10 check digit (ITF-14)",
  },
]

export function BarcodeGenerator() {
  const [format, setFormat] = useState<BarcodeFormat>("code128")
  const [text, setText] = useState(FORMATS[0].sample)
  const [withCheck, setWithCheck] = useState(false)
  const [moduleWidth, setModuleWidth] = useState(2)
  const [height, setHeight] = useState(90)
  const [showText, setShowText] = useState(true)
  const [fg, setFg] = useState("#000000")
  const [bg, setBg] = useState("#ffffff")

  const meta = FORMATS.find((f) => f.id === format)!

  const result = useMemo(() => {
    try {
      const r = encodeBarcode(format, text, withCheck)
      return {
        r,
        svg: barcodeToSvg(r, {
          moduleWidth,
          height,
          showText,
          foreground: fg,
          background: bg,
        }),
        error: "",
      }
    } catch (err) {
      return {
        r: null,
        svg: "",
        error: err instanceof Error ? err.message : "Cannot encode",
      }
    }
  }, [format, text, withCheck, moduleWidth, height, showText, fg, bg])

  const downloadPng = () => {
    if (!result.svg) return
    const img = new Image()
    const url = URL.createObjectURL(
      new Blob([result.svg], { type: "image/svg+xml" })
    )
    img.onload = () => {
      const scale = 2
      const canvas = document.createElement("canvas")
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      const ctx = canvas.getContext("2d")
      if (!ctx) return
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      canvas.toBlob((blob) => {
        if (!blob) return
        const a = document.createElement("a")
        a.href = URL.createObjectURL(blob)
        a.download = `barcode-${format}.png`
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 0)
      }, "image/png")
    }
    img.src = url
  }

  const features = getCommonFeatures(["REAL_TIME", "EXPORT", "PRIVACY"])

  return (
    <ToolLayout
      title="Barcode Generator"
      description="Create Code 128, EAN-13, UPC-A, EAN-8, Code 39, and ITF barcodes with automatic check digits, then download crisp SVG or PNG files"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <div className="space-y-1.5">
                <Label htmlFor="bc-format">Symbology</Label>
                <Select
                  value={format}
                  onValueChange={(v) => {
                    const f = v as BarcodeFormat
                    setFormat(f)
                    setText(FORMATS.find((x) => x.id === f)!.sample)
                    setWithCheck(false)
                  }}
                >
                  <SelectTrigger id="bc-format">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FORMATS.map((f) => (
                      <SelectItem key={f.id} value={f.id}>
                        {f.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bc-text">Data</Label>
                <Input
                  id="bc-text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="font-mono"
                  spellCheck={false}
                />
                <p className="text-muted-foreground text-xs">{meta.hint}</p>
              </div>
              {meta.checkOption && (
                <div className="flex items-center gap-2">
                  <Switch
                    id="bc-check"
                    checked={withCheck}
                    onCheckedChange={setWithCheck}
                  />
                  <Label htmlFor="bc-check">{meta.checkOption}</Label>
                </div>
              )}
              <div className="space-y-2 border-t pt-4">
                <div className="flex items-center justify-between text-sm">
                  <Label htmlFor="bc-mw">Bar width</Label>
                  <span className="font-mono text-xs">{moduleWidth}px</span>
                </div>
                <Slider
                  id="bc-mw"
                  value={[moduleWidth]}
                  min={1}
                  max={5}
                  step={1}
                  onValueChange={([v]) => setModuleWidth(v)}
                />
                <div className="flex items-center justify-between text-sm">
                  <Label htmlFor="bc-h">Height</Label>
                  <span className="font-mono text-xs">{height}px</span>
                </div>
                <Slider
                  id="bc-h"
                  value={[height]}
                  min={30}
                  max={200}
                  step={5}
                  onValueChange={([v]) => setHeight(v)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    id="bc-text-toggle"
                    checked={showText}
                    onCheckedChange={setShowText}
                  />
                  <Label htmlFor="bc-text-toggle">Human-readable text</Label>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  Bars
                  <input
                    type="color"
                    value={fg}
                    onChange={(e) => setFg(e.target.value)}
                    className="h-7 w-9 rounded border"
                    aria-label="Bar color"
                  />
                </label>
                <label className="flex items-center gap-2 text-sm">
                  Background
                  <input
                    type="color"
                    value={bg}
                    onChange={(e) => setBg(e.target.value)}
                    className="h-7 w-9 rounded border"
                    aria-label="Background color"
                  />
                </label>
              </div>
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Preview</CardTitle>
                <div className="flex gap-2">
                  {result.r?.checkDigit && (
                    <Badge variant="outline">check {result.r.checkDigit}</Badge>
                  )}
                  {result.r && (
                    <Badge variant="outline">
                      {result.r.modules.length} modules
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {result.error ? (
                <ErrorNote>{result.error}</ErrorNote>
              ) : (
                <div
                  className="flex min-h-[180px] items-center justify-center overflow-x-auto rounded-md border bg-white p-4 [&_svg]:h-auto [&_svg]:max-w-full"
                  role="img"
                  aria-label={`${meta.label} barcode for ${result.r?.text}`}
                  dangerouslySetInnerHTML={{ __html: result.svg }}
                />
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  disabled={!result.svg}
                  onClick={() =>
                    downloadText(
                      `barcode-${format}.svg`,
                      result.svg,
                      "image/svg+xml"
                    )
                  }
                >
                  <Download className="h-4 w-4" />
                  SVG
                </Button>
                <Button
                  variant="outline"
                  disabled={!result.svg}
                  onClick={downloadPng}
                >
                  <Download className="h-4 w-4" />
                  PNG
                </Button>
                <CopyButton text={result.svg} showText title="Copy SVG" />
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
