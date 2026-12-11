"use client"

import { useCallback } from "react"

import {
  formatGraphqlSource,
  type IndentChoice,
} from "@/lib/tools/code-formatters"
import { FormatterWorkbench } from "@/components/tools/html-formatter/formatter-workbench"

const SAMPLE_GQL = `query GetProject($id: ID!){project(id:$id){id name owner{login avatarUrl} issues(first:5){nodes{title state}}}}`

export function GraphqlFormatter() {
  const format = useCallback(
    (code: string, indentSize: IndentChoice, minify: boolean) =>
      formatGraphqlSource(code, { indentSize, minify }),
    []
  )

  return (
    <FormatterWorkbench
      title="GraphQL Formatter"
      description="Pretty-print GraphQL queries, mutations, and schema definitions or strip whitespace for compact payloads"
      language="graphql"
      sample={SAMPLE_GQL}
      placeholder="Paste GraphQL query or SDL..."
      format={format}
    />
  )
}
