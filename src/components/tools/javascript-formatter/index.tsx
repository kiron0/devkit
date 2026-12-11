"use client"

import { useCallback, useState } from "react"

import { formatJsSource, type IndentChoice } from "@/lib/tools/code-formatters"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FormatterWorkbench } from "@/components/tools/html-formatter/formatter-workbench"

const SAMPLE_JS = `function sum(items){return items.reduce((acc,n)=>{if(n>0){return acc+n;}return acc;},0);}`

export function JavascriptFormatter() {
  const [braceStyle, setBraceStyle] = useState<"collapse" | "expand">(
    "collapse"
  )

  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatJsSource(code, { indentSize, braceStyle, minify }),
    [braceStyle]
  )

  return (
    <FormatterWorkbench
      title="JavaScript Formatter"
      description="Reformat JavaScript and TypeScript functions cleanly with brace-style and indentation controls"
      language="javascript"
      sample={SAMPLE_JS}
      placeholder="Paste JavaScript code..."
      format={format}
      extraControls={
        <div className="flex items-center gap-2">
          <Label htmlFor="jsfmt-brace" className="text-sm whitespace-nowrap">
            Braces
          </Label>
          <Select
            value={braceStyle}
            onValueChange={(v) => setBraceStyle(v as "collapse" | "expand")}
          >
            <SelectTrigger id="jsfmt-brace" className="w-[130px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="collapse">Same Line</SelectItem>
              <SelectItem value="expand">New Line</SelectItem>
            </SelectContent>
          </Select>
        </div>
      }
    />
  )
}
