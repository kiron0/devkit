import { useEffect, useRef, useState } from "react"

import { openImage, type OpenImage } from "@/lib/image/client"
import { errorMessage } from "@/components/tools/shared/panel-basics"

export interface CurrentImage {
  file: File
  image: OpenImage
}

export function useOpenImage(options: { svgSide?: number } = {}) {
  const [current, setCurrent] = useState<CurrentImage | null>(null)
  const [opening, setOpening] = useState(false)
  const [error, setError] = useState("")
  const held = useRef<OpenImage | null>(null)

  useEffect(
    () => () => {
      held.current?.close()
      held.current = null
    },
    []
  )

  const open = async (file: File): Promise<CurrentImage | null> => {
    setOpening(true)
    setError("")
    try {
      const image = await openImage(file, options)
      held.current?.close()
      held.current = image
      const next = { file, image }
      setCurrent(next)
      return next
    } catch (err) {
      setError(errorMessage(err, "This image could not be opened"))
      return null
    } finally {
      setOpening(false)
    }
  }

  const close = () => {
    held.current?.close()
    held.current = null
    setCurrent(null)
  }

  return { current, opening, error, setError, open, close }
}
