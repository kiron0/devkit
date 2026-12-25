import { act, fireEvent, render, screen } from "@testing-library/react"

import { convertImage } from "@/lib/image/client"
import type { ImageResult } from "@/lib/image/protocol"
import { ImageCompressor } from "@/components/tools/image-compressor"
import { ImageConverter } from "@/components/tools/image-converter"
import { ImageResizer } from "@/components/tools/image-resizer"
import { changeLabel } from "@/components/tools/shared/image/image-results"
import { uniqueNames } from "@/components/tools/shared/image/use-image-batch"

vi.mock("@/lib/image/client", () => ({
  convertImage: vi.fn(),
  shrinkSvg: vi.fn(),
  viewableBlob: vi.fn(async (blob: Blob) => blob),
  workerCount: () => 2,
}))

const convert = vi.mocked(convertImage)

const photo = (name: string, size: number) =>
  new File([new Uint8Array(size)], name, { type: "image/jpeg" })

const result = (name: string, size: number): ImageResult => ({
  blob: new Blob([new Uint8Array(size)]),
  name,
  format: "jpeg",
  width: 800,
  height: 600,
  quality: 80,
  lossless: false,
  kept: false,
  notes: [],
})

async function addFiles(files: File[]) {
  const input = document.querySelector<HTMLInputElement>("input[type=file]")!
  await act(async () => {
    fireEvent.change(input, { target: { files } })
    await vi.advanceTimersByTimeAsync(50)
  })
}

const wait = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })

describe("image batch tools", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    convert.mockReset()
    convert.mockImplementation(async (file) => ({
      ...result(file.name, Math.round(file.size / 4)),
      details: {
        width: 800,
        height: 600,
        format: "jpeg",
        animated: false,
        notes: [],
      },
    }))
  })

  afterEach(() => vi.useRealTimers())

  test("compressor finishes every file and adds up the savings", async () => {
    render(<ImageCompressor />)
    await addFiles([
      photo("a.jpg", 4000),
      photo("b.jpg", 4000),
      photo("c.jpg", 8000),
    ])
    await wait(400)
    expect(convert).toHaveBeenCalledTimes(3)
    expect(convert.mock.calls[0][2]).toMatchObject({
      format: "same",
      mode: "smart",
      keepSmaller: true,
    })
    expect(screen.getAllByText("75% smaller")).toHaveLength(4)
    expect(screen.getByRole("button", { name: "Download all" })).toBeEnabled()
  })

  test("compressor starts again once when a setting changes", async () => {
    render(<ImageCompressor />)
    await addFiles([photo("a.jpg", 4000)])
    await wait(400)
    fireEvent.click(screen.getByRole("button", { name: "No loss" }))
    await wait(2000)
    expect(convert).toHaveBeenCalledTimes(2)
    expect(convert.mock.calls[1][2]).toMatchObject({ mode: "lossless" })
  })

  test("a damaged file shows its error and does not block the others", async () => {
    convert.mockRejectedValueOnce(new Error("This JPG file is damaged"))
    render(<ImageConverter />)
    await addFiles([photo("bad.jpg", 100), photo("good.jpg", 4000)])
    await wait(400)
    expect(screen.getByText("This JPG file is damaged")).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Download good.jpg" })
    ).toBeInTheDocument()
  })

  test("converter keeps the best quality unless asked", async () => {
    render(<ImageConverter />)
    await addFiles([photo("a.jpg", 100)])
    await wait(400)
    expect(convert.mock.calls[0][2]).toMatchObject({
      format: "jpeg",
      mode: "lossless",
    })
  })

  test("resizer sends the size, and a removed file is not listed", async () => {
    render(<ImageResizer />)
    await addFiles([photo("a.jpg", 100)])
    await wait(400)
    expect(convert.mock.calls[0][1]).toEqual({
      resize: { mode: "percent", percent: 50 },
    })
    fireEvent.click(screen.getByRole("button", { name: "To fit inside" }))
    await wait(400)
    expect(convert.mock.lastCall![1]).toEqual({
      resize: { mode: "fit", width: 1200, height: 1200, enlarge: false },
    })
    fireEvent.click(screen.getByRole("button", { name: "Remove a.jpg" }))
    expect(screen.queryByLabelText("Results")).not.toBeInTheDocument()
  })

  test("names and labels are clear", () => {
    expect(uniqueNames(["a.jpg", "A.jpg", "a.jpg", "b"])).toEqual([
      "a.jpg",
      "A-2.jpg",
      "a-3.jpg",
      "b",
    ])
    expect(changeLabel(1000, 250)).toBe("75% smaller")
    expect(changeLabel(1000, 999)).toBe("under 1% smaller")
    expect(changeLabel(1000, 1200)).toBe("20% larger")
    expect(changeLabel(1000, 7300)).toBe("7.3× larger")
    expect(changeLabel(5, 5)).toBe("Same size")
  })
})
