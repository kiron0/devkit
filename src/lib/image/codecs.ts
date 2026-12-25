import type { EncodeOptions as AvifOptions } from "@jsquash/avif/meta.js"
import type { EncodeOptions as JxlOptions } from "@jsquash/jxl/meta.js"
import type { OptimiseOptions } from "@jsquash/oxipng/meta.js"

type Bytes = Uint8Array<ArrayBuffer>

const loaded = new Map<string, Promise<unknown>>()

function once<T>(name: string, load: () => Promise<T>): Promise<T> {
  const known = loaded.get(name) as Promise<T> | undefined
  if (known) return known
  const loading = load().catch((error) => {
    loaded.delete(name)
    throw error
  })
  loaded.set(name, loading)
  return loading
}

function output(result: Uint8Array | null): Bytes {
  if (!result) throw new Error("The encoder could not save this image")
  return new Uint8Array(result)
}

export async function saveAvif(
  image: ImageData,
  options: Partial<AvifOptions>
): Promise<Bytes> {
  const { defaultOptions } = await import("@jsquash/avif/meta.js")
  const encoder = await once("avif", async () => {
    const { default: create } =
      await import("@jsquash/avif/codec/enc/avif_enc.js")
    return create({ noInitialRun: true })
  })
  return output(
    encoder.encode(
      new Uint8Array(image.data.buffer),
      image.width,
      image.height,
      { ...defaultOptions, ...options }
    )
  )
}

export async function saveJxl(
  image: ImageData,
  options: Partial<JxlOptions>
): Promise<Bytes> {
  const { defaultOptions } = await import("@jsquash/jxl/meta.js")
  const encoder = await once("jxl", async () => {
    const { default: create } =
      await import("@jsquash/jxl/codec/enc/jxl_enc.js")
    return create({ noInitialRun: true })
  })
  return output(
    encoder.encode(image.data, image.width, image.height, {
      ...defaultOptions,
      ...options,
    })
  )
}

async function loadOxipng() {
  const codec = await import("@jsquash/oxipng/codec/pkg/squoosh_oxipng.js")
  await codec.default()
  return codec
}

export async function savePng(
  image: ImageData,
  { level = 2, optimiseAlpha = true }: Partial<OptimiseOptions> = {}
): Promise<Bytes> {
  const codec = await once("oxipng", loadOxipng)
  return output(
    codec.optimise_raw(
      image.data,
      image.width,
      image.height,
      level,
      false,
      optimiseAlpha
    )
  )
}

export async function shrinkPng(bytes: Bytes, level = 2): Promise<Bytes> {
  const codec = await once("oxipng", loadOxipng)
  return output(codec.optimise(bytes, level, false, false))
}
