"use client"

import React, { useEffect, useState } from "react"

import {
  findDuplicateJsonKeys,
  isRawJson,
  jsonToXml,
  parseJsonLossless,
  parseXmlToJson,
  sortJsonKeys,
} from "@/lib/tools/json-xml"
import { toast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"
import {
  CheckCircle,
  Code,
  Copy,
  Download,
  Upload,
  XCircle,
} from "@/components/icons"

import { CodeHighlighter } from "../markdown/code-highlighter"

interface ValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
}

interface FormattingOptions {
  indentSize: number
  sortKeys: boolean
  removeComments: boolean
  compact: boolean
}

function dropCommentKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(dropCommentKeys)
  if (value === null || typeof value !== "object" || isRawJson(value)) {
    return value
  }
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key]) => !/^\/[/*]/.test(key))
      .map(([key, item]) => [key, dropCommentKeys(item)])
  )
}

function stripJsonComments(text: string): string {
  return text
    .replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, (token) =>
      token.startsWith('"') ? token : ""
    )
    .replace(/"(?:\\.|[^"\\])*"|,(?=\s*[}\]])/g, (token) =>
      token === "," ? "" : token
    )
}

function collectJsonWarnings(text: string, parsed: unknown): string[] {
  const warnings: string[] = []
  if (
    parsed !== null &&
    typeof parsed === "object" &&
    Object.keys(parsed).length === 0
  ) {
    warnings.push("Empty object detected")
  }
  for (const key of findDuplicateJsonKeys(text)) {
    warnings.push(`Duplicate key "${key}"; only the last value is kept`)
  }
  return warnings
}

export function JsonFormatter() {
  const [inputData, setInputData] = useState("")
  const [outputData, setOutputData] = useState("")
  const [inputFormat, setInputFormat] = useState("json")
  const [outputFormat, setOutputFormat] = useState("json")
  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null)
  const [formattingOptions, setFormattingOptions] = useState<FormattingOptions>(
    {
      indentSize: 2,
      sortKeys: false,
      removeComments: false,
      compact: false,
    }
  )
  const [activeTab, setActiveTab] = useState("formatter")

  const copyOutput = async () => {
    try {
      await navigator.clipboard.writeText(outputData)
      toast({
        title: "Copied",
        description: "Formatted data has been copied to clipboard",
      })
    } catch (error) {
      console.error(error)
      toast({
        title: "Copy failed",
        description: "Failed to copy to clipboard",
        variant: "destructive",
      })
    }
  }

  const downloadOutput = () => {
    const blob = new Blob([outputData], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `formatted-response.${outputFormat}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        const content = e.target?.result as string
        setInputData(content)
      }
      reader.readAsText(file)
    }
  }

  const getValidationIcon = () => {
    if (!validationResult) return null

    if (validationResult.isValid) {
      return <CheckCircle className="h-4 w-4 text-green-500" />
    } else {
      return <XCircle className="h-4 w-4 text-red-500" />
    }
  }

  const getValidationColor = () => {
    if (!validationResult) return "bg-gray-100 text-gray-800"

    if (validationResult.isValid) {
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    } else {
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
    }
  }

  useEffect(() => {
    const formatData = () => {
      if (!inputData.trim()) {
        setOutputData("")
        setValidationResult(null)
        return
      }

      try {
        let parsedData: unknown
        let validation: ValidationResult
        const isJson = inputFormat === "json"

        try {
          const source =
            isJson && formattingOptions.removeComments
              ? stripJsonComments(inputData)
              : inputData
          parsedData = isJson
            ? parseJsonLossless(source)
            : parseXmlToJson(source)
          validation = {
            isValid: true,
            errors: [],
            warnings: isJson ? collectJsonWarnings(source, parsedData) : [],
          }
        } catch (error) {
          validation = {
            isValid: false,
            errors: [
              `Invalid ${isJson ? "JSON" : "XML"}: ${error instanceof Error ? error.message : "Unknown error"}`,
            ],
            warnings: [],
          }
        }

        setValidationResult(validation)

        if (validation.isValid && parsedData !== undefined) {
          if (formattingOptions.removeComments) {
            parsedData = dropCommentKeys(parsedData)
          }
          if (formattingOptions.sortKeys) parsedData = sortJsonKeys(parsedData)
          const { indentSize, compact } = formattingOptions
          setOutputData(
            outputFormat === "xml"
              ? jsonToXml(parsedData, { indent: indentSize, compact })
              : JSON.stringify(parsedData, null, compact ? 0 : indentSize)
          )
        } else {
          setOutputData("")
        }
      } catch (error) {
        setValidationResult({
          isValid: false,
          errors: [
            `Formatting error: ${error instanceof Error ? error.message : "Unknown error"}`,
          ],
          warnings: [],
        })
        setOutputData("")
      }
    }

    if (inputData) {
      formatData()
    }
  }, [inputData, inputFormat, outputFormat, formattingOptions])

  const features = [
    {
      title: "Multi-format Support",
      description: "Supports JSON and XML formats for input and output.",
      icon: "tool",
    },
    {
      title: "Validation",
      description: "Validates JSON/XML data for common issues.",
      icon: "tool",
    },
    {
      title: "Formatting Options",
      description:
        "Customize indentation, key sorting, comment removal, and compact mode.",
      icon: "tool",
    },
    {
      title: "Syntax Highlighting",
      description: "Enhanced readability with syntax highlighting.",
      icon: "tool",
    },
    {
      title: "File Upload",
      description: "Upload files directly for processing.",
      icon: "tool",
    },
  ]

  return (
    <ToolLayout
      title="JSON Formatter"
      description="Format, validate, and convert JSON/XML with syntax highlighting"
    >
      <div className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <ScrollArea>
            <TabsList>
              <TabsTrigger value="formatter">Formatter</TabsTrigger>
              <TabsTrigger value="validation">Validation</TabsTrigger>
            </TabsList>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          <TabsContent value="formatter" className="space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="relative">
                <div className="absolute top-6 right-6">
                  <input
                    id="file-upload"
                    type="file"
                    accept=".json,.xml,.txt"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label
                    htmlFor="file-upload"
                    className={buttonVariants({
                      size: "sm",
                    })}
                  >
                    <Upload />
                    <span className="sr-only md:not-sr-only">Upload File</span>
                  </label>
                </div>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    Input Data
                  </CardTitle>
                  <CardDescription>
                    Paste your API response data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="w-full space-y-2">
                      <Label>Input Format</Label>
                      <Select
                        value={inputFormat}
                        onValueChange={setInputFormat}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="json">JSON</SelectItem>
                          <SelectItem value="xml">XML</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-full space-y-2">
                      <Label>Output Format</Label>
                      <Select
                        value={outputFormat}
                        onValueChange={setOutputFormat}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="json">JSON</SelectItem>
                          <SelectItem value="xml">XML</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <Textarea
                    placeholder={`Paste your ${inputFormat.toUpperCase()} data here...`}
                    value={inputData}
                    onChange={(e) => setInputData(e.target.value)}
                    className="max-h-[300px] min-h-[300px] resize-none font-mono text-sm"
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Code className="h-5 w-5" />
                    Formatted Output
                  </CardTitle>
                  <CardDescription>
                    Your formatted and validated data
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getValidationIcon()}
                      <Badge className={getValidationColor()}>
                        {validationResult?.isValid ? "Valid" : "Invalid"}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={copyOutput}
                        size="sm"
                        disabled={!outputData}
                      >
                        <Copy />
                        Copy
                      </Button>
                      <Button
                        onClick={downloadOutput}
                        size="sm"
                        disabled={!outputData}
                      >
                        <Download />
                        Download
                      </Button>
                    </div>
                  </div>

                  {outputData ? (
                    <CodeHighlighter
                      language={outputFormat === "json" ? "json" : "xml"}
                      className="max-h-[300px] min-h-[300px] overflow-y-auto"
                    >
                      {outputData}
                    </CodeHighlighter>
                  ) : (
                    <div className="dark:bg-input/30 text-muted-foreground border-border flex max-h-[300px] min-h-[300px] items-center justify-center rounded-md border bg-transparent text-sm">
                      Converted data will appear here
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Formatting Options</CardTitle>
                <CardDescription>Customize the output format</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-2">
                    <Label>Indent Size</Label>
                    <Select
                      value={formattingOptions.indentSize.toString()}
                      onValueChange={(value) =>
                        setFormattingOptions((prev) => ({
                          ...prev,
                          indentSize: parseInt(value),
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 spaces</SelectItem>
                        <SelectItem value="4">4 spaces</SelectItem>
                        <SelectItem value="8">8 spaces</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Sort Keys</Label>
                    <Select
                      value={formattingOptions.sortKeys.toString()}
                      onValueChange={(value) =>
                        setFormattingOptions((prev) => ({
                          ...prev,
                          sortKeys: value === "true",
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">No</SelectItem>
                        <SelectItem value="true">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Remove Comments</Label>
                    <Select
                      value={formattingOptions.removeComments.toString()}
                      onValueChange={(value) =>
                        setFormattingOptions((prev) => ({
                          ...prev,
                          removeComments: value === "true",
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">No</SelectItem>
                        <SelectItem value="true">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Compact</Label>
                    <Select
                      value={formattingOptions.compact.toString()}
                      onValueChange={(value) =>
                        setFormattingOptions((prev) => ({
                          ...prev,
                          compact: value === "true",
                        }))
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">No</SelectItem>
                        <SelectItem value="true">Yes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="validation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Validation Results</CardTitle>
                <CardDescription>
                  Detailed validation information
                </CardDescription>
              </CardHeader>
              <CardContent>
                {validationResult ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      {getValidationIcon()}
                      <span className="font-medium">
                        {validationResult.isValid
                          ? "Data is valid"
                          : "Data has errors"}
                      </span>
                    </div>

                    {validationResult.errors.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-red-600">Errors:</Label>
                        <ul className="list-inside list-disc space-y-1">
                          {validationResult.errors.map((error, index) => (
                            <li key={index} className="text-sm text-red-600">
                              {error}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {validationResult.warnings.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-yellow-600">Warnings:</Label>
                        <ul className="list-inside list-disc space-y-1">
                          {validationResult.warnings.map((warning, index) => (
                            <li key={index} className="text-sm text-yellow-600">
                              {warning}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {validationResult.isValid &&
                      validationResult.errors.length === 0 &&
                      validationResult.warnings.length === 0 && (
                        <div className="text-sm text-green-600">
                          ✓ No issues found. Your data is properly formatted.
                        </div>
                      )}
                  </div>
                ) : (
                  <div className="text-muted-foreground py-8 text-center">
                    Enter data to see validation results
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <FeatureGrid features={features} />
    </ToolLayout>
  )
}
