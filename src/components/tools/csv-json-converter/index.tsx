"use client"

import { useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { csvToRecords, recordsToCsv } from "@/lib/tools/csv"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText } from "@/components/icons"

function validateJson(jsonString: string): string | null {
  if (!jsonString.trim()) return "JSON is empty"
  try {
    const data = JSON.parse(jsonString)
    if (!Array.isArray(data)) return "JSON must be an array of objects"
    if (data.length === 0) return "JSON array is empty"
    if (!data.every((item) => typeof item === "object" && item !== null))
      return "JSON array must contain objects"
  } catch {
    return "Malformed JSON"
  }
  return null
}

export function CsvJsonConverter() {
  const [csv, setCsv] = useState("")
  const [json, setJson] = useState("")
  const [coerceTypes, setCoerceTypes] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorLocation, setErrorLocation] = useState<"csv" | "json" | null>(
    null
  )

  const handleToJson = () => {
    try {
      setJson(JSON.stringify(csvToRecords(csv, { coerceTypes }), null, 2))
      setError(null)
      setErrorLocation(null)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to convert CSV to JSON"
      )
      setErrorLocation("csv")
    }
  }

  const handleToCsv = () => {
    const jsonValidation = validateJson(json)
    if (jsonValidation) {
      setError(jsonValidation)
      setErrorLocation("json")
      return
    }

    try {
      setError(null)
      setErrorLocation(null)
      setCsv(recordsToCsv(JSON.parse(json)))
    } catch {
      setError("Invalid JSON input")
      setErrorLocation("json")
    }
  }

  const handleClear = () => {
    setCsv("")
    setJson("")
    setError(null)
    setErrorLocation(null)
  }

  const handleSampleData = () => {
    const sampleCSV = `name,age,city,occupation
Alice,32,New York,Engineer
Bob,28,San Francisco,Designer
Charlie,35,Chicago,Manager
Diana,29,Boston,Developer
Eve,31,Seattle,Product Manager`
    setCsv(sampleCSV)
    setJson("")
    setError(null)
  }

  const features = getCommonFeatures([
    "REAL_TIME",
    "VALIDATION",
    "COPY_READY",
    "PRIVACY",
  ])

  return (
    <ToolLayout
      title="CSV JSON Converter"
      description="Convert CSV to JSON and vice versa with validation and sample data"
    >
      <ToolControls>
        <Button onClick={handleToJson} disabled={!csv.trim()}>
          CSV → JSON
        </Button>
        <Button onClick={handleToCsv} variant="outline" disabled={!json.trim()}>
          JSON → CSV
        </Button>
        <Button
          onClick={handleClear}
          variant="outline"
          disabled={!csv && !json}
        >
          Clear
        </Button>
        <Button onClick={handleSampleData} variant="outline">
          <FileText className="h-4 w-4" />
          Sample
        </Button>
        <div className="flex items-center gap-2">
          <Switch
            id="csv-coerce"
            checked={coerceTypes}
            onCheckedChange={setCoerceTypes}
          />
          <Label htmlFor="csv-coerce">Convert numbers and booleans</Label>
        </div>
      </ToolControls>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">CSV</CardTitle>
              <CopyButton text={csv} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              placeholder="name,age\nAlice,32\nBob,28"
              value={csv}
              onChange={(e) => setCsv(e.target.value)}
              className="max-h-[300px] min-h-[300px] resize-none font-mono text-sm"
            />
            {error && errorLocation === "csv" && (
              <div className="text-destructive mt-2 text-sm">{error}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">JSON</CardTitle>
              <CopyButton text={json} />
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              placeholder='[{"name":"Alice","age":"32"}]'
              value={json}
              onChange={(e) => setJson(e.target.value)}
              className="max-h-[300px] min-h-[300px] resize-none font-mono text-sm"
            />
            {error && errorLocation === "json" && (
              <div className="text-destructive mt-2 text-sm">{error}</div>
            )}
          </CardContent>
        </Card>
      </div>
      <FeatureGrid features={features} />
    </ToolLayout>
  )
}
