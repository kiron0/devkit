"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  generateGo,
  generateJsonSchema,
  generatePython,
  generateZod,
  inferJsonType,
  type PythonStyle,
} from "@/lib/tools/schema-infer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { FileText, RotateCcw } from "@/components/icons"
import {
  CodeOutputCard,
  ErrorNote,
} from "@/components/tools/shared/tool-panels"

type Target = "zod" | "go" | "pydantic" | "dataclass" | "jsonschema"

const TARGETS: Array<{
  id: Target
  label: string
  language: string
  ext: string
}> = [
  { id: "zod", label: "Zod", language: "typescript", ext: "ts" },
  { id: "go", label: "Go", language: "go", ext: "go" },
  { id: "pydantic", label: "Pydantic", language: "python", ext: "py" },
  { id: "dataclass", label: "Dataclass", language: "python", ext: "py" },
  {
    id: "jsonschema",
    label: "JSON Schema",
    language: "json",
    ext: "schema.json",
  },
]

const SAMPLE = `{
  "id": "7d0f6c1e-3b8a-4a8e-9f0e-0c5a2f1b9d77",
  "email": "ana@example.com",
  "createdAt": "2026-03-01T09:30:00Z",
  "active": true,
  "score": 9.5,
  "profile": { "displayName": "Ana", "avatarUrl": "https://example.com/a.png", "bio": null },
  "orders": [
    { "orderId": 1001, "total": 49.9, "items": ["sku-1", "sku-2"] },
    { "orderId": 1002, "total": 12, "items": [], "coupon": "SPRING" }
  ]
}`

export function JsonToSchemaCode() {
  const [input, setInput] = useState(SAMPLE)
  const [target, setTarget] = useState<Target>("zod")
  const [rootName, setRootName] = useState("User")

  const { code, error } = useMemo(() => {
    if (!input.trim()) return { code: "", error: "" }
    let parsed: unknown
    try {
      parsed = JSON.parse(input)
    } catch (err) {
      return {
        code: "",
        error: err instanceof Error ? err.message : "Invalid JSON",
      }
    }
    const name = rootName.trim() || "Root"
    const root = inferJsonType(parsed, name)
    switch (target) {
      case "zod":
        return { code: generateZod(root, name), error: "" }
      case "go":
        return { code: generateGo(root, name), error: "" }
      case "jsonschema":
        return { code: generateJsonSchema(root, name), error: "" }
      default:
        return {
          code: generatePython(root, target as PythonStyle, name),
          error: "",
        }
    }
  }, [input, target, rootName])

  const meta = TARGETS.find((t) => t.id === target)!
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="JSON to Zod, Go, Python & JSON Schema"
      description="Infer types from sample JSON, merging array items into optional and nullable fields, and emit Zod schemas, Go structs, Pydantic models, dataclasses, or JSON Schema"
    >
      <div className="space-y-6">
        <ToolControls>
          <Tabs value={target} onValueChange={(v) => setTarget(v as Target)}>
            <TabsList className="flex-wrap">
              {TARGETS.map((t) => (
                <TabsTrigger key={t.id} value={t.id}>
                  {t.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button variant="outline" onClick={() => setInput(SAMPLE)}>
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <CardTitle className="text-lg">Sample JSON</CardTitle>
                <div className="flex items-center gap-2">
                  <Label
                    htmlFor="schema-root"
                    className="text-muted-foreground text-sm"
                  >
                    Root type
                  </Label>
                  <Input
                    id="schema-root"
                    value={rootName}
                    onChange={(e) => setRootName(e.target.value)}
                    className="h-8 w-36 font-mono text-sm"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pt-0">
              <Textarea
                aria-label="Sample JSON"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="min-h-[360px] font-mono text-sm"
                spellCheck={false}
              />
              {error && <ErrorNote>{error}</ErrorNote>}
            </CardContent>
          </Card>
          <CodeOutputCard
            title={`${meta.label} output`}
            code={code}
            language={meta.language}
            filename={`${(rootName.trim() || "root").toLowerCase()}.${meta.ext}`}
            minHeightClass="min-h-[360px]"
          />
        </div>
        {target === "dataclass" && (
          <p className="text-muted-foreground text-sm">
            Dataclasses have no field aliases, so keys are converted to
            snake_case. Map them yourself or use Pydantic when key names must
            round-trip.
          </p>
        )}

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
