"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  ASCII_FONTS,
  renderAsciiArt,
  type AsciiFontId,
} from "@/lib/tools/ascii-fonts"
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
import { FileText, RotateCcw } from "@/components/icons"

export function AsciiArtTextGenerator() {
  const [text, setText] = useState("DEVKIT")
  const [font, setFont] = useState<AsciiFontId>("standard")

  const art = useMemo(() => renderAsciiArt(text, font), [text, font])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="ASCII Art Text Generator"
      description="Transform plain text into monospaced ASCII banner headings across Block, Banner, Slant, and Mini styles"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="ascii-font" className="text-sm whitespace-nowrap">
              Font Style
            </Label>
            <Select
              value={font}
              onValueChange={(v) => setFont(v as AsciiFontId)}
            >
              <SelectTrigger id="ascii-font" className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASCII_FONTS.map((f) => (
                  <SelectItem key={f.id} value={f.id}>
                    {f.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" onClick={() => setText("HELLO 2026!")}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setText("")}
            disabled={!text}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
          <CopyButton text={art} />
        </ToolControls>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Text Input</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type letters, numbers, or punctuation..."
              className="font-mono"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">ASCII Banner Preview</CardTitle>
              <CopyButton text={art} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {art ? (
              <pre
                data-testid="ascii-art-output"
                className="bg-secondary/30 overflow-x-auto rounded-lg border p-4 font-mono text-xs leading-tight whitespace-pre"
              >
                {art}
              </pre>
            ) : (
              <div className="text-muted-foreground border-border flex min-h-[120px] items-center justify-center rounded-lg border text-sm">
                Enter text above to generate ASCII art
              </div>
            )}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
