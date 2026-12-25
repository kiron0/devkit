import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react"

import { viewableBlob, workerCount } from "@/lib/image/client"
import type { ImageResult } from "@/lib/image/protocol"
import { downloadBytes } from "@/lib/tools/pdf-engine"
import { createZip } from "@/lib/tools/zip"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { errorMessage } from "@/components/tools/shared/panel-basics"

export interface BatchItem {
  id: number
  file: File
  thumb: string | null
  result: ImageResult | null
  error: string
  doneKey: string | null
}

export function useSettled<T>(
  value: T,
  delay = 300
): { key: string; value: T } {
  const key = useDebouncedValue(JSON.stringify(value), delay)
  return useMemo(() => ({ key, value: JSON.parse(key) as T }), [key])
}

export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = name
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function uniqueNames(names: string[]): string[] {
  const used = new Set<string>()
  return names.map((name) => {
    let candidate = name
    for (let n = 2; used.has(candidate.toLowerCase()); n++) {
      candidate = name.replace(/(\.[^.]+)?$/, `-${n}$1`)
    }
    used.add(candidate.toLowerCase())
    return candidate
  })
}

export async function saveZip(
  files: Array<{ name: string; blob: Blob }>,
  zipName: string
) {
  const names = uniqueNames(files.map(({ name }) => name))
  const zip = await createZip(
    await Promise.all(
      files.map(async ({ blob }, i) => ({
        name: names[i],
        bytes: new Uint8Array(await blob.arrayBuffer()),
      }))
    )
  )
  downloadBytes(zip, zipName, "application/zip")
}

export function useImageBatch(
  run: (file: File) => Promise<ImageResult>,
  key: string
) {
  const [items, setItems] = useState<BatchItem[]>([])
  const running = useRef(new Set<number>())
  const nextId = useRef(0)
  const thumbs = useRef(new Map<number, string>())

  useEffect(() => {
    const known = thumbs.current
    return () => known.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const patch = (id: number, change: Partial<BatchItem>) =>
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...change } : item))
    )

  const start = useEffectEvent((item: BatchItem) => {
    running.current.add(item.id)
    const finish = (change: Partial<BatchItem>) => {
      running.current.delete(item.id)
      patch(item.id, { ...change, doneKey: key })
    }
    run(item.file).then(
      (result) => finish({ result, error: "" }),
      (error) =>
        finish({
          result: null,
          error: errorMessage(error, "This image could not be processed"),
        })
    )
  })

  useEffect(() => {
    const free = workerCount() - running.current.size
    items
      .filter(({ id, doneKey }) => doneKey !== key && !running.current.has(id))
      .slice(0, Math.max(0, free))
      .forEach((item) => start(item))
  }, [items, key])

  const add = (files: File[]) => {
    const added = files.map((file) => ({
      id: ++nextId.current,
      file,
      thumb: null,
      result: null,
      error: "",
      doneKey: null,
    }))
    setItems((current) => [...current, ...added])
    for (const { id, file } of added) {
      viewableBlob(file, file.name, 160).then(
        (blob) => {
          const thumb = URL.createObjectURL(blob)
          thumbs.current.set(id, thumb)
          patch(id, { thumb })
        },
        () => {}
      )
    }
  }

  const forget = (id: number) => {
    const url = thumbs.current.get(id)
    if (url) URL.revokeObjectURL(url)
    thumbs.current.delete(id)
  }

  const remove = (id: number) => {
    forget(id)
    setItems((current) => current.filter((item) => item.id !== id))
  }

  const clear = () => {
    items.forEach(({ id }) => forget(id))
    setItems([])
  }

  const done = items.filter(({ result, doneKey }) => result && doneKey === key)
  const pending = items.filter(({ doneKey }) => doneKey !== key).length

  const downloadAll = (zipName: string) =>
    saveZip(
      done.map(({ result }) => ({ name: result!.name, blob: result!.blob })),
      zipName
    )

  return { items, add, remove, clear, done, pending, downloadAll }
}
