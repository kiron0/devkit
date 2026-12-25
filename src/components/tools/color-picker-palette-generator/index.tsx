"use client"

import { useMemo, useState } from "react"
import { colorUtils } from "@/utils/colors"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateScale50to950, parseHexFlexible } from "@/lib/tools/color-lab"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ColorPicker } from "@/components/ui/color-picker"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { Star, Trash2 } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

export function ColorPickerPaletteGenerator() {
  const [hexInput, setHexInput] = useState("#2563eb")
  const [tokenName, setTokenName] = useState("brand")
  const [favorites, setFavorites] = useState<string[]>(["#2563eb", "#0f172a"])

  const parsed = parseHexFlexible(hexInput)
  const validHex = parsed?.hex6 ?? "#2563eb"
  const rgb = parsed ?? { r: 37, g: 99, b: 235 }
  const hsl = colorUtils.rgbToHsl(rgb.r, rgb.g, rgb.b)
  const scale = useMemo(() => generateScale50to950(validHex), [validHex])

  const cssVars = `:root {\n${scale
    .map((s) => `  --${tokenName || "color"}-${s.step}: ${s.hex};`)
    .join("\n")}\n}`

  const addFavorite = () => {
    if (!favorites.includes(validHex)) {
      setFavorites((prev) => [validHex, ...prev])
    }
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Color Picker & Palette Generator"
      description="Pick any color to inspect RGB/HSL channels, generate a 50–950 tint/shade ramp, export CSS variables, and bookmark favorites"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Base Color & Favorites</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cp-picker" className="text-xs">
                    Picker
                  </Label>
                  <ColorPicker
                    id="cp-picker"
                    aria-label="HEX color picker"
                    value={validHex}
                    onChange={setHexInput}
                    showHexLabel={false}
                    className="h-10"
                  />
                </div>
                <div className="flex-1 space-y-1.5">
                  <Label htmlFor="cp-hex" className="text-xs">
                    HEX Code
                  </Label>
                  <Input
                    id="cp-hex"
                    value={hexInput}
                    onChange={(e) => setHexInput(e.target.value)}
                    className="font-mono"
                    placeholder="#2563eb"
                  />
                </div>
                <div className="w-32 space-y-1.5">
                  <Label htmlFor="cp-token" className="text-xs">
                    Token Prefix
                  </Label>
                  <Input
                    id="cp-token"
                    value={tokenName}
                    onChange={(e) => setTokenName(e.target.value)}
                    className="font-mono"
                  />
                </div>
                <Button type="button" variant="outline" onClick={addFavorite}>
                  <Star className="h-4 w-4" />
                  Save Favorite
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="bg-secondary/30 rounded-md border p-2.5">
                  <div className="text-muted-foreground text-xs">HEX</div>
                  <div className="font-mono font-semibold">{validHex}</div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-2.5">
                  <div className="text-muted-foreground text-xs">RGB</div>
                  <div className="font-mono font-semibold">
                    {rgb.r}, {rgb.g}, {rgb.b}
                  </div>
                </div>
                <div className="bg-secondary/30 rounded-md border p-2.5">
                  <div className="text-muted-foreground text-xs">HSL</div>
                  <div className="font-mono font-semibold">
                    {hsl.h}°, {hsl.s}%, {hsl.l}%
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-muted-foreground text-xs font-medium">
                  Saved Favorites ({favorites.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {favorites.map((fav) => (
                    <div
                      key={fav}
                      className="border-border bg-secondary/20 flex items-center gap-1.5 rounded-md border px-2 py-1"
                    >
                      <Button
                        variant="bare"
                        size="bare"
                        type="button"
                        onClick={() => setHexInput(fav)}
                        className="flex items-center gap-1.5 font-mono text-xs"
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-sm border"
                          style={{ backgroundColor: fav }}
                        />
                        {fav}
                      </Button>
                      <Button
                        variant="bare"
                        size="bare"
                        type="button"
                        aria-label={`Remove ${fav}`}
                        onClick={() =>
                          setFavorites((prev) => prev.filter((c) => c !== fav))
                        }
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">CSS Variables Export</CardTitle>
                <CopyButton text={cssVars} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter language="css">{cssVars}</CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Shade Scale (50 – 950)</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-11">
            {scale.map((item) => (
              <div
                key={item.step}
                className="border-border overflow-hidden rounded-lg border"
              >
                <div
                  className="h-14 w-full"
                  style={{ backgroundColor: item.hex }}
                />
                <div className="bg-card flex items-center justify-between px-2 py-1.5">
                  <div>
                    <div className="text-xs font-semibold">{item.step}</div>
                    <div className="text-muted-foreground font-mono text-[0.6875rem]">
                      {item.hex}
                    </div>
                  </div>
                  <CopyButton text={item.hex} size="sm" variant="ghost" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
