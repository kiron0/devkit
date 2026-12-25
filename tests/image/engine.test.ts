import sharp from "sharp"

import {
  decodePnm,
  decodeQoi,
  decodeTga,
  encodeBmp,
  encodeIndexedPng,
  encodePpm,
  encodeQoi,
  encodeTga,
  encodeTiff,
  readJpegOrientation,
  setJpegDensity,
  stripJpegMetadata,
} from "@/lib/image/binary-formats"
import { insetCells, planCollage, splitBoxes } from "@/lib/image/collage"
import { largestBox, moveBox, resizeBox } from "@/lib/image/crop-math"
import {
  adjust,
  applyEffect,
  EFFECTS,
  NO_ADJUSTMENTS,
} from "@/lib/image/effects"
import { isAnimated, outputName, sniffFormat } from "@/lib/image/formats"
import {
  crop,
  ellipseMask,
  flip,
  rotateQuarter,
  straighten,
} from "@/lib/image/geometry"
import { encodeGif } from "@/lib/image/gif"
import { decodeClearPng } from "@/lib/image/png-decode"
import {
  layoutSheet,
  millimetersToPixels,
  PAPER_SIZES,
} from "@/lib/image/presets"
import { quantize } from "@/lib/image/quantize"
import { createRaster, flatten, type Raster } from "@/lib/image/raster"
import { applyRecipe } from "@/lib/image/recipe"
import { resizeRaster, targetSize } from "@/lib/image/resize"
import { highestPassing, similarity } from "@/lib/image/similarity"

function picture(width: number, height: number, clear = false): Raster {
  const raster = createRaster(width, height)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = (y * width + x) * 4
      raster.data[at] = (x * 255) / Math.max(1, width - 1)
      raster.data[at + 1] = (y * 255) / Math.max(1, height - 1)
      raster.data[at + 2] = (x * 7 + y * 13) % 256
      raster.data[at + 3] = clear ? (x * 5 + y * 3) % 256 : 255
    }
  }
  return raster
}

async function readWithSharp(bytes: Uint8Array) {
  const { data, info } = await sharp(bytes)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return { width: info.width, height: info.height, data: Array.from(data) }
}

const plain = ({ width, height, data }: Raster) => ({
  width,
  height,
  data: Array.from(data),
})

