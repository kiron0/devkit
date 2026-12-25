"use client"

import { useMemo, useState } from "react"
import Image from "next/image"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { formatBytes } from "@/lib/tools/image-tools"
import { downloadBytes } from "@/lib/tools/pdf-engine"
import { mimeForFilename } from "@/lib/tools/reference-data"
import {
  createZip,
  extractZipEntry,
  readZipEntries,
  type ZipEntry,
} from "@/lib/tools/zip"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FeatureGrid, StatsDisplay, ToolLayout } from "@/components/common"
import { Download, Eye, Loader2, Trash2 } from "@/components/icons"
import {
  EmptyOutput,
  errorMessage,
  ErrorNote,
  FileButton,
} from "@/components/tools/shared/tool-panels"

const PREVIEW_LIMIT = 200_000
const TEXT_FILE =
  /\.(txt|md|csv|tsv|json|jsonc?|xml|html?|css|s[ac]ss|less|[cm]?[jt]sx?|vue|svelte|py|rb|go|rs|java|kt|c|h|cpp|cs|php|sh|ya?ml|toml|ini|env|log|sql|svg|gitignore|lock)$|(^|\/)(README|LICENSE|Dockerfile|Makefile)$/i
const IMAGE_FILE = /\.(png|jpe?g|gif|webp|avif|bmp|ico)$/i

interface Preview {
  name: string
  text?: string
  imageUrl?: string
  truncated: boolean
}

interface QueuedFile {
  name: string
  bytes: Uint8Array
  modified: Date
}

function uniqueName(name: string, taken: Set<string>): string {
  if (!taken.has(name)) return name
  const dot = name.lastIndexOf(".")
  const stem = dot > 0 ? name.slice(0, dot) : name
  const extension = dot > 0 ? name.slice(dot) : ""
  let i = 2
  while (taken.has(`${stem}-${i}${extension}`)) i++
  return `${stem}-${i}${extension}`
}

