import { clamp, type Box } from "./raster"

export type Handle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"

export const HANDLES: Handle[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"]

export const FULL_BOX: Box = { x: 0, y: 0, width: 1, height: 1 }

const SMALLEST = 0.02

export function moveBox(box: Box, dx: number, dy: number): Box {
  return {
    ...box,
    x: clamp(box.x + dx, 0, 1 - box.width),
    y: clamp(box.y + dy, 0, 1 - box.height),
  }
}

export function resizeBox(
  box: Box,
  handle: Handle,
  dx: number,
  dy: number,
  ratio: number | null
): Box {
  const west = handle.includes("w")
  const north = handle.includes("n")
  const sideways = west || handle.includes("e")
  const upright = north || handle.includes("s")
  const right = box.x + box.width
  const bottom = box.y + box.height

  let width = box.width
  let height = box.height
  if (sideways) width += west ? -dx : dx
  if (upright) height += north ? -dy : dy

  const anchorX = sideways ? (west ? right : box.x) : box.x + box.width / 2
  const anchorY = upright ? (north ? bottom : box.y) : box.y + box.height / 2
  const roomX = !sideways
    ? Math.min(anchorX, 1 - anchorX) * 2
    : west
      ? anchorX
      : 1 - anchorX
  const roomY = !upright
    ? Math.min(anchorY, 1 - anchorY) * 2
    : north
      ? anchorY
      : 1 - anchorY

  if (ratio) {
    if (sideways && upright) width = Math.max(width, height * ratio)
    else if (upright) width = height * ratio
    width = clamp(width, SMALLEST, Math.min(roomX, roomY * ratio))
    height = width / ratio
  } else {
    width = clamp(width, SMALLEST, roomX)
    height = clamp(height, SMALLEST, roomY)
  }

  return {
    x: !sideways ? anchorX - width / 2 : west ? anchorX - width : anchorX,
    y: !upright ? anchorY - height / 2 : north ? anchorY - height : anchorY,
    width,
    height,
  }
}

export function largestBox(ratio: number, around: Box = FULL_BOX): Box {
  const width = Math.min(1, ratio)
  const height = width / ratio
  return moveBox(
    {
      x: around.x + around.width / 2 - width / 2,
      y: around.y + around.height / 2 - height / 2,
      width,
      height,
    },
    0,
    0
  )
}