describe("file formats", () => {
  test("recognizes images by content, not by name", async () => {
    const source = sharp({
      create: { width: 8, height: 8, channels: 3, background: "#c2410c" },
    })
    for (const format of ["jpeg", "png", "webp", "avif", "tiff"] as const) {
      const bytes = await source.clone().toFormat(format).toBuffer()
      expect(sniffFormat(new Uint8Array(bytes), "wrong.txt")).toBe(format)
    }
    const raster = picture(4, 4)
    expect(sniffFormat(encodeBmp(raster))).toBe("bmp")
    expect(sniffFormat(encodeQoi(raster))).toBe("qoi")
    expect(sniffFormat(encodePpm(raster))).toBe("ppm")
    expect(sniffFormat(encodeTga(raster), "a.tga")).toBe("tga")
    expect(sniffFormat(new TextEncoder().encode("<svg></svg>"))).toBe("svg")
    expect(sniffFormat(new TextEncoder().encode("hello"), "a.png")).toBeNull()
    const heic = new TextEncoder().encode("\0\0\0\x18ftypheic\0\0\0\0mif1heic")
    expect(sniffFormat(heic)).toBe("heic")
  })

  test("names files after the new format", () => {
    expect(outputName("trip.photo.HEIC", "jpeg")).toBe("trip.photo.jpg")
    expect(outputName("logo", "webp", "-small")).toBe("logo-small.webp")
  })

  test.each([false, true])(
    "TIFF, QOI and TGA keep every pixel (transparency %s)",
    async (clear) => {
      const raster = picture(37, 23, clear)
      expect(await readWithSharp(await encodeTiff(raster))).toEqual(
        plain(raster)
      )
      expect(plain(decodeQoi(encodeQoi(raster)))).toEqual(plain(raster))
      expect(plain(decodeTga(encodeTga(raster)))).toEqual(plain(raster))
    }
  )

  test("QOI matches hand-worked bytes from the specification", () => {
    const raster = createRaster(2, 1)
    raster.data.set([0, 0, 0, 255, 255, 0, 0, 255])
    expect(Array.from(encodeQoi(raster).slice(14))).toEqual([
      0xc0, 0x5a, 0, 0, 0, 0, 0, 0, 0, 1,
    ])
  })

  test("PNM reads binary, text and bitmap files", () => {
    const raster = picture(5, 4)
    expect(plain(decodePnm(encodePpm(raster)))).toEqual(plain(raster))
    const text = new TextEncoder().encode("P2 # note\n2 1\n15\n0 15\n")
    expect(Array.from(decodePnm(text).data)).toEqual([
      0, 0, 0, 255, 255, 255, 255, 255,
    ])
    const bitmap = new Uint8Array([
      ...new TextEncoder().encode("P4\n3 1\n"),
      0b10100000,
    ])
    expect(
      Array.from(decodePnm(bitmap).data).filter((_, i) => i % 4 === 0)
    ).toEqual([0, 255, 0])
  })

  test("reads PNG transparency exactly", async () => {
    const raster = picture(31, 17, true)
    const png = await sharp(raster.data, {
      raw: { width: 31, height: 17, channels: 4 },
    })
      .png()
      .toBuffer()
    const decoded = await decodeClearPng(new Uint8Array(png))
    expect(plain(decoded!)).toEqual(plain(raster))
  })

  test("palette PNG keeps images with few colors exactly", async () => {
    const raster = createRaster(40, 30)
    const colors = [
      [194, 65, 12, 255],
      [20, 20, 21, 128],
      [0, 0, 0, 0],
      [250, 250, 250, 255],
      [1, 2, 3, 255],
    ]
    for (let i = 0; i < 1200; i++) raster.data.set(colors[(i * 7) % 5], i * 4)
    const image = quantize(raster, 256)
    expect(image.exact).toBe(true)
    expect(await readWithSharp(await encodeIndexedPng(image))).toEqual(
      plain(raster)
    )
  })

  test("reduces a full-color image to 256 colors that still look alike", async () => {
    const raster = picture(160, 120)
    const image = quantize(raster, 256)
    expect(image.palette.length / 4).toBeLessThanOrEqual(256)
    const { data } = await readWithSharp(await encodeIndexedPng(image))
    const after = createRaster(160, 120)
    after.data.set(data)
    expect(similarity(raster, after)).toBeGreaterThan(0.85)
  })

  test("GIF frames decode in another program", async () => {
    const frame = picture(300, 200)
    const gif = encodeGif([
      { raster: frame, delay: 10 },
      { raster: flip(frame, true, false), delay: 10 },
    ])
    expect(isAnimated(gif, "gif")).toBe(true)
    const info = await sharp(gif, { animated: true }).metadata()
    expect(info).toMatchObject({ pages: 2, width: 300, pageHeight: 200 })
    const still = encodeGif([{ raster: frame }], null)
    expect(isAnimated(still, "gif")).toBe(false)
    const { palette, indices } = quantize(frame, 256)
    const expected = Array.from(indices).flatMap((index) =>
      Array.from(palette.subarray(index * 4, index * 4 + 4))
    )
    expect((await readWithSharp(still)).data).toEqual(expected)
  })

  test("removes JPEG details but keeps the pixels and orientation", async () => {
    const jpeg = await sharp(picture(24, 16).data, {
      raw: { width: 24, height: 16, channels: 4 },
    })
      .withExif({ IFD0: { Artist: "Somebody", Copyright: "Private" } })
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer()
    const cleaned = stripJpegMetadata(new Uint8Array(jpeg))
    expect(Buffer.from(cleaned).includes("Somebody")).toBe(false)
    expect(readJpegOrientation(cleaned)).toBe(6)
    expect(await readWithSharp(cleaned)).toEqual(await readWithSharp(jpeg))
  })

  test("writes the print size into a JPEG", async () => {
    const jpeg = await sharp(picture(8, 8).data, {
      raw: { width: 8, height: 8, channels: 4 },
    })
      .jpeg()
      .toBuffer()
    const info = await sharp(
      setJpegDensity(new Uint8Array(jpeg), 300)
    ).metadata()
    expect(info.density).toBe(300)
  })
})

