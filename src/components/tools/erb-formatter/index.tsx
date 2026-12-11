"use client"

import { useCallback } from "react"

import {
  formatErbTemplate,
  type IndentChoice,
} from "@/lib/tools/code-formatters"
import { FormatterWorkbench } from "@/components/tools/html-formatter/formatter-workbench"

const SAMPLE_ERB = `<div class="users"><% if @users.any? %><ul><% @users.each do |user| %><li><%= user.name %></li><% end %></ul><% else %><p>Empty</p><% end %></div>`

export function ErbFormatter() {
  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatErbTemplate(code, { indentSize, minify }),
    []
  )

  return (
    <FormatterWorkbench
      title="ERB Formatter"
      description="Safely indent HTML + Embedded Ruby (<% ... %> / <%= ... %>) blocks including conditionals, loops, and partials"
      language="erb"
      sample={SAMPLE_ERB}
      placeholder="Paste .html.erb template..."
      format={format}
    />
  )
}
