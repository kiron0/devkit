"use client"

import { useCallback, useState } from "react"

import { formatCssSource, type IndentChoice } from "@/lib/tools/code-formatters"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { FormatterWorkbench } from "@/components/tools/html-formatter/formatter-workbench"

const SAMPLE_CSS = `.card{display:flex;padding:16px;border-radius:12px;}.card:hover{border-color:#2563eb;}`

export function CssFormatter() {
  const [newlineRules, setNewlineRules] = useState(true)

  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatCssSource(code, {
        indentSize,
        newlineBetweenRules: newlineRules,
        minify,
      }),
    [newlineRules]
  )

  return (
    <FormatterWorkbench
      title="CSS Formatter"
      description="Beautify compact stylesheets with consistent spacing, indentation, rule spacing, or one-click minification"
      language="css"
      sample={SAMPLE_CSS}
      placeholder="Paste CSS to format..."
      format={format}
      extraControls={
        <div className="flex items-center gap-2">
          <Switch
            id="cssfmt-rules"
            checked={newlineRules}
            onCheckedChange={setNewlineRules}
          />
          <Label htmlFor="cssfmt-rules" className="text-sm">
            Blank Line Between Rules
          </Label>
        </div>
      }
    />
  )
}
