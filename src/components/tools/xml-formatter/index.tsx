"use client"

import { useCallback } from "react"

import { formatXmlSource, type IndentChoice } from "@/lib/tools/code-formatters"
import { FormatterWorkbench } from "@/components/tools/html-formatter/formatter-workbench"

const SAMPLE_XML = `<?xml version="1.0" encoding="UTF-8"?><catalog><book id="1"><title>DevKit Guide</title><available/></book></catalog>`

export function XmlFormatter() {
  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatXmlSource(code, { indentSize, minify }),
    []
  )

  return (
    <FormatterWorkbench
      title="XML Formatter"
      description="Indent nested XML trees cleanly while preserving XML declarations, comments, CDATA, and self-closing nodes"
      language="xml"
      sample={SAMPLE_XML}
      placeholder="Paste XML markup..."
      format={format}
    />
  )
}
