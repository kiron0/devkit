"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { countCodeLines, type CodeLanguageMode } from "@/lib/tools/dev-tools"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Code2, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_CODE = `// Calculate item total safely
export function calcTotal(prices: number[]): number {
  /* Sum positive numbers
     while skipping invalid values */
  return prices
    .filter((n) => n > 0)
    .reduce((acc, n) => acc + n, 0)
}
`

export function CodeLineCounter() {
  const [source, setSource] = useState(SAMPLE_CODE)
  const [language, setLanguage] = useState<CodeLanguageMode>("javascript")

  const report = useMemo(
    () => countCodeLines(source, language),
    [source, language]
  )
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY"])

  return (
    <ToolLayout
      title="Code Line Counter"
      description="Count total, executable code, blank, and comment lines plus comment density across JS/TS, Python, HTML, CSS, and SQL"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="clc-lang" className="text-sm whitespace-nowrap">
              Comment Syntax
            </Label>
            <Select
              value={language}
              onValueChange={(v) => setLanguage(v as CodeLanguageMode)}
            >
              <SelectTrigger id="clc-lang" className="w-[175px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="javascript">JS / TS / C-style</SelectItem>
                <SelectItem value="python">
                  Python (# &amp; &quot;&quot;&quot;)
                </SelectItem>
                <SelectItem value="html">HTML / XML</SelectItem>
                <SelectItem value="css">CSS / SCSS</SelectItem>
                <SelectItem value="sql">SQL (-- & /* */)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button variant="outline" onClick={() => setSource(SAMPLE_CODE)}>
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => setSource("")}
            disabled={!source}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { label: "Total Lines", value: report.totalLines },
            { label: "Code Lines", value: report.codeLines },
            { label: "Comment Lines", value: report.commentLines },
            { label: "Blank Lines", value: report.blankLines },
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">
                  {stat.label}
                </div>
                <div
                  data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, "-")}`}
                  className="mt-1 font-mono text-2xl font-semibold"
                >
                  {stat.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Code2 className="h-5 w-5" />
                Source Code
              </CardTitle>
              <div className="text-muted-foreground flex gap-4 text-xs">
                <span>Comment density: {report.commentRatio}%</span>
                <span>Longest line: {report.longestLine} chars</span>
                <span>Characters: {report.characters}</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              aria-label="Source Code"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="Paste source code to count SLOC, comments, and blank lines..."
              className="min-h-[260px] font-mono text-sm"
            />
          </CardContent>
        </Card>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
