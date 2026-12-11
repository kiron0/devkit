"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parseYaml, serializeYaml } from "@/lib/tools/data-converters"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import {
  AlertCircle,
  ArrowLeftRight,
  FileText,
  RotateCcw,
} from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const SAMPLE_YAML = `app: devkit
version: 2
enabled: true
tags:
  - tools
  - web
server:
  port: 3000`

const SAMPLE_JSON = `{
  "app": "devkit",
  "version": 2,
  "enabled": true,
  "tags": ["tools", "web"],
  "server": { "port": 3000 }
}`

export function YamlJsonConverter() {
  const [direction, setDirection] = useState<"yaml-to-json" | "json-to-yaml">(
    "yaml-to-json"
  )
  const [input, setInput] = useState(SAMPLE_YAML)

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" }
    try {
      if (direction === "yaml-to-json") {
        const parsed = parseYaml(input)
        return { output: JSON.stringify(parsed, null, 2), error: "" }
      }
      const parsed = JSON.parse(input) as unknown
      return { output: serializeYaml(parsed), error: "" }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Conversion failed",
      }
    }
  }, [input, direction])

  const swapDirection = () => {
    setDirection((d) =>
      d === "yaml-to-json" ? "json-to-yaml" : "yaml-to-json"
    )
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="YAML to JSON Converter"
      description="Bidirectionally convert YAML configuration documents and formatted JSON with nested mappings, arrays, and inline collections"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) =>
              setDirection(v as "yaml-to-json" | "json-to-yaml")
            }
          >
            <TabsList>
              <TabsTrigger value="yaml-to-json">YAML → JSON</TabsTrigger>
              <TabsTrigger value="json-to-yaml">JSON → YAML</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swapDirection} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(direction === "yaml-to-json" ? SAMPLE_YAML : SAMPLE_JSON)
            }
          >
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
              <CardTitle className="text-lg">
                {direction === "yaml-to-json" ? "YAML Input" : "JSON Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste YAML or JSON..."
                className="min-h-[280px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "yaml-to-json" ? "JSON Output" : "YAML Output"}
                </CardTitle>
                <CopyButton text={output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {error ? (
                <div className="border-destructive/40 bg-destructive/10 text-destructive flex items-center gap-2 rounded-md border p-3 text-sm">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              ) : output ? (
                <CodeHighlighter
                  language={direction === "yaml-to-json" ? "json" : "yaml"}
                  className="min-h-[280px]"
                >
                  {output}
                </CodeHighlighter>
              ) : (
                <div className="text-muted-foreground border-border flex min-h-[280px] items-center justify-center rounded-md border text-sm">
                  Converted output will appear here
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
