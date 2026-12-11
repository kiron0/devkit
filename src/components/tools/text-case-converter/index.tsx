"use client"

import { useMemo, useState } from "react"
import { FileText, RotateCcw } from "@/components/icons"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { convertAllCases } from "@/lib/tools/text-transforms"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  ToolControls,
  ToolLayout,
} from "@/components/common"

const SAMPLE_TEXT = "devkit_userProfile parser v2"

export function TextCaseConverter() {
  const [input, setInput] = useState("hello world example")

  const cases = useMemo(() => convertAllCases(input), [input])
  const features = getCommonFeatures(["REAL_TIME", "COPY_READY", "PRIVACY"])

  const caseEntries = [
    { label: "UPPERCASE", value: cases.uppercase },
    { label: "lowercase", value: cases.lowercase },
    { label: "Title Case", value: cases.titleCase },
    { label: "Sentence case", value: cases.sentenceCase },
    { label: "camelCase", value: cases.camelCase },
    { label: "PascalCase", value: cases.pascalCase },
    { label: "snake_case", value: cases.snakeCase },
    { label: "SCREAMING_SNAKE_CASE", value: cases.screamingSnake },
    { label: "kebab-case", value: cases.kebabCase },
    { label: "dot.case", value: cases.dotCase },
    { label: "path/case", value: cases.pathCase },
    { label: "Alternating Case", value: cases.alternating },
    { label: "Inverse Case", value: cases.inverse },
  ]

  return (
    <ToolLayout
      title="Text Case Converter"
      description="Convert phrases or code identifiers across camelCase, PascalCase, snake_case, kebab-case, Title Case, and more in one click"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button variant="outline" onClick={() => setInput(SAMPLE_TEXT)}>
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

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Source Text</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Enter words, sentences, or identifiers (camelCase, snake_case, kebab-case)..."
              className="min-h-[120px] font-mono text-sm"
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {caseEntries.map((item) => (
            <Card key={item.label}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground text-xs font-medium">
                    {item.label}
                  </span>
                  <CopyButton text={item.value} size="sm" variant="ghost" />
                </div>
                <div
                  data-testid={`case-${item.label}`}
                  className="mt-1.5 truncate font-mono text-sm font-medium"
                  title={item.value}
                >
                  {item.value || "—"}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
