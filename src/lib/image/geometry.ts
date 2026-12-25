import {
  clamp,
  createRaster,
  parseColor,
  type Box,
  type Raster,
} from "./raster"

function words({ data }: Raster): Uint32Array {
  return new Uint32Array(data.buffer, data.byteOffset, data.length / 4)
}

export function rotateQuarter(source: Raster, turns: number): Raster {
  const quarter = ((turns % 4) + 4) % 4
  if (quarter === 0) return source
  const { width: w, height: h } = source
  const out = quarter === 2 ? createRaster(w, h) : createRaster(h, w)
  const from = words(source)
  const to = words(out)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const at =
        quarter === 1
          ? x * h + (h - 1 - y)
          : quarter === 2
            ? (h - 1 - y) * w + (w - 1 - x)
            : (w - 1 - x) * h + y
      to[at] = from[y * w + x]
    }
  }
  return out
}

export function flip(source: Raster, across: boolean, down: boolean): Raster {
  if (!across && !down) return source
  const { width: w, height: h } = source
  const out = createRaster(w, h)
  const from = words(source)
  const to = words(out)
  for (let y = 0; y < h; y++) {
    const row = down ? h - 1 - y : y
    for (let x = 0; x < w; x++) {
      to[y * w + x] = from[row * w + (across ? w - 1 - x : x)]
    }
  }
  return out
}

export function crop(source: Raster, box: Box): Raster {
  const x = clamp(Math.round(box.x), 0, source.width - 1)
  const y = clamp(Math.round(box.y), 0, source.height - 1)
  const width = clamp(Math.round(box.width), 1, source.width - x)
  const height = clamp(Math.round(box.height), 1, source.height - y)
  if (width === source.width && height === source.height) return source
  const out = createRaster(width, height)
  const from = words(source)
  const to = words(out)
  for (let row = 0; row < height; row++) {
    const start = (y + row) * source.width + x
    to.set(from.subarray(start, start + width), row * width)
  }
  return out
}

export function cropFraction(source: Raster, box: Box): Raster {
  return crop(source, {
    x: box.x * source.width,
    y: box.y * source.height,
    width: box.width * source.width,
    height: box.height * source.height,
  })
}

export function straightenScale(
  width: number,
  height: number,
  degrees: number
): number {
  const angle = Math.abs((degrees * Math.PI) / 180)
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  return Math.max(
    (width * cos + height * sin) / width,
    (width * sin + height * cos) / height
  )
}

function cubic(a: number, b: number, c: number, d: number, t: number): number {
  return (
    b +
    0.5 *
      t *
      (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)))
  )
}

export function straighten(source: Raster, degrees: number): Raster {
  if (!degrees) return source
  const { width: w, height: h, data } = source
  const zoom = straightenScale(w, h, degrees)
  const angle = (-degrees * Math.PI) / 180
  const cos = Math.cos(angle) / zoom
  const sin = Math.sin(angle) / zoom
  const out = createRaster(w, h)
  const cx = (w - 1) / 2
  const cy = (h - 1) / 2
  const rows = new Float64Array(16)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const sx = clamp((x - cx) * cos - (y - cy) * sin + cx, 0, w - 1)
      const sy = clamp((x - cx) * sin + (y - cy) * cos + cy, 0, h - 1)
      const left = Math.floor(sx)
      const top = Math.floor(sy)
      const tx = sx - left
      const ty = sy - top
      for (let row = 0; row < 4; row++) {
        const line = clamp(top + row - 1, 0, h - 1) * w
        const p0 = (line + Math.max(0, left - 1)) * 4
        const p1 = (line + left) * 4
        const p2 = (line + Math.min(w - 1, left + 1)) * 4
        const p3 = (line + Math.min(w - 1, left + 2)) * 4
        const a0 = data[p0 + 3]
        const a1 = data[p1 + 3]
        const a2 = data[p2 + 3]
        const a3 = data[p3 + 3]
        for (let c = 0; c < 3; c++) {
          rows[row * 4 + c] = cubic(
            data[p0 + c] * a0,
            data[p1 + c] * a1,
            data[p2 + c] * a2,
            data[p3 + c] * a3,
            tx
          )
        }
        rows[row * 4 + 3] = cubic(a0, a1, a2, a3, tx)
      }
      const at = (y * w + x) * 4
      const alpha = cubic(rows[3], rows[7], rows[11], rows[15], ty)
      if (alpha <= 0) continue
      for (let c = 0; c < 3; c++) {
        out.data[at + c] =
          cubic(rows[c], rows[4 + c], rows[8 + c], rows[12 + c], ty) / alpha
      }
      out.data[at + 3] = alpha
    }
  }
  return out
}

export function roundCorners(source: Raster, radius: number): Raster {
  const { width: w, height: h } = source
  const r = Math.min(radius, w / 2, h / 2)
  if (r <= 0) return source
  const out: Raster = { width: w, height: h, data: source.data.slice() }
  for (let y = 0; y < h; y++) {
    const dy = Math.max(r - (y + 0.5), y + 0.5 - (h - r), 0)
    if (dy === 0) continue
    for (let x = 0; x < w; x++) {
      const dx = Math.max(r - (x + 0.5), x + 0.5 - (w - r), 0)
      if (dx === 0) continue
      const inside = clamp(r - Math.hypot(dx, dy) + 0.5, 0, 1)
      if (inside < 1) out.data[(y * w + x) * 4 + 3] *= inside
    }
  }
  return out
}

export function ellipseMask(source: Raster): Raster {
  const { width: w, height: h } = source
  const out: Raster = { width: w, height: h, data: source.data.slice() }
  const rx = w / 2
  const ry = h / 2
  const edge = Math.min(rx, ry)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const distance = Math.hypot((x + 0.5 - rx) / rx, (y + 0.5 - ry) / ry)
      const inside = clamp((1 - distance) * edge + 0.5, 0, 1)
      if (inside < 1) out.data[(y * w + x) * 4 + 3] *= inside
    }
  }
  return out
}

export function fillRaster(
  width: number,
  height: number,
  color: string
): Raster {
  const out = createRaster(width, height)
  if (color === "transparent") return out
  const [r, g, b] = parseColor(color)
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = r
    out.data[i + 1] = g
    out.data[i + 2] = b
    out.data[i + 3] = 255
  }
  return out
}

export function drawOver(
  base: Raster,
  layer: Raster,
  left: number,
  top: number,
  opacity = 1
): void {
  const x0 = Math.round(left)
  const y0 = Math.round(top)
  for (let y = Math.max(0, -y0); y < layer.height; y++) {
    if (y + y0 >= base.height) break
    for (let x = Math.max(0, -x0); x < layer.width; x++) {
      if (x + x0 >= base.width) break
      const from = (y * layer.width + x) * 4
      const alpha = (layer.data[from + 3] / 255) * opacity
      if (alpha === 0) continue
      const to = ((y + y0) * base.width + x + x0) * 4
      const under = (base.data[to + 3] / 255) * (1 - alpha)
      const total = alpha + under
      for (let c = 0; c < 3; c++) {
        base.data[to + c] =
          (layer.data[from + c] * alpha + base.data[to + c] * under) / total
      }
      base.data[to + 3] = total * 255
    }
  }
}

export function addBorder(source: Raster, size: number, color: string): Raster {
  const width = Math.round(size)
  if (width <= 0) return source
  const out = fillRaster(
    source.width + width * 2,
    source.height + width * 2,
    color
  )
  drawOver(out, source, width, width)
  return out
}
