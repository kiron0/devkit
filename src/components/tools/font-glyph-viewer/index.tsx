"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  getGlyphsInBlock,
  UNICODE_BLOCKS,
  type GlyphInfo,
} from "@/lib/tools/font-tools"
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
import { Search } from "@/components/icons"

export function FontGlyphViewer() {
  const [blockId, setBlockId] = useState("arrows")
  const [query, setQuery] = useState("")
  const [selected, setSelected] = useState<GlyphInfo | null>(null)

  const glyphs = useMemo(
    () => getGlyphsInBlock(blockId, query),
    [blockId, query]
  )

  const activeGlyph =
    selected && glyphs.some((g) => g.codePoint === selected.codePoint)
      ? selected
      : (glyphs[0] ?? null)

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Font Glyph Viewer"
      description="Explore Unicode glyph blocks, inspect codepoints, and copy raw characters, HTML entities, CSS content escapes, and JS sequences"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Label htmlFor="fgv-block" className="text-sm whitespace-nowrap">
              Unicode Block
            </Label>
            <Select value={blockId} onValueChange={setBlockId}>
              <SelectTrigger id="fgv-block" className="w-[215px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UNICODE_BLOCKS.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="relative flex min-w-[180px] flex-1 items-center">
            <Search className="text-muted-foreground pointer-events-none absolute left-2.5 h-4 w-4" />
            <Input
              aria-label="Filter glyphs"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search char or hex (e.g. 2192)..."
              className="pl-8 font-mono text-sm"
            />
          </div>

          <Badge variant="outline">{glyphs.length} glyphs</Badge>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-8">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Character Grid</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {glyphs.length === 0 ? (
                <div className="text-muted-foreground rounded-md border border-dashed p-6 text-center text-sm">
                  No glyphs match &quot;{query}&quot;.
                </div>
              ) : (
                <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-10">
                  {glyphs.map((g) => (
                    <Button
                      variant="bare"
                      size="bare"
                      key={g.codePoint}
                      type="button"
                      onClick={() => setSelected(g)}
                      aria-label={`Select glyph ${g.unicode}`}
                      className={`flex h-12 flex-col items-center justify-center rounded-lg border text-lg transition-colors ${
                        activeGlyph?.codePoint === g.codePoint
                          ? "border-primary bg-primary/10 font-semibold"
                          : "hover:bg-muted/60"
                      }`}
                    >
                      <span>{g.char}</span>
                      <span className="text-muted-foreground font-mono text-[0.6875rem]">
                        {g.hex}
                      </span>
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-4">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Selected Glyph</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              {activeGlyph ? (
                <>
                  <div
                    data-testid="glyph-inspector-char"
                    className="bg-muted/30 flex h-24 items-center justify-center rounded-xl border text-5xl"
                  >
                    {activeGlyph.char}
                  </div>
                  <div className="space-y-2 text-sm">
                    {[
                      { label: "Glyph", value: activeGlyph.char },
                      { label: "Unicode", value: activeGlyph.unicode },
                      { label: "HTML Entity", value: activeGlyph.htmlEntity },
                      { label: "CSS Escape", value: activeGlyph.cssEscape },
                      { label: "JS Escape", value: activeGlyph.jsEscape },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 rounded border px-3 py-1.5"
                      >
                        <span className="text-muted-foreground text-xs">
                          {row.label}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-medium">
                            {row.value}
                          </span>
                          <CopyButton text={row.value} />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
