"use client"

import { useRef, type ReactNode } from "react"

import { HANDLES, moveBox, resizeBox, type Handle } from "@/lib/image/crop-math"
import type { Box } from "@/lib/image/raster"
import { cn } from "@/lib/utils"

const PLACES: Record<Handle, string> = {
  nw: "left-0 top-0 cursor-nwse-resize",
  n: "left-1/2 top-0 cursor-ns-resize",
  ne: "left-full top-0 cursor-nesw-resize",
  e: "left-full top-1/2 cursor-ew-resize",
  se: "left-full top-full cursor-nwse-resize",
  s: "left-1/2 top-full cursor-ns-resize",
  sw: "left-0 top-full cursor-nesw-resize",
  w: "left-0 top-1/2 cursor-ew-resize",
}

interface CropBoxProps {
  box: Box
  aspect: number | null
  frameWidth: number
  frameHeight: number
  round?: boolean
  guide?: ReactNode
  onChange: (box: Box) => void
  onDone?: () => void
}

export function CropBox({
  box,
  aspect,
  frameWidth,
  frameHeight,
  round,
  guide,
  onChange,
  onDone,
}: CropBoxProps) {
  const frame = useRef<HTMLDivElement>(null)
  const grab = useRef<{
    x: number
    y: number
    box: Box
    handle: Handle | null
  } | null>(null)
  const ratio = aspect ? (aspect * frameHeight) / frameWidth : null

  const begin = (event: React.PointerEvent, handle: Handle | null) => {
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    grab.current = { x: event.clientX, y: event.clientY, box, handle }
  }

  const drag = (event: React.PointerEvent) => {
    if (!grab.current || !frame.current) return
    const { width, height } = frame.current.getBoundingClientRect()
    const { x, y, box: from, handle } = grab.current
    const dx = (event.clientX - x) / width
    const dy = (event.clientY - y) / height
    onChange(
      handle ? resizeBox(from, handle, dx, dy, ratio) : moveBox(from, dx, dy)
    )
  }

  const end = () => {
    if (!grab.current) return
    grab.current = null
    onDone?.()
  }

  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = event.altKey ? 0.002 : 0.02
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    onChange(
      event.shiftKey
        ? resizeBox(box, move[0] ? "e" : "s", move[0], move[1], ratio)
        : moveBox(box, move[0], move[1])
    )
    onDone?.()
  }

  return (
    <div ref={frame} className="absolute inset-0 touch-none">
      <div className="absolute inset-0 overflow-hidden rounded-[10px]">
        <div
          role="group"
          tabIndex={0}
          aria-label="Crop area. Arrow keys move it, Shift with arrow keys resizes it."
          onKeyDown={onKeyDown}
          onPointerDown={(event) => begin(event, null)}
          onPointerMove={drag}
          onPointerUp={end}
          onPointerCancel={end}
          className="focus-visible:outline-brand absolute cursor-move outline-2 -outline-offset-1 outline-white"
          style={{
            left: `${box.x * 100}%`,
            top: `${box.y * 100}%`,
            width: `${box.width * 100}%`,
            height: `${box.height * 100}%`,
            boxShadow: "0 0 0 100vmax rgba(0, 0, 0, 0.6)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            {round ? (
              <span className="absolute inset-0 rounded-[50%] border border-white/80" />
            ) : (
              <>
                <span className="absolute inset-y-0 left-1/3 w-1/3 border-x border-white/45" />
                <span className="absolute inset-x-0 top-1/3 h-1/3 border-y border-white/45" />
              </>
            )}
          </div>
          {guide}
        </div>
      </div>
      <div
        className="pointer-events-none absolute"
        style={{
          left: `${box.x * 100}%`,
          top: `${box.y * 100}%`,
          width: `${box.width * 100}%`,
          height: `${box.height * 100}%`,
        }}
      >
        {HANDLES.map((handle) => (
          <span
            key={handle}
            data-handle={handle}
            onPointerDown={(event) => begin(event, handle)}
            onPointerMove={drag}
            onPointerUp={end}
            onPointerCancel={end}
            className={cn(
              "pointer-events-auto absolute grid size-8 -translate-1/2 place-items-center",
              PLACES[handle]
            )}
          >
            <span className="size-3 rounded-full border-2 border-white bg-neutral-900 shadow" />
          </span>
        ))}
      </div>
    </div>
  )
}
