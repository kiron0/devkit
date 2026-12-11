"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { analyzeLinesAndSpaces } from "@/lib/tools/text-metrics"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"

const SAMPLE_LINES = `function greet(name: string) {
  const message = "Hello, " + name;

  return message;
}
\treturn greet("DevKit");`

export function LineSpaceCounter() {
  const [text, setText] = useState("")

  const stats = useMemo(() => analyzeLinesAndSpaces(text), [text])
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "COPY_READY"])

  return (
    <ToolLayout
      title="Line & Space Counter"
      description="Count total lines, non-empty and blank lines, spaces, tabs, whitespace characters, and line length metrics"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setText(SAMPLE_LINES)}>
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
          <CopyButton
            text={`Lines: ${stats.totalLines}\nNon-empty: ${stats.nonEmptyLines}\nBlank: ${stats.blankLines}\nSpaces: ${stats.spaces}\nTabs: ${stats.tabs}`}
          />
        </ToolControls>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: "Total Lines", value: stats.totalLines },
            { label: "Non-Empty", value: stats.nonEmptyLines },
            { label: "Blank Lines", value: stats.blankLines },
            { label: "Spaces", value: stats.spaces },
            { label: "Tabs", value: stats.tabs },
            { label: "Max Line Len", value: stats.maxLineLength },
          ].map((item) => (
            <Card key={item.label}>
              <CardContent className="p-4">
                <div className="text-muted-foreground text-xs">
                  {item.label}
                </div>
                <div className="mt-1 font-mono text-2xl font-semibold">
                  {item.value}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Text Input</CardTitle>
                <Badge variant="outline" className="font-mono text-xs">
                  Indent: {stats.dominantIndent}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste code or text to inspect line counts, blank lines, and indentation..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Whitespace Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Whitespace</span>
                <span className="font-mono font-medium">
                  {stats.totalWhitespace}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Newlines</span>
                <span className="font-mono font-medium">{stats.newlines}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Average Line Length
                </span>
                <span className="font-mono font-medium">
                  {stats.averageLineLength.toFixed(1)} chars
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Space-Indented Lines
                </span>
                <span className="font-mono font-medium">
                  {stats.spaceIndentedLines}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Tab-Indented Lines
                </span>
                <span className="font-mono font-medium">
                  {stats.tabIndentedLines}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