describe("resizing", () => {
  test("keeps flat color exact and does not darken soft edges", () => {
    const raster = createRaster(64, 64)
    for (let i = 0; i < 64 * 64; i++) {
      raster.data.set(i % 64 < 32 ? [200, 60, 20, 255] : [0, 0, 0, 0], i * 4)
    }
    for (const side of [16, 100]) {
      const { data } = resizeRaster(raster, side, side)
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 8) continue
        expect(Math.abs(data[i] - 200)).toBeLessThanOrEqual(2)
        expect(Math.abs(data[i + 1] - 60)).toBeLessThanOrEqual(2)
      }
    }
  })

  test("averages light, not numbers, when it shrinks", () => {
    const raster = createRaster(64, 64)
    for (let i = 0; i < 64 * 64; i++) {
      const value = (i + Math.floor(i / 64)) % 2 ? 255 : 0
      raster.data.set([value, value, value, 255], i * 4)
    }
    const { data } = resizeRaster(raster, 8, 8)
    expect(Math.abs(data[(4 * 8 + 4) * 4] - 188)).toBeLessThanOrEqual(3)
  })

  test("works out target sizes", () => {
    expect(targetSize(3000, 2000, { mode: "percent", percent: 25 })).toEqual({
      width: 750,
      height: 500,
    })
    expect(
      targetSize(3000, 2000, { mode: "fit", width: 1200, height: 1200 })
    ).toEqual({ width: 1200, height: 800 })
    expect(
      targetSize(300, 200, { mode: "fit", width: 1200, enlarge: false })
    ).toEqual({ width: 300, height: 200 })
    expect(targetSize(300, 200, { mode: "fill", width: 500 })).toEqual({
      width: 500,
      height: 333,
    })
  })

  test("fills or pads a frame without changing its size", () => {
    const wide = picture(200, 100)
    for (const mode of ["fill", "pad", "exact"] as const) {
      for (const pad of ["#ff0000", "blur", "transparent"]) {
        const out = applyRecipe(wide, {
          resize: { mode, width: 80, height: 80, pad },
        })
        expect([out.width, out.height]).toEqual([80, 80])
      }
    }
    const padded = applyRecipe(wide, {
      resize: { mode: "pad", width: 80, height: 80, pad: "#ff0000" },
    })
    expect(Array.from(padded.data.slice(0, 4))).toEqual([255, 0, 0, 255])
  })
})

describe("editing", () => {
  test("turning and flipping never lose pixels", () => {
    const raster = picture(7, 5, true)
    let turned = raster
    for (let i = 0; i < 4; i++) turned = rotateQuarter(turned, 1)
    expect(plain(turned)).toEqual(plain(raster))
    expect(plain(rotateQuarter(rotateQuarter(raster, 1), 3))).toEqual(
      plain(raster)
    )
    expect(plain(rotateQuarter(raster, 2))).toEqual(
      plain(flip(raster, true, true))
    )
    const right = rotateQuarter(raster, 1)
    expect([right.width, right.height]).toEqual([5, 7])
    expect(Array.from(right.data.slice(16, 20))).toEqual(
      Array.from(raster.data.slice(0, 4))
    )
  })

  test("straightening keeps the size and leaves no empty corners", () => {
    const out = straighten(picture(60, 40), 12)
    expect([out.width, out.height]).toEqual([60, 40])
    for (let i = 3; i < out.data.length; i += 4) {
      expect(out.data[i]).toBe(255)
    }
  })

  test("a round crop clears the corners and keeps the center", () => {
    const { data } = ellipseMask(picture(50, 50))
    expect(data[3]).toBe(0)
    expect(data[(25 * 50 + 25) * 4 + 3]).toBe(255)
  })

  test("puts a color behind clear areas", () => {
    const raster = createRaster(1, 2)
    raster.data.set([0, 0, 0, 0, 0, 0, 0, 128])
    const { data } = flatten(raster, "#ffffff")
    expect(Array.from(data.slice(0, 4))).toEqual([255, 255, 255, 255])
    expect(data[4]).toBe(127)
  })

  test("every effect returns an image of the same size and keeps opacity", () => {
    const raster = picture(48, 32)
    for (const { id } of EFFECTS) {
      const out = applyEffect(raster, id)
      expect([out.width, out.height]).toEqual([48, 32])
      expect(out.data[3]).toBe(255)
      if (id !== "none") {
        expect(Array.from(out.data)).not.toEqual(Array.from(raster.data))
      }
    }
  })

  test("adjustments go the right way", () => {
    const raster = createRaster(1, 1)
    raster.data.set([120, 100, 80, 255])
    const change = (part: Partial<typeof NO_ADJUSTMENTS>) =>
      adjust(raster, { ...NO_ADJUSTMENTS, ...part }).data
    expect(change({ brightness: 40 })[0]).toBeGreaterThan(120)
    expect(change({ brightness: -40 })[0]).toBeLessThan(120)
    const gray = change({ saturation: -100 })
    expect(gray[0] - gray[2]).toBeLessThanOrEqual(1)
    const warm = change({ warmth: 60 })
    expect(warm[0]).toBeGreaterThan(120)
    expect(warm[2]).toBeLessThan(80)
  })
})

