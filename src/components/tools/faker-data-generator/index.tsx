"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  generateFakeDataset,
  type FakerFieldConfig,
  type FakerFieldType,
  type FakerOutputFormat,
} from "@/lib/tools/dev-tools"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { Plus, RefreshCw, Trash2 } from "@/components/icons"
import { CodeHighlighter } from "@/components/tools/markdown/code-highlighter"

const DEFAULT_FIELDS: FakerFieldConfig[] = [
  { id: "1", name: "id", type: "uuid" },
  { id: "2", name: "fullName", type: "fullName" },
  { id: "3", name: "email", type: "email" },
  { id: "4", name: "role", type: "role" },
  { id: "5", name: "active", type: "boolean" },
]

const FIELD_TYPES: Array<{ value: FakerFieldType; label: string }> = [
  { value: "uuid", label: "UUID v4" },
  { value: "fullName", label: "Full Name" },
  { value: "email", label: "Email" },
  { value: "company", label: "Company" },
  { value: "role", label: "Job Role" },
  { value: "city", label: "City" },
  { value: "price", label: "Price (Number)" },
  { value: "boolean", label: "Boolean" },
  { value: "isoDate", label: "ISO Date" },
  { value: "slug", label: "Slug" },
]

export function FakerDataGenerator() {
  const [fields, setFields] = useState<FakerFieldConfig[]>(DEFAULT_FIELDS)
  const [count, setCount] = useState(5)
  const [format, setFormat] = useState<FakerOutputFormat>("json")
  const [seed, setSeed] = useState(42)

  const output = useMemo(
    () => generateFakeDataset(fields, count, format, seed),
    [fields, count, format, seed]
  )

  const addField = () => {
    setFields((prev) => [
      ...prev,
      {
        id: String(Date.now()),
        name: `field_${prev.length + 1}`,
        type: "city",
      },
    ])
  }

  const updateField = (
    id: string,
    patch: Partial<Pick<FakerFieldConfig, "name" | "type">>
  ) => {
    setFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)))
  }

  const removeField = (id: string) => {
    setFields((prev) => prev.filter((f) => f.id !== id))
  }

  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  return (
    <ToolLayout
      title="Faker / Dummy Data Generator"
      description="Build structured mock datasets offline with repeatable seeds and export as JSON, CSV, SQL INSERTs, or TypeScript constants"
    >
      <div className="space-y-6">
        <ToolControls>
          <div className="flex items-center gap-2">
            <Label htmlFor="faker-format" className="text-sm whitespace-nowrap">
              Format
            </Label>
            <Select
              value={format}
              onValueChange={(v) => setFormat(v as FakerOutputFormat)}
            >
              <SelectTrigger id="faker-format" className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="json">JSON</SelectItem>
                <SelectItem value="csv">CSV</SelectItem>
                <SelectItem value="sql">SQL INSERT</SelectItem>
                <SelectItem value="typescript">TypeScript</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label htmlFor="faker-count" className="text-sm whitespace-nowrap">
              Rows
            </Label>
            <Input
              id="faker-count"
              type="number"
              min={1}
              max={200}
              value={count}
              onChange={(e) => setCount(Number(e.target.value) || 1)}
              className="w-[80px]"
            />
          </div>

          <Button onClick={() => setSeed((s) => s + 1)}>
            <RefreshCw className="h-4 w-4" />
            New Seed ({seed})
          </Button>
          <CopyButton text={output} />
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-5">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Schema Fields</CardTitle>
                <Button size="sm" variant="outline" onClick={addField}>
                  <Plus className="h-4 w-4" />
                  Add Field
                </Button>
              </div>
            </CardHeader>
            <CardContent className="max-h-[420px] space-y-3 overflow-y-auto pt-0">
              {fields.map((field, idx) => (
                <div
                  key={field.id}
                  className="flex min-w-0 items-center gap-2"
                >
                  <Input
                    aria-label={`Field ${idx + 1} name`}
                    value={field.name}
                    onChange={(e) =>
                      updateField(field.id, { name: e.target.value })
                    }
                    className="min-w-0 flex-1 font-mono text-sm"
                  />
                  <Select
                    value={field.type}
                    onValueChange={(v) =>
                      updateField(field.id, { type: v as FakerFieldType })
                    }
                  >
                    <SelectTrigger className="w-[140px] shrink-0">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FIELD_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="shrink-0"
                    aria-label={`Remove ${field.name}`}
                    onClick={() => removeField(field.id)}
                    disabled={fields.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-7">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Generated Dataset</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <CodeHighlighter
                language={
                  format === "typescript"
                    ? "typescript"
                    : format === "sql"
                      ? "sql"
                      : "json"
                }
                className="max-h-[420px]"
              >
                {output}
              </CodeHighlighter>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
