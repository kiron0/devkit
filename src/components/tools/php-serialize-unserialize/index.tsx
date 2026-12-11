"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { phpSerialize, phpUnserialize } from "@/lib/tools/dev-tools-part2"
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
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"

const SAMPLE_PHP = `a:3:{s:4:"user";s:7:"kiron 🚀";s:5:"roles";a:2:{i:0;s:5:"admin";i:1;s:6:"editor";}s:6:"active";b:1;}`
const SAMPLE_JSON = `{
  "user": "kiron 🚀",
  "roles": ["admin", "editor"],
  "active": true
}`

export function PhpSerializeUnserialize() {
  const [direction, setDirection] = useState<"unserialize" | "serialize">(
    "unserialize"
  )
  const [input, setInput] = useState(() =>
    phpSerialize(JSON.parse(SAMPLE_JSON))
  )

  const result = useMemo(() => {
    if (!input.trim()) return { output: "", error: "" }
    try {
      if (direction === "unserialize") {
        const value = phpUnserialize(input)
        return { output: JSON.stringify(value, null, 2), error: "" }
      }
      const parsed = JSON.parse(input)
      return { output: phpSerialize(parsed), error: "" }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Conversion failed",
      }
    }
  }, [direction, input])

  const swap = () => {
    if (result.error || !result.output) return
    setDirection((d) => (d === "unserialize" ? "serialize" : "unserialize"))
    setInput(result.output)
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="PHP Serialize ⇄ Unserialize"
      description="Safely convert between PHP serialize() strings (with exact UTF-8 byte counts) and formatted JSON without eval or server execution"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={direction}
            onValueChange={(v) =>
              setDirection(v as "unserialize" | "serialize")
            }
          >
            <TabsList>
              <TabsTrigger value="unserialize">PHP → JSON</TabsTrigger>
              <TabsTrigger value="serialize">JSON → PHP</TabsTrigger>
            </TabsList>
          </Tabs>

          <Button variant="outline" onClick={swap} disabled={!result.output}>
            <ArrowLeftRight className="h-4 w-4" />
            Swap
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              setInput(
                direction === "unserialize"
                  ? phpSerialize(JSON.parse(SAMPLE_JSON))
                  : SAMPLE_JSON
              )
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
                {direction === "unserialize"
                  ? "Serialized PHP String"
                  : "JSON Input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="PHP Converter Input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={SAMPLE_PHP}
                className="min-h-[260px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  {direction === "unserialize"
                    ? "JSON Output"
                    : "Serialized PHP Output"}
                </CardTitle>
                <CopyButton text={result.output} />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {result.error ? (
                <div className="border-destructive/30 bg-destructive/10 text-destructive rounded-md border p-3 text-sm">
                  {result.error}
                </div>
              ) : (
                <Textarea
                  aria-label="PHP Converter Output"
                  readOnly
                  value={result.output}
                  className="min-h-[260px] font-mono text-sm"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
