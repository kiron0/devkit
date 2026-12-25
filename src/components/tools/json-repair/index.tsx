"use client"

import { useMemo, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { repairJson } from "@/lib/tools/json-repair"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import {
  CodeOutputCard,
  errorMessage,
  ErrorNote,
  FileButton,
  SelectField,
} from "@/components/tools/shared/tool-panels"

const SAMPLES = [
  {
    label: "JavaScript object",
    text: `{
  // server settings
  name: 'devkit',
  ports: [3000, 3001,],
  debug: undefined,
  note: "it says "hi" back"
}`,
  },
  {
    label: "Python dict",
    text: "{'id': 7, 'active': True, 'owner': None, 'tags': ['a', 'b']}",
  },
  {
    label: "Cut-off response",
    text: 'Here is the result:\n```json\n{"items": [{"id": 1, "title": "First"}, {"id": 2, "title": "Sec',
  },
]

const INDENTS = [
  { id: "2", label: "2 spaces" },
  { id: "4", label: "4 spaces" },
  { id: "0", label: "Minified" },
]

export function JsonRepairTool() {
  const [input, setInput] = useState(SAMPLES[0].text)
  const [indent, setIndent] = useState("2")

  const { result, error } = useMemo(() => {
    if (!input.trim()) return { result: null, error: "" }
    try {
      return { result: repairJson(input, Number(indent)), error: "" }
    } catch (err) {
      return {
        result: null,
        error: errorMessage(err, "This could not be repaired"),
      }
    }
  }, [input, indent])

  return (
    <ToolLayout
      title="JSON Repair"
      description="Fix broken JSON: single quotes, comments, trailing commas, unquoted keys, Python literals, log prefixes and output that was cut off"
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Broken JSON</CardTitle>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLES.map((sample) => (
                    <Button
                      key={sample.label}
                      size="sm"
                      variant="outline"
                      onClick={() => setInput(sample.text)}
                    >
                      {sample.label}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-0">
              <Textarea
                aria-label="Broken JSON"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste JSON that does not parse"
                className="min-h-[280px] font-mono text-xs"
                spellCheck={false}
              />
              <div className="flex flex-wrap items-end gap-3">
                <SelectField
                  id="repair-indent"
                  label="Output"
                  value={indent}
                  options={INDENTS}
                  onChange={setIndent}
                  className="w-40"
                />
                <FileButton
                  label="Open a file to repair"
                  onFiles={([file]) => void file.text().then(setInput)}
                >
                  Open File
                </FileButton>
              </div>
              {error && <ErrorNote>{error}</ErrorNote>}
            </CardContent>
          </Card>

          <CodeOutputCard
            title="Valid JSON"
            code={result?.output ?? ""}
            language="json"
            filename="repaired.json"
            mime="application/json"
            empty="Repaired JSON appears here"
            minHeightClass="min-h-[320px]"
          />
        </div>

        {result && (
          <Card className="min-w-0">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                Changes
                <Badge variant="secondary">{result.fixes.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {result.fixes.length === 0 ? (
                <p className="text-muted-foreground text-sm">
                  This was already valid JSON. Nothing was changed.
                </p>
              ) : (
                <ul className="divide-y text-sm">
                  {result.fixes.map((fix, i) => (
                    <li key={i} className="flex gap-4 py-2">
                      <span className="text-muted-foreground w-16 shrink-0 font-mono text-xs leading-5">
                        Line {fix.line}
                      </span>
                      {fix.message}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}

        <FeatureGrid
          features={getCommonFeatures(["REAL_TIME", "FILE_SUPPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