describe("crop box", () => {
  const box = { x: 0.2, y: 0.2, width: 0.4, height: 0.4 }

  test("stays inside the picture", () => {
    expect(moveBox(box, 5, -5)).toMatchObject({ x: 0.6, y: 0 })
    const big = resizeBox(box, "se", 5, 5, null)
    expect(big.x + big.width).toBeCloseTo(1)
    expect(big.y + big.height).toBeCloseTo(1)
  })

  test.each(["n", "s", "e", "w", "ne", "nw", "se", "sw"] as const)(
    "keeps its shape when %s is dragged",
    (handle) => {
      const next = resizeBox(box, handle, 0.13, 0.07, 1.5)
      expect(next.width / next.height).toBeCloseTo(1.5)
      expect(next.x).toBeGreaterThanOrEqual(-1e-9)
      expect(next.y).toBeGreaterThanOrEqual(-1e-9)
      expect(next.x + next.width).toBeLessThanOrEqual(1 + 1e-9)
      expect(next.y + next.height).toBeLessThanOrEqual(1 + 1e-9)
    }
  )

  test("finds the largest box of a shape", () => {
    expect(largestBox(2)).toEqual({ x: 0, y: 0.25, width: 1, height: 0.5 })
    expect(largestBox(0.5)).toEqual({ x: 0.25, y: 0, width: 0.5, height: 1 })
  })
})

describe("layouts", () => {
  test("split pieces join back into the whole image", () => {
    const raster = picture(101, 67)
    const joined = createRaster(101, 67)
    let area = 0
    for (const box of splitBoxes(101, 67, 3, 4)) {
      const x = Math.round(box.x * 101)
      const y = Math.round(box.y * 67)
      const piece = crop(raster, {
        x,
        y,
        width: box.width * 101,
        height: box.height * 67,
      })
      area += piece.width * piece.height
      for (let row = 0; row < piece.height; row++) {
        joined.data.set(
          piece.data.slice(row * piece.width * 4, (row + 1) * piece.width * 4),
          ((y + row) * 101 + x) * 4
        )
      }
    }
    expect(area).toBe(101 * 67)
    expect(plain(joined)).toEqual(plain(raster))
  })

  test.each(["grid", "feature", "row", "column"] as const)(
    "%s collage fills the frame",
    (layout) => {
      for (const count of [1, 2, 3, 5, 7]) {
        const ratios = Array.from({ length: count }, (_, i) => 0.7 + i * 0.2)
        const { cells } = planCollage(layout, ratios, 1)
        expect(cells).toHaveLength(count)
        const covered = cells.reduce((sum, c) => sum + c.width * c.height, 0)
        expect(covered).toBeCloseTo(1)
        for (const cell of insetCells(cells, 1000, 800, 10, 20)) {
          expect(cell.x).toBeGreaterThanOrEqual(20)
          expect(cell.x + cell.width).toBeLessThanOrEqual(981)
          expect(cell.y + cell.height).toBeLessThanOrEqual(781)
        }
      }
    }
  )

  test("passport sheets hold the usual number of copies", () => {
    const paper = PAPER_SIZES[0]
    const euro = layoutSheet({ width: 35, height: 45 }, paper)
    expect(euro.columns * euro.rows).toBe(8)
    const usa = layoutSheet({ width: 50.8, height: 50.8 }, paper)
    expect(usa.columns * usa.rows).toBe(2)
    expect(millimetersToPixels(35, 300)).toBe(413)
    expect(millimetersToPixels(50.8, 300)).toBe(600)
  })

  test("finds the highest value that passes", async () => {
    const found = await highestPassing(10, 95, async (v) => v <= 61)
    expect(found).toBeGreaterThanOrEqual(59)
    expect(found).toBeLessThanOrEqual(61)
    expect(await highestPassing(10, 95, async () => false)).toBeNull()
  })
})
