"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { buildCodePreviewSvg } from "@/lib/tools/design-tools"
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
import { Textarea } from "@/components/ui/textarea"
import { Slider } from "@/components/ui/slider"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Download } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_SNIPPET = `export function greet(name: string) {
  return \`Hello, \${name}!\`
}`

const FRAME_THEMES: Record<
  string,
  { label: string; bg: string; cardBg: string; textColor: string }
> = {
  slate: {
    label: "Graphite Slate",
    bg: "#1e293b",
    cardBg: "#0f172a",
    textColor: "#e2e8f0",
  },
  ocean: {
    label: "Deep Cobalt",
    bg: "#1d4ed8",
    cardBg: "#0b1220",
    textColor: "#f8fafc",
  },
  forest: {
    label: "Muted Emerald",
    bg: "#047857",
    cardBg: "#051914",
    textColor: "#ecfdf5",
  },
}

export function CodePreviewMaker() {
  const [code, setCode] = useState(SAMPLE_SNIPPET)
  const [language, setLanguage] = useState("typescript")
  const [title, setTitle] = useState("greet.ts")
  const [themeId, setThemeId] = useState("slate")
  const [padding, setPadding] = useState(32)

  const theme = FRAME_THEMES[themeId] ?? FRAME_THEMES.slate

  const svgMarkup = useMemo(
    () =>
      buildCodePreviewSvg({
        code,
        title,
        background: theme.bg,
        cardBg: theme.cardBg,
        textColor: theme.textColor,
        padding,
      }),
    [code, title, theme, padding]
  )

  const downloadSvg = () => {
    const blob = new Blob([svgMarkup], { type: "image/svg+xml" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `${title || "code-preview"}.svg`
    link.click()
    URL.revokeObjectURL(url)
  }

  const features = getCommonFeatures(["CUSTOMIZABLE", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Code Preview Maker"
      description="Frame syntax-highlighted code snippets with customizable window chrome, background themes, padding, and instant SVG export"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="cpm-lang" className="text-sm whitespace-nowrap">
              Language
            </Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="cpm-lang" className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="typescript">TypeScript</SelectItem>
                <SelectItem value="javascript">JavaScript</SelectItem>
                <SelectItem value="python">Python</SelectItem>
                <SelectItem value="css">CSS</SelectItem>
                <SelectItem value="json">JSON</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="cpm-theme" className="text-sm whitespace-nowrap">
              Theme
            </Label>
            <Select value={themeId} onValueChange={setThemeId}>
              <SelectTrigger id="cpm-theme" className="w-[160px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FRAME_THEMES).map(([id, t]) => (
                  <SelectItem key={id} value={id}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="cpm-title" className="text-sm whitespace-nowrap">
              Filename
            </Label>
            <Input
              id="cpm-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-36 font-mono text-xs"
            />
          </div>

          <div className="flex items-center gap-3">
            <Label htmlFor="cpm-pad" className="text-sm whitespace-nowrap">
              Padding ({padding}px)
            </Label>
            <Slider
              id="cpm-pad"
              aria-label="Padding"
              min={16}
              max={64}
              step={2}
              value={[padding]}
              onValueChange={([v]) => setPadding(v)}
              className="w-28"
            />
          </div>

          <Button onClick={downloadSvg}>
            <Download className="h-4 w-4" />
            Export SVG
          </Button>
          <CopyButton text={svgMarkup} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Source Code</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Paste code to render inside preview card..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Framed Preview</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div
                data-testid="code-frame-preview"
                style={{ backgroundColor: theme.bg, padding: `${padding}px` }}
                className="overflow-x-auto rounded-lg"
              >
                <div
                  style={{ backgroundColor: theme.cardBg }}
                  className="overflow-hidden rounded-xl border border-white/10"
                >
                  <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                    <div className="flex gap-1.5">
                      <span className="h-3 w-3 rounded-full bg-red-500" />
                      <span className="h-3 w-3 rounded-full bg-amber-400" />
                      <span className="h-3 w-3 rounded-full bg-emerald-500" />
                    </div>
                    <span className="font-mono text-xs text-slate-400">
                      {title}
                    </span>
                    <span className="w-10" />
                  </div>
                  <div className="p-2">
                    <CodeHighlighter language={language}>
                      {code}
                    </CodeHighlighter>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
