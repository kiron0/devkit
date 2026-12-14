"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { serializeYaml } from "@/lib/tools/data-converters"
import {
  entriesToDotenv,
  envExample,
  envToObject,
  objectToDotenv,
  parseDotenv,
} from "@/lib/tools/web-generators"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"
import {
  CodeOutputCard,
  ErrorNote,
  WarningList,
} from "@/components/tools/shared/tool-panels"

type Mode = "env" | "json"
type Output = "json" | "yaml" | "example" | "normalized" | "docker"

const SAMPLE_ENV = `# App
NODE_ENV=production
PORT=3000
export DATABASE_URL="postgres://app:s3cret@db:5432/app?sslmode=require"
API_KEY='sk_live_abc123' # rotate quarterly
GREETING="Hello\\nWorld"
EMPTY_VALUE=
PORT=8080`

const SAMPLE_JSON = `{
  "nodeEnv": "production",
  "port": 3000,
  "database": { "url": "postgres://localhost/app", "pool": 10 },
  "features": ["auth", "billing"]
}`

const OUTPUTS: Array<{ id: Output; label: string }> = [
  { id: "json", label: "JSON" },
  { id: "yaml", label: "YAML" },
  { id: "example", label: ".env.example" },
  { id: "normalized", label: "Normalized .env" },
  { id: "docker", label: "docker -e" },
]

export function EnvConverter() {
  const [mode, setMode] = useState<Mode>("env")
  const [input, setInput] = useState(SAMPLE_ENV)
  const [output, setOutput] = useState<Output>("json")

  const parsedEnv = useMemo(
    () => (mode === "env" ? parseDotenv(input) : null),
    [mode, input]
  )

  const result = useMemo(() => {
    if (mode === "json") {
      if (!input.trim()) return { code: "", error: "", language: "bash" }
      try {
        return {
          code: objectToDotenv(JSON.parse(input)),
          error: "",
          language: "bash",
        }
      } catch (err) {
        return {
          code: "",
          error: err instanceof Error ? err.message : "Invalid JSON",
          language: "bash",
        }
      }
    }
    const entries = parsedEnv?.entries ?? []
    switch (output) {
      case "json":
        return {
          code: JSON.stringify(envToObject(entries), null, 2) + "\n",
          error: "",
          language: "json",
        }
      case "yaml":
        return {
          code: entries.length
            ? serializeYaml(envToObject(entries)) + "\n"
            : "",
          error: "",
          language: "yaml",
        }
      case "example":
        return { code: envExample(entries), error: "", language: "bash" }
      case "normalized":
        return { code: entriesToDotenv(entries), error: "", language: "bash" }
      case "docker":
        return {
          code: entries
            .map((e) => `-e ${e.key}=${JSON.stringify(e.value)}`)
            .join(" \\\n  "),
          error: "",
          language: "bash",
        }
    }
  }, [mode, input, output, parsedEnv])

  const issues =
    parsedEnv?.issues.map((i) => `Line ${i.line}: ${i.message}`) ?? []
  const features = getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])

  return (
    <ToolLayout
      title=".env Converter & Linter"
      description="Convert .env files to JSON, YAML, .env.example, and docker -e flags, flag duplicate, empty, and invalid keys, or flatten JSON into environment variables"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs
            value={mode}
            onValueChange={(v) => {
              setMode(v as Mode)
              setInput(v === "env" ? SAMPLE_ENV : SAMPLE_JSON)
            }}
          >
            <TabsList>
              <TabsTrigger value="env">.env → other</TabsTrigger>
              <TabsTrigger value="json">JSON → .env</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button
            variant="outline"
            onClick={() => setInput(mode === "env" ? SAMPLE_ENV : SAMPLE_JSON)}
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
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">
                {mode === "env" ? ".env input" : "JSON input"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label={mode === "env" ? ".env input" : "JSON input"}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[320px] font-mono text-sm"
                spellCheck={false}
              />
              {result.error && <ErrorNote>{result.error}</ErrorNote>}
              <WarningList items={issues} />
              {mode === "json" && (
                <p className="text-muted-foreground text-xs">
                  Nested keys join with __, arrays become JSON strings.
                </p>
              )}
            </CardContent>
          </Card>
          <div className="min-w-0 space-y-3">
            {mode === "env" && (
              <Tabs
                value={output}
                onValueChange={(v) => setOutput(v as Output)}
              >
                <TabsList className="flex-wrap">
                  {OUTPUTS.map((o) => (
                    <TabsTrigger key={o.id} value={o.id}>
                      {o.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            )}
            <CodeOutputCard
              title={
                mode === "json"
                  ? ".env output"
                  : (OUTPUTS.find((o) => o.id === output)?.label ?? "Output")
              }
              code={result.code}
              language={result.language}
              filename={
                mode === "json" || output === "normalized"
                  ? ".env"
                  : output === "example"
                    ? ".env.example"
                    : output === "yaml"
                      ? "env.yaml"
                      : output === "json"
                        ? "env.json"
                        : "docker-env.txt"
              }
              minHeightClass="min-h-[320px]"
            />
          </div>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
