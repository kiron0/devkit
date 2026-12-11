"use client"

import { useCallback } from "react"

import {
  formatHtmlSource,
  type IndentChoice,
} from "@/lib/tools/code-formatters"

import { FormatterWorkbench } from "./formatter-workbench"

const SAMPLE_HTML = `<!doctype html><html><head><title>DevKit</title></head><body><main class="wrap"><h1>Hello</h1><p>Format me cleanly.</p></main></body></html>`

export function HtmlFormatter() {
  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatHtmlSource(code, { indentSize, minify }),
    []
  )

  return (
    <FormatterWorkbench
      title="HTML Formatter"
      description="Pretty-print messy HTML with configurable indentation or compress to single-line minified markup"
      language="html"
      sample={SAMPLE_HTML}
      placeholder="Paste HTML to format..."
      format={format}
    />
  )
}
