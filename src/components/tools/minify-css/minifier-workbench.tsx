"use client"

import { useMemo, useState, type ReactNode } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import type { MinifyResult } from "@/lib/tools/code-optimizers"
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
import { AlertCircle, FileText, RotateCcw } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

interface MinifierWorkbenchProps {
  title: string
  description: string
  language: string
  sample: string
  placeholder: string
  runMinify: (input: string) => MinifyResult
  extraControls?: ReactNode
}

export function MinifierWorkbench({
  title,
  description,
  language,
  sample,
  placeholder,
  runMinify,
  extraControls,
}: MinifierWorkbenchProps) {
  const [input, setInput] = useState(sample)

  const result = useMemo(() => runMinify(input), [input, runMinify])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout title={title} description={description}>
      <div className="space-y-6">
        <ToolControls>
          {extraControls}
          <Button variant="outline" onClick={() => setInput(sample)}>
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
          <div className="ml-auto flex flex-wrap gap-2">
            <Badge variant="outline" className="font-mono text-xs">
              Original: {result.originalBytes} B
            </Badge>
            <Badge variant="outline" className="font-mono text-xs">
              Minified: {result.minifiedBytes} B
            </Badge>
            <Badge variant="secondary" className="font-mono text-xs">
              Saved: {result.savedPercent}%
            </Badge>
          </div>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Source Input</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={placeholder}
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Minified Output</CardTitle>
                <CopyButton text={result.output} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              {result.error ? (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border p-3 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{result.error}</span>
                </div>
              ) : result.output ? (
                <CodeHighlighter language={language} className="min-h-[280px]">
                  {result.output}
                </CodeHighlighter>
              ) : (
                <div className="text-muted-foreground border-border flex min-h-[280px] items-center justify-center rounded-md border text-sm">
                  Minified code will appear here
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
