"use client"

import { useCallback } from "react"

import type { IndentChoice } from "@/lib/tools/code-formatters"
import { formatScssSource } from "@/lib/tools/dev-tools-part2"
import { FormatterWorkbench } from "@/components/tools/html-formatter/formatter-workbench"

const SAMPLE_SCSS = `// Primary button variables
$radius: 10px;
.btn{padding:8px 16px;border-radius:$radius;&:hover{opacity:0.9;} .icon{margin-right:6px;}}`

export function ScssFormatter() {
  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatScssSource(code, { indentSize, minify }),
    []
  )

  return (
    <FormatterWorkbench
      title="SCSS Formatter"
      description="Pretty-print nested SCSS rules, $variables, mixins, and // comments or minify stylesheets without corrupting URLs"
      language="scss"
      sample={SAMPLE_SCSS}
      placeholder="Paste SCSS code..."
      format={format}
    />
  )
}
