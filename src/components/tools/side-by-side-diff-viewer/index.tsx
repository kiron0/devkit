"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { computeLineDiff } from "@/lib/tools/data-viewers"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_LEFT = `name: devkit
port: 3000
debug: true`

const SAMPLE_RIGHT = `name: devkit
port: 8080
logging: verbose
debug: true`

export function SideBySideDiffViewer() {
  const [left, setLeft] = useState(SAMPLE_LEFT)
  const [right, setRight] = useState(SAMPLE_RIGHT)
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false)
  const [ignoreCase, setIgnoreCase] = useState(false)

  const diff = useMemo(
    () => computeLineDiff(left, right, { ignoreWhitespace, ignoreCase }),
    [left, right, ignoreWhitespace, ignoreCase]
  )

  const swapSides = () => {
    setLeft(right)
    setRight(left)
  }

  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="Side-by-Side Diff Viewer"
      description="Compare two text or code blocks line-by-line using LCS diffing with added, removed, and unchanged highlights"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Switch
              id="diff-ws"
              checked={ignoreWhitespace}
              onCheckedChange={setIgnoreWhitespace}
            />
            <Label htmlFor="diff-ws" className="text-sm">
              Ignore Whitespace
            </Label>
          </div>

          <div className="flex items-center gap-2">
            <Switch
              id="diff-case"
              checked={ignoreCase}
              onCheckedChange={setIgnoreCase}
            />
            <Label htmlFor="diff-case" className="text-sm">
              Ignore Case
            </Label>
          </div>

          <Button variant="outline" onClick={swapSides}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap Sides
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setLeft(SAMPLE_LEFT)
              setRight(SAMPLE_RIGHT)
            }}
          >
            <FileText className="h-4 w-4" />
            Sample
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setLeft("")
              setRight("")
            }}
          >
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>

          <div className="ml-auto flex gap-2">
            <Badge
              variant="outline"
              className="font-mono text-xs text-emerald-600"
            >
              +{diff.added} added
            </Badge>
            <Badge variant="outline" className="font-mono text-xs text-red-600">
              -{diff.removed} removed
            </Badge>
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Original (Left)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Original left text"
                value={left}
                onChange={(e) => setLeft(e.target.value)}
                className="min-h-[160px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Modified (Right)</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Modified right text"
                value={right}
                onChange={(e) => setRight(e.target.value)}
                className="min-h-[160px] font-mono text-sm"
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Diff Result</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[420px] overflow-auto pt-0">
            <div className="border-border divide-y rounded-lg border font-mono text-xs">
              {diff.rows.map((row, idx) => (
                <div key={idx} className="grid grid-cols-2 divide-x">
                  <div
                    className={cn(
                      "flex min-w-0 gap-2 px-3 py-1.5 whitespace-pre-wrap",
                      row.type === "removed" &&
                        "bg-red-500/15 text-red-700 dark:text-red-300"
                    )}
                  >
                    <span className="text-muted-foreground w-6 shrink-0 select-none">
                      {row.leftLine ?? ""}
                    </span>
                    <span className="min-w-0 break-all">{row.leftText}</span>
                  </div>
                  <div
                    className={cn(
                      "flex min-w-0 gap-2 px-3 py-1.5 whitespace-pre-wrap",
                      row.type === "added" &&
                        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                    )}
                  >
                    <span className="text-muted-foreground w-6 shrink-0 select-none">
                      {row.rightLine ?? ""}
                    </span>
                    <span className="min-w-0 break-all">{row.rightText}</span>
                  </div>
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
