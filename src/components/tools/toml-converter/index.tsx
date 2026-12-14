"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { parseYaml, serializeYaml } from "@/lib/tools/data-converters"
import { parseToml, stringifyToml } from "@/lib/tools/toml"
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
import { ArrowLeftRight, FileText, RotateCcw } from "@/components/icons"
import {
  CodeOutputCard,
  ErrorNote,
  WarningList,
} from "@/components/tools/shared/tool-panels"

type Format = "toml" | "json" | "yaml"

const SAMPLES: Record<Format, string> = {
  toml: `[package]
name = "devkit"
version = "0.4.2"
authors = ["Ana <ana@example.com>"]
edition = "2024"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
tokio = { version = "1", features = ["full"] }

[[bin]]
name = "server"
path = "src/main.rs"

[profile.release]
lto = true
opt-level = 3
`,
  json: `{
  "title": "Config",
  "server": { "host": "0.0.0.0", "port": 8080 },
  "features": ["auth", "billing"],
  "workers": [{ "name": "mail", "replicas": 2 }]
}`,
  yaml: `title: Config
server:
  host: 0.0.0.0
  port: 8080
features:
  - auth
  - billing`,
}

function parseInput(format: Format, text: string): unknown {
  if (format === "toml") return parseToml(text)
  if (format === "yaml") return parseYaml(text)
  return JSON.parse(text)
}

export function TomlConverter() {
  const [from, setFrom] = useState<Format>("toml")
  const [to, setTo] = useState<Format>("json")
  const [input, setInput] = useState(SAMPLES.toml)

  const { output, error, warnings } = useMemo(() => {
    if (!input.trim())
      return { output: "", error: "", warnings: [] as string[] }
    try {
      const value = parseInput(from, input)
      if (to === "toml") {
        const r = stringifyToml(value)
        return { output: r.output, error: "", warnings: r.warnings }
      }
      if (to === "yaml")
        return { output: serializeYaml(value) + "\n", error: "", warnings: [] }
      return {
        output: JSON.stringify(value, null, 2) + "\n",
        error: "",
        warnings: [],
      }
    } catch (err) {
      return {
        output: "",
        error: err instanceof Error ? err.message : "Conversion failed",
        warnings: [],
      }
    }
  }, [from, to, input])

  const swap = () => {
    setFrom(to)
    setTo(from)
    if (output) setInput(output)
  }

  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])
  const formatSelect = (
    id: string,
    value: Format,
    onChange: (f: Format) => void
  ) => (
    <Select value={value} onValueChange={(v) => onChange(v as Format)}>
      <SelectTrigger id={id} className="w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="toml">TOML</SelectItem>
        <SelectItem value="json">JSON</SelectItem>
        <SelectItem value="yaml">YAML</SelectItem>
      </SelectContent>
    </Select>
  )

  return (
    <ToolLayout
      title="TOML Converter"
      description="Convert TOML 1.0 to and from JSON and YAML with a strict parser that reports duplicate keys, redefined tables, and syntax errors by line and column"
    >
      <div className="space-y-6">
        <ToolControls className="items-center">
          <Label htmlFor="toml-from" className="text-sm">
            From
          </Label>
          {formatSelect("toml-from", from, setFrom)}
          <Button
            variant="outline"
            size="icon"
            onClick={swap}
            aria-label="Swap formats"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </Button>
          <Label htmlFor="toml-to" className="text-sm">
            To
          </Label>
          {formatSelect("toml-to", to, setTo)}
          <Button variant="outline" onClick={() => setInput(SAMPLES[from])}>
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
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {from.toUpperCase()} input
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label={`${from.toUpperCase()} input`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[360px] font-mono text-sm"
                spellCheck={false}
              />
              {error && <ErrorNote>{error}</ErrorNote>}
            </CardContent>
          </Card>
          <div className="min-w-0 space-y-3">
            <CodeOutputCard
              title={`${to.toUpperCase()} output`}
              code={from === to && !error ? input : output}
              language={to}
              filename={`converted.${to}`}
              minHeightClass="min-h-[360px]"
            />
            <WarningList items={warnings} />
          </div>
        </div>
        <p className="text-muted-foreground text-sm">
          TOML dates and times become strings in JSON and YAML. TOML has no
          null, so null values are dropped with a warning.
        </p>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
