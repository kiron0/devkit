import type { Box } from "./raster"

export type CollageLayout = "grid" | "feature" | "row" | "column"

export interface CollagePlan {
  aspect: number
  cells: Box[]
}

export function planCollage(
  layout: CollageLayout,
  ratios: number[],
  aspect: number
): CollagePlan {
  const count = ratios.length
  if (layout === "row") {
    const total = ratios.reduce((sum, ratio) => sum + ratio, 0)
    let x = 0
    const cells = ratios.map((ratio) => {
      const width = ratio / total
      const cell = { x, y: 0, width, height: 1 }
      x += width
      return cell
    })
    return { aspect: total, cells }
  }
  if (layout === "column") {
    const total = ratios.reduce((sum, ratio) => sum + 1 / ratio, 0)
    let y = 0
    const cells = ratios.map((ratio) => {
      const height = 1 / ratio / total
      const cell = { x: 0, y, width: 1, height }
      y += height
      return cell
    })
    return { aspect: 1 / total, cells }
  }
  if (layout === "feature" && count > 1) {
    const rest = count - 1
    const wide = aspect >= 1
    const share = rest === 1 ? 0.5 : 0.64
    const others = Array.from({ length: rest }, (_, i) =>
      wide
        ? { x: share, y: i / rest, width: 1 - share, height: 1 / rest }
        : { x: i / rest, y: share, width: 1 / rest, height: 1 - share }
    )
    const main = wide
      ? { x: 0, y: 0, width: share, height: 1 }
      : { x: 0, y: 0, width: 1, height: share }
    return { aspect, cells: [main, ...others] }
  }
  const columns = Math.max(1, Math.round(Math.sqrt(count * aspect)))
  const rows = Math.ceil(count / columns)
  const cells = Array.from({ length: count }, (_, i) => {
    const row = Math.floor(i / columns)
    const inRow =
      row === rows - 1 ? count - columns * (rows - 1) : Math.min(columns, count)
    return {
      x: (i % columns) / inRow,
      y: row / rows,
      width: 1 / inRow,
      height: 1 / rows,
    }
  })
  return { aspect, cells }
}

export function insetCells(
  cells: Box[],
  width: number,
  height: number,
  gap: number,
  edge: number
): Box[] {
  const innerWidth = width - edge * 2 + gap
  const innerHeight = height - edge * 2 + gap
  return cells.map((cell) => {
    const left = Math.round(edge + cell.x * innerWidth)
    const top = Math.round(edge + cell.y * innerHeight)
    const right = Math.round(edge + (cell.x + cell.width) * innerWidth - gap)
    const bottom = Math.round(edge + (cell.y + cell.height) * innerHeight - gap)
    return {
      x: left,
      y: top,
      width: Math.max(1, right - left),
      height: Math.max(1, bottom - top),
    }
  })
}

export function splitBoxes(
  width: number,
  height: number,
  columns: number,
  rows: number
): Box[] {
  const edge = (i: number, parts: number, size: number) =>
    Math.round((i * size) / parts) / size
  const boxes: Box[] = []
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const x = edge(column, columns, width)
      const y = edge(row, rows, height)
      boxes.push({
        x,
        y,
        width: edge(column + 1, columns, width) - x,
        height: edge(row + 1, rows, height) - y,
      })
    }
  }
  return boxes
}
