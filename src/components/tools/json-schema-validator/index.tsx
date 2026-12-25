"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  validateAgainstSchema,
  type SchemaResult,
} from "@/lib/tools/json-schema"
import { generateJsonSchema, inferJsonType } from "@/lib/tools/schema-infer"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { CopyButton, FeatureGrid, ToolLayout } from "@/components/common"
import { CheckCircle } from "@/components/icons"
import { errorMessage, ErrorNote } from "@/components/tools/shared/tool-panels"

const SAMPLE_SCHEMA = `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["id", "email"],
  "additionalProperties": false,
  "properties": {
    "id": { "type": "integer", "minimum": 1 },
    "email": { "type": "string", "format": "email" },
    "role": { "enum": ["admin", "editor", "viewer"] },
    "tags": {
      "type": "array",
      "items": { "type": "string" },
      "uniqueItems": true
    }
  }
}`

const SAMPLE_DATA = `{
  "id": 0,
  "email": "ana@example",
  "role": "owner",
  "tags": ["new", "new"],
  "plan": "pro"
}`

export function JsonSchemaValidator() {
  const [schema, setSchema] = useState(SAMPLE_SCHEMA)
  const [data, setData] = useState(SAMPLE_DATA)
  const [outcome, setOutcome] = useState<{
    result: SchemaResult | null
    error: string
  }>({ result: null, error: "" })
  const debouncedSchema = useDebouncedValue(schema, 200)
  const debouncedData = useDebouncedValue(data, 200)
  const ready = Boolean(debouncedSchema.trim() && debouncedData.trim())

  useEffect(() => {
    if (!ready) return
    let cancelled = false
    validateAgainstSchema(debouncedSchema, debouncedData).then(
      (result) => !cancelled && setOutcome({ result, error: "" }),
      (err: unknown) =>
        !cancelled &&
        setOutcome({
          result: null,
          error: errorMessage(err, "Validation failed"),
        })
    )
    return () => {
      cancelled = true
    }
  }, [debouncedSchema, debouncedData, ready])

  const { result, error } = ready ? outcome : { result: null, error: "" }

  const inferSchema = () => {
    try {
      setSchema(generateJsonSchema(inferJsonType(JSON.parse(data))))
    } catch (err) {
      setOutcome({
        result: null,
        error: `The data is not valid JSON: ${errorMessage(err, "")}`,
      })
    }
  }

  return (
    <ToolLayout
      title="JSON Schema Validator"
      description="Check JSON against a JSON Schema and see every problem with its line number. Supports Draft 6, 7, 2019-09 and 2020-12, including formats"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Schema</CardTitle>
                <div className="flex gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!data.trim()}
                    onClick={inferSchema}
                  >
                    Create from data
                  </Button>
                  <CopyButton text={schema} title="Copy schema" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="JSON Schema"
                value={schema}
                onChange={(e) => setSchema(e.target.value)}
                className="min-h-[360px] font-mono text-xs"
                spellCheck={false}
              />
            </CardContent>
          </Card>

          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Data</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSchema(SAMPLE_SCHEMA)
                    setData(SAMPLE_DATA)
                  }}
                >
                  Sample
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="JSON data"
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="min-h-[360px] font-mono text-xs"
                spellCheck={false}
              />
            </CardContent>
          </Card>
        </div>

        {error && <ErrorNote>{error}</ErrorNote>}
        {result && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-lg">Result</CardTitle>
                <Badge variant={result.valid ? "secondary" : "destructive"}>
                  {result.valid
                    ? "Valid"
                    : `${result.problems.length} ${result.problems.length === 1 ? "problem" : "problems"}`}
                </Badge>
                <Badge variant="outline">{result.draft}</Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-0" aria-live="polite">
              {result.valid ? (
                <p className="flex items-center gap-2 text-sm">
                  <CheckCircle className="text-positive h-4 w-4" />
                  The data matches the schema.
                </p>
              ) : (
                <ul className="divide-y text-sm">
                  {result.problems.map((problem, i) => (
                    <li
                      key={i}
                      className="grid gap-1 py-2.5 sm:grid-cols-[80px_1fr]"
                    >
                      <span className="text-muted-foreground font-mono text-xs leading-5">
                        {problem.line ? `Line ${problem.line}` : ""}
                      </span>
                      <span className="min-w-0 break-words">
                        <code className="font-mono text-xs font-medium">
                          {problem.pointer}
                        </code>{" "}
                        {problem.message}
                        <span className="text-muted-foreground block font-mono text-xs break-all">
                          {problem.schemaPath}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "VALIDATION", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