function OpenZip() {
  const [archive, setArchive] = useState<{
    name: string
    bytes: Uint8Array
    entries: ZipEntry[]
  } | null>(null)
  const [query, setQuery] = useState("")
  const [error, setError] = useState("")
  const [preview, setPreview] = useState<Preview | null>(null)

  const files = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return (archive?.entries ?? []).filter(
      (entry) => !entry.isDirectory && entry.name.toLowerCase().includes(needle)
    )
  }, [archive, query])

  const open = async (file: File) => {
    setError("")
    setQuery("")
    try {
      const bytes = new Uint8Array(await file.arrayBuffer())
      setArchive({ name: file.name, bytes, entries: readZipEntries(bytes) })
    } catch (err) {
      setArchive(null)
      setError(errorMessage(err, "Could not open this archive"))
    }
  }

  const withEntry = async (
    entry: ZipEntry,
    onExtract: (bytes: Uint8Array) => void
  ) => {
    if (!archive) return
    setError("")
    try {
      onExtract(await extractZipEntry(archive.bytes, entry))
    } catch (err) {
      setError(errorMessage(err, `Could not extract ${entry.name}`))
    }
  }

  const showPreview = (entry: ZipEntry) =>
    withEntry(entry, (bytes) => {
      if (IMAGE_FILE.test(entry.name)) {
        const type = mimeForFilename(entry.name)?.type ?? "image/png"
        setPreview({
          name: entry.name,
          imageUrl: URL.createObjectURL(
            new Blob([bytes as BlobPart], { type })
          ),
          truncated: false,
        })
        return
      }
      setPreview({
        name: entry.name,
        text: new TextDecoder().decode(bytes.subarray(0, PREVIEW_LIMIT)),
        truncated: bytes.length > PREVIEW_LIMIT,
      })
    })

  const closePreview = () => {
    if (preview?.imageUrl) URL.revokeObjectURL(preview.imageUrl)
    setPreview(null)
  }

  const all = archive?.entries.filter((entry) => !entry.isDirectory) ?? []
  const size = all.reduce((sum, entry) => sum + entry.size, 0)
  const packed = all.reduce((sum, entry) => sum + entry.compressedSize, 0)

  return (
    <div className="space-y-4">
      <FileButton
        label="Open a ZIP archive"
        accept=".zip,.jar,.docx,.xlsx,.pptx,.epub,.apk,.ipa,.vsix,.xpi,application/zip"
        onFiles={([file]) => void open(file)}
      >
        Open ZIP
      </FileButton>
      {error && <ErrorNote>{error}</ErrorNote>}
      {!archive && !error && (
        <EmptyOutput>
          Open a ZIP to look inside it. DOCX, XLSX, PPTX, JAR, APK and EPUB
          files are ZIPs too.
        </EmptyOutput>
      )}
      {archive && (
        <Card className="min-w-0">
          <CardHeader className="pb-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle className="text-lg break-all">
                {archive.name}
              </CardTitle>
              <Input
                aria-label="Filter files"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by name"
                className="w-full sm:w-64"
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <StatsDisplay
              stats={[
                { label: "files", value: all.length },
                { label: "unpacked", value: formatBytes(size) },
                { label: "packed", value: formatBytes(packed) },
                {
                  label: "saved",
                  value: `${size ? Math.max(0, Math.round((1 - packed / size) * 100)) : 0}%`,
                },
              ]}
            />
            <div className="max-h-[520px] overflow-auto rounded-md border">
              <table className="w-full text-sm">
                <thead className="bg-card text-muted-foreground sticky top-0 text-left text-xs">
                  <tr className="border-b">
                    <th className="px-3 py-2 font-normal">Name</th>
                    <th className="px-3 py-2 text-right font-normal">Size</th>
                    <th className="px-3 py-2 text-right font-normal">Packed</th>
                    <th className="px-3 py-2 font-normal">Modified</th>
                    <th className="px-3 py-2">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {files.slice(0, 1000).map((entry) => (
                    <tr
                      key={`${entry.dataOffset}-${entry.name}`}
                      className="border-b last:border-b-0"
                    >
                      <td className="px-3 py-1.5 font-mono text-xs break-all">
                        {entry.name}
                        {entry.encrypted && (
                          <Badge variant="outline" className="ml-2 font-sans">
                            Locked
                          </Badge>
                        )}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono text-xs whitespace-nowrap">
                        {formatBytes(entry.size)}
                      </td>
                      <td className="px-3 py-1.5 text-right font-mono text-xs whitespace-nowrap">
                        {formatBytes(entry.compressedSize)}
                      </td>
                      <td className="text-muted-foreground px-3 py-1.5 text-xs whitespace-nowrap">
                        {entry.modified.toLocaleDateString()}
                      </td>
                      <td className="px-3 py-1.5">
                        <div className="flex justify-end gap-1">
                          {(TEXT_FILE.test(entry.name) ||
                            IMAGE_FILE.test(entry.name)) && (
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label={`Preview ${entry.name}`}
                              onClick={() => void showPreview(entry)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="icon"
                            variant="ghost"
                            aria-label={`Download ${entry.name}`}
                            onClick={() =>
                              void withEntry(entry, (bytes) =>
                                downloadBytes(
                                  bytes,
                                  entry.name.split("/").pop() || "file",
                                  mimeForFilename(entry.name)?.type ??
                                    "application/octet-stream"
                                )
                              )
                            }
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {files.length > 1000 && (
              <p className="text-muted-foreground text-xs">
                Showing 1,000 of {files.length.toLocaleString("en-US")} files.
                Filter by name to find the rest.
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Dialog
        open={preview !== null}
        onOpenChange={(isOpen) => !isOpen && closePreview()}
      >
        <DialogContent className="max-h-[85vh] overflow-auto sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="font-mono text-sm break-all">
              {preview?.name}
            </DialogTitle>
            <DialogDescription>
              {preview?.truncated
                ? "Only the start of this file is shown"
                : "File preview"}
            </DialogDescription>
          </DialogHeader>
          {preview?.imageUrl ? (
            <Image
              unoptimized
              width={1200}
              height={800}
              src={preview.imageUrl}
              alt={preview.name}
              className="mx-auto h-auto max-h-[60vh] w-auto max-w-full"
            />
          ) : (
            <pre className="bg-muted/50 max-h-[60vh] overflow-auto rounded-md border p-3 font-mono text-xs break-words whitespace-pre-wrap">
              {preview?.text}
            </pre>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

function CreateZip() {
  const [files, setFiles] = useState<QueuedFile[]>([])
  const [name, setName] = useState("archive")
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState("")
  const [error, setError] = useState("")

  const add = async (picked: File[]) => {
    setError("")
    setResult("")
    try {
      const read = await Promise.all(
        picked.map(async (file) => ({
          name: file.name,
          bytes: new Uint8Array(await file.arrayBuffer()),
          modified: new Date(file.lastModified),
        }))
      )
      setFiles((current) => {
        const taken = new Set(current.map((file) => file.name))
        const next = [...current]
        for (const file of read) {
          const unique = uniqueName(file.name, taken)
          taken.add(unique)
          next.push({ ...file, name: unique })
        }
        return next
      })
    } catch (err) {
      setError(errorMessage(err, "Could not read these files"))
    }
  }

  const build = async () => {
    setBusy(true)
    setError("")
    try {
      const zip = await createZip(files)
      const total = files.reduce((sum, file) => sum + file.bytes.length, 0)
      downloadBytes(zip, `${name.trim() || "archive"}.zip`, "application/zip")
      setResult(`${formatBytes(total)} packed into ${formatBytes(zip.length)}`)
    } catch (err) {
      setError(errorMessage(err, "Could not create the archive"))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <FileButton
          label="Add files to the archive"
          multiple
          onFiles={(picked) => void add(picked)}
        >
          Add Files
        </FileButton>
        <div className="space-y-1.5">
          <Label htmlFor="zip-name">Archive name</Label>
          <Input
            id="zip-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-52"
          />
        </div>
        <Button
          disabled={files.length === 0 || busy}
          onClick={() => void build()}
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Create ZIP
        </Button>
      </div>
      {error && <ErrorNote>{error}</ErrorNote>}
      {result && (
        <p role="status" className="text-muted-foreground text-sm">
          {result}
        </p>
      )}
      {files.length === 0 ? (
        <EmptyOutput>Add the files you want to pack</EmptyOutput>
      ) : (
        <ul className="divide-y rounded-md border text-sm">
          {files.map((file) => (
            <li key={file.name} className="flex items-center gap-3 px-3 py-1.5">
              <span className="min-w-0 flex-1 font-mono text-xs break-all">
                {file.name}
              </span>
              <span className="text-muted-foreground font-mono text-xs whitespace-nowrap">
                {formatBytes(file.bytes.length)}
              </span>
              <Button
                size="icon"
                variant="ghost"
                aria-label={`Remove ${file.name}`}
                onClick={() =>
                  setFiles((current) => current.filter((f) => f !== file))
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ZipExplorer() {
  return (
    <ToolLayout
      title="ZIP Explorer & Creator"
      description="Look inside a ZIP, DOCX, JAR or APK, preview and download single files, or pack files into a new ZIP without uploading anything"
    >
      <div className="space-y-6">
        <Tabs defaultValue="open">
          <TabsList>
            <TabsTrigger value="open">Open</TabsTrigger>
            <TabsTrigger value="create">Create</TabsTrigger>
          </TabsList>
          <TabsContent value="open" className="pt-2">
            <OpenZip />
          </TabsContent>
          <TabsContent value="create" className="pt-2">
            <CreateZip />
          </TabsContent>
        </Tabs>
        <FeatureGrid
          features={getCommonFeatures(["FILE_SUPPORT", "PRIVACY"])}
        />
      </div>
    </ToolLayout>
  )
}
