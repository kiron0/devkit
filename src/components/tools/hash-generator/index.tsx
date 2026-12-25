"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Config } from "@/config"

import { HASH_ALGORITHMS, hashFile, hashText } from "@/lib/tools/hashing"
import { cn } from "@/lib/utils"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import {
  CopyButton,
  FeatureGrid,
  FileInfoCard,
  ToolControls,
  ToolLayout,
} from "@/components/common"
import { FileText, RefreshCw, Upload } from "@/components/icons"
import { ErrorNote } from "@/components/tools/shared/tool-panels"

const DEFAULT_ALGORITHMS = ["md5", "sha1", "sha256", "sha512"]

const FEATURES = [
  {
    icon: "tool",
    title: "11 algorithms",
    description: "MD5, SHA-1, SHA-2, SHA-3, BLAKE2b, BLAKE3 and RIPEMD-160",
  },
  {
    icon: "tool",
    title: "Files of any type",
    description: "Read in chunks, so large files do not fill memory",
  },
  {
    icon: "tool",
    title: "Checksum check",
    description: "Paste a published checksum to confirm a download",
  },
  {
    icon: "tool",
    title: "Local execution",
    description: "Text and files never leave your browser",
  },
]

export function HashGenerator() {
  const [inputText, setInputText] = useState("")
  const [file, setFile] = useState<File | null>(null)
  const [selected, setSelected] = useState(DEFAULT_ALGORITHMS)
  const [fileHashes, setFileHashes] = useState<Record<string, string>>({})
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState("")
  const [expected, setExpected] = useState("")
  const [uppercase, setUppercase] = useState(false)
  const runRef = useRef(0)

  const text = useDebouncedValue(inputText, 80)
  const textHashes = useMemo(
    () => (text && inputText && !file ? hashText(text, selected) : {}),
    [text, inputText, file, selected]
  )
  const hashes = file ? fileHashes : textHashes

  useEffect(
    () => () => {
      runRef.current++
    },
    []
  )

  const hashSelectedFile = async (target: File, algorithms: string[]) => {
    const run = ++runRef.current
    setProgress(0)
    setError("")
    setFileHashes({})
    try {
      const result = await hashFile(target, algorithms, (fraction) => {
        if (run === runRef.current) setProgress(fraction)
      })
      if (run === runRef.current) setFileHashes(result)
    } catch {
      if (run === runRef.current) setError(`Could not read ${target.name}`)
    } finally {
      if (run === runRef.current) setProgress(null)
    }
  }

  const changeAlgorithms = (next: string[]) => {
    setSelected(next)
    if (file) void hashSelectedFile(file, next)
  }

  const removeFile = () => {
    runRef.current++
    setFile(null)
    setFileHashes({})
    setProgress(null)
    setError("")
  }

  const handleClear = () => {
    removeFile()
    setInputText("")
    setExpected("")
  }

  const wanted = expected
    .trim()
    .toLowerCase()
    .replace(/^(?:sha\d+|md5)[:-]/, "")
    .split(/\s+/)[0]
  const matched = HASH_ALGORITHMS.find(({ id }) => hashes[id] === wanted)
  const results = HASH_ALGORITHMS.filter(({ id }) => hashes[id])
  const display = (hash: string) => (uppercase ? hash.toUpperCase() : hash)

  return (
    <ToolLayout
      title="Hash Generator"
      description="Hash text or files with MD5, SHA-1, SHA-2, SHA-3, BLAKE2b, BLAKE3 or RIPEMD-160, and check a download against its published checksum"
    >
      <ToolControls>
        <Button
          onClick={() => {
            removeFile()
            setInputText(`Hello from ${Config.title}`)
          }}
          variant="outline"
        >
          <FileText className="h-4 w-4" />
          Sample Data
        </Button>
        <Button variant="outline" asChild>
          <label className="cursor-pointer">
            <Upload className="h-4 w-4" />
            Upload File
            <input
              type="file"
              aria-label="File to hash"
              className="sr-only"
              onChange={(e) => {
                const next = e.target.files?.[0]
                e.target.value = ""
                if (!next) return
                setFile(next)
                void hashSelectedFile(next, selected)
              }}
            />
          </label>
        </Button>
        <Button
          onClick={handleClear}
          variant="outline"
          disabled={!inputText && !file}
        >
          <RefreshCw className="h-4 w-4" />
          Clear
        </Button>
      </ToolControls>

      {file && (
        <FileInfoCard
          fileInfo={{ name: file.name, size: file.size }}
          onRemove={removeFile}
          className="mb-6"
        />
      )}

      <div className="mb-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Input Text</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <Textarea
                aria-label="Text to hash"
                placeholder="Enter text to generate hashes..."
                value={inputText}
                disabled={Boolean(file)}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[180px] font-mono text-sm"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="text-lg">Algorithms</CardTitle>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    changeAlgorithms(
                      selected.length === HASH_ALGORITHMS.length
                        ? DEFAULT_ALGORITHMS
                        : HASH_ALGORITHMS.map(({ id }) => id)
                    )
                  }
                >
                  {selected.length === HASH_ALGORITHMS.length
                    ? "Reset"
                    : "Select all"}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-2 pt-0 sm:grid-cols-2">
              {HASH_ALGORITHMS.map((algorithm) => {
                const isSelected = selected.includes(algorithm.id)
                return (
                  <Button
                    variant="bare"
                    size="bare"
                    key={algorithm.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      changeAlgorithms(
                        isSelected
                          ? selected.filter((id) => id !== algorithm.id)
                          : [...selected, algorithm.id]
                      )
                    }
                    className={cn(
                      "rounded-md border p-3 text-left transition-colors",
                      isSelected
                        ? "border-foreground/60 bg-muted"
                        : "border-border hover:bg-muted/50"
                    )}
                  >
                    <span className="flex items-center justify-between gap-2 text-sm font-medium">
                      {algorithm.name}
                      <span className="text-muted-foreground font-mono text-xs font-normal">
                        {algorithm.bits} bit
                      </span>
                    </span>
                    <span className="text-muted-foreground mt-0.5 block text-xs">
                      {algorithm.description}
                    </span>
                  </Button>
                )
              })}
            </CardContent>
          </Card>
        </div>

        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-lg">Generated Hashes</CardTitle>
              <div className="flex items-center gap-2">
                <Switch
                  id="hash-uppercase"
                  checked={uppercase}
                  onCheckedChange={setUppercase}
                />
                <Label htmlFor="hash-uppercase">Uppercase</Label>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-1.5">
              <Label htmlFor="hash-expected">Expected checksum</Label>
              <Input
                id="hash-expected"
                value={expected}
                onChange={(e) => setExpected(e.target.value)}
                placeholder="Paste a checksum to compare"
                className="font-mono text-xs"
                spellCheck={false}
              />
              {wanted && results.length > 0 && (
                <p
                  role="status"
                  className={cn(
                    "text-xs",
                    matched ? "text-positive" : "text-destructive"
                  )}
                >
                  {matched
                    ? `Matches ${matched.name}`
                    : "Does not match any selected hash"}
                </p>
              )}
            </div>

            {error && <ErrorNote>{error}</ErrorNote>}
            {progress !== null && (
              <Progress value={progress * 100} aria-label="Hashing file" />
            )}

            {results.length === 0 && progress === null ? (
              <p className="text-muted-foreground py-8 text-center text-sm">
                Enter text and select algorithms to generate hashes
              </p>
            ) : (
              <ul className="divide-y">
                {results.map((algorithm) => (
                  <li key={algorithm.id} className="py-3 first:pt-0">
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-sm font-medium">
                        {algorithm.name}
                        {algorithm.broken && (
                          <Badge variant="outline" className="font-normal">
                            Not for security
                          </Badge>
                        )}
                        {matched?.id === algorithm.id && (
                          <Badge variant="secondary">Match</Badge>
                        )}
                      </span>
                      <CopyButton
                        text={display(hashes[algorithm.id])}
                        title={`Copy ${algorithm.name}`}
                      />
                    </div>
                    <code className="block font-mono text-xs break-all">
                      {display(hashes[algorithm.id])}
                    </code>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <FeatureGrid features={FEATURES} />
    </ToolLayout>
  )
}
