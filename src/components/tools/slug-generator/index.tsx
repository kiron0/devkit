"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { generateSlug } from "@/lib/tools/dev-tools"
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
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, Link2, RotateCcw } from "@/components/icons"

const SAMPLE_TITLES = `Café & Bakery: What's New in the City of Lights!
Building a Fast REST API in 2026
10 Tips for Clean TypeScript Code`

export function SlugGenerator() {
  const [input, setInput] = useState(SAMPLE_TITLES)
  const [separator, setSeparator] = useState<"-" | "_" | ".">("-")
  const [lowercase, setLowercase] = useState(true)
  const [removeStopWords, setRemoveStopWords] = useState(false)
  const [maxLength, setMaxLength] = useState(0)

  const output = useMemo(
    () =>
      generateSlug(input, {
        separator,
        lowercase,
        removeStopWords,
        maxLength,
      }),
    [input, separator, lowercase, removeStopWords, maxLength]
  )

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Slug Generator"
      description="Transliterate Unicode accents, remove punctuation or English stop words, and generate URL-safe slugs (supports bulk lines)"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="slug-sep" className="text-sm whitespace-nowrap">
              Separator
            </Label>
            <Select
              value={separator}
              onValueChange={(v) => setSeparator(v as "-" | "_" | ".")}
            >
              <SelectTrigger id="slug-sep" className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="-">Hyphen (-)</SelectItem>
                <SelectItem value="_">Underscore (_)</SelectItem>
                <SelectItem value=".">Dot (.)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="slug-max" className="text-sm whitespace-nowrap">
              Max Length
            </Label>
            <Input
              id="slug-max"
              type="number"
              min={0}
              max={200}
              value={maxLength}
              onChange={(e) => setMaxLength(Number(e.target.value) || 0)}
              className="w-[80px]"
            />
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="slug-lower"
              checked={lowercase}
              onCheckedChange={setLowercase}
            />
            <Label htmlFor="slug-lower" className="text-sm">
              Lowercase
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="slug-stop"
              checked={removeStopWords}
              onCheckedChange={setRemoveStopWords}
            />
            <Label htmlFor="slug-stop" className="text-sm">
              Remove Stop Words
            </Label>
          </div>

          <Button variant="outline" onClick={() => setInput(SAMPLE_TITLES)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setInput("")}
            disabled={!input}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Link2 className="h-5 w-5" />
                Titles / Headings (one per line)
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Titles Input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Enter titles or phrases..."
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Generated Slugs</CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Generated Slugs"
                readOnly
                value={output}
                className="min-h-[240px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
