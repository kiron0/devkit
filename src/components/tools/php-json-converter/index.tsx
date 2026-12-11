"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  jsonValueToPhp,
  parsePhpArrayToJson,
} from "@/lib/tools/data-converters"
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

const SAMPLE_JSON = `{
  "app": "DevKit",
  "port": 3000,
  "features": ["lint", "test"],
  "debug": false
}`

const SAMPLE_PHP = `[
    'app' => 'DevKit',
    'port' => 3000,
    'features' => ['lint', 'test'],
    'debug' => false,
]`

export function PhpJsonConverter() {
  const [direction, setDirection] = useState<"json-to-php" | "php-to-json">(
    "json-to-php"
  )
  const [input, setInput] = useState(SAMPLE_JSON)

  const { output, error } = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" }
    try {
      if (direction === "json-to-php") {
        const parsed = JSON.parse(input) as unknown
        return { output: jsonValueToPhp(parsed), error: "" }
      }
      const parsed = parsePhpArrayToJson(input)
      return { output: JSON.stringify(parsed, null, 2), error: "" }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Conversion failed",
      }
    }
  }, [input, direction])

  const swap = () => {
    setDirection((d) => (d === "json-to-php" ? "php-to-json" : "json-to-php"))
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="PHP ⇄ JSON Converter"
      description="Safely convert between JSON payloads and PHP array syntax ([...] or array(...)) completely client-side"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) =>
              setDirection(v as "json-to-php" | "php-to-json")
            }
          >
            <TabsList>
              <TabsTrigger value="json-to-php">JSON → PHP</TabsTrigger>
              <TabsTrigger value="php-to-json">PHP → JSON</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swap} disabled={!output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(direction === "json-to-php" ? SAMPLE_JSON : SAMPLE_PHP)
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
                {direction === "json-to-php" ? "JSON Input" : "PHP Array Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste JSON or PHP array..."
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "json-to-php"
                    ? "PHP Array Output"
                    : "JSON Output"}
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
                  language={direction === "json-to-php" ? "php" : "json"}
                  className="min-h-[260px]"
                >
                  {output}
                </CodeHighlighter>
              ) : (
                <div className="text-muted-foreground border-border flex min-h-[260px] items-center justify-center rounded-md border text-sm">
                  Output will appear here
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
