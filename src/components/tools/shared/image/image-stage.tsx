"use client"

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react"

import type { OpenImage } from "@/lib/image/client"
import type { ImageRecipe } from "@/lib/image/recipe"
import { cn } from "@/lib/utils"

export function paintBitmap(canvas: HTMLCanvasElement, bitmap: ImageBitmap) {
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  canvas.getContext("bitmaprenderer")?.transferFromImageBitmap(bitmap)
}

interface ImageStageProps {
  image: OpenImage
  recipe: ImageRecipe
  recipeKey?: string
  maxSide?: number
  label: string
  className?: string
  children?: (size: { width: number; height: number }) => ReactNode
  onError?: (error: unknown) => void
}

export function ImageStage({
  image,
  recipe,
  recipeKey,
  maxSide = 1100,
  label,
  className,
  children,
  onError,
}: ImageStageProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const latest = useRef({ image, recipe, key: "" })
  const busy = useRef(false)
  const closed = useRef(false)
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null
  )
  const key = recipeKey ?? JSON.stringify(recipe)

  const paint = useEffectEvent(async () => {
    latest.current = { image, recipe, key }
    if (busy.current) return
    busy.current = true
    try {
      let painted = null
      while (!closed.current && painted !== latest.current) {
        painted = latest.current
        const bitmap = await painted.image.render(painted.recipe, maxSide)
        if (closed.current || !canvas.current) return bitmap.close()
        const { width, height } = bitmap
        paintBitmap(canvas.current, bitmap)
        setSize((current) =>
          current?.width === width && current.height === height
            ? current
            : { width, height }
        )
      }
    } catch (error) {
      onError?.(error)
    } finally {
      busy.current = false
    }
  })

  useEffect(() => {
    closed.current = false
    return () => {
      closed.current = true
    }
  }, [])

  useEffect(() => {
    void paint()
  }, [image, key])

  return (
    <div
      className={cn("relative mx-auto w-full", className)}
      style={
        size
          ? {
              aspectRatio: `${size.width} / ${size.height}`,
              maxWidth: `min(${size.width}px, calc(64vh * ${size.width / size.height}))`,
            }
          : { aspectRatio: "3 / 2" }
      }
    >
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        className="image-checker outline-border absolute inset-0 size-full rounded-[10px] outline"
      />
      {size && children?.(size)}
    </div>
  )
}
