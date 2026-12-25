export interface ZipEntry {
  name: string
  isDirectory: boolean
  size: number
  compressedSize: number
  modified: Date
  crc: number
  method: number
  encrypted: boolean
  dataOffset: number
}

const LOCAL_SIGNATURE = 0x04034b50
const CENTRAL_SIGNATURE = 0x02014b50
const END_SIGNATURE = 0x06054b50

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

export async function pipeBytes(
  bytes: Uint8Array,
  stream: CompressionStream | DecompressionStream
): Promise<Uint8Array<ArrayBuffer>> {
  const writer = stream.writable.getWriter()
  const written = writer
    .write(bytes as BufferSource)
    .then(() => writer.close())
    .catch(() => undefined)
  const chunks: Uint8Array[] = []
  let length = 0
  const reader = stream.readable.getReader()
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    length += value.length
  }
  await written
  const out = new Uint8Array(length)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.length
  }
  return out
}

function fromDosTime(date: number, time: number): Date {
  return new Date(
    1980 + (date >> 9),
    Math.max(0, ((date >> 5) & 15) - 1),
    Math.max(1, date & 31),
    time >> 11,
    (time >> 5) & 63,
    (time & 31) * 2
  )
}

function toDosTime(value: Date): [number, number] {
  const year = Math.min(2107, Math.max(1980, value.getFullYear()))
  return [
    ((year - 1980) << 9) | ((value.getMonth() + 1) << 5) | value.getDate(),
    (value.getHours() << 11) |
      (value.getMinutes() << 5) |
      (value.getSeconds() >> 1),
  ]
}

export function readZipEntries(bytes: Uint8Array): ZipEntry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let end = bytes.length - 22
  const lowest = Math.max(0, end - 0xffff)
  while (end >= lowest && view.getUint32(end, true) !== END_SIGNATURE) end--
  if (end < lowest || end < 0) throw new Error("This file is not a ZIP archive")

  const count = view.getUint16(end + 10, true)
  let offset = view.getUint32(end + 16, true)
  if (count === 0xffff || offset === 0xffffffff) {
    throw new Error(
      "ZIP64 archives (over 4 GB or 65,535 files) are not supported"
    )
  }

  const entries: ZipEntry[] = []
  for (let i = 0; i < count; i++) {
    if (
      offset + 46 > bytes.length ||
      view.getUint32(offset, true) !== CENTRAL_SIGNATURE
    ) {
      throw new Error("The ZIP file list is damaged")
    }
    const flags = view.getUint16(offset + 8, true)
    const nameLength = view.getUint16(offset + 28, true)
    const nameBytes = bytes.subarray(offset + 46, offset + 46 + nameLength)
    let name: string
    try {
      name = new TextDecoder("utf-8", { fatal: true }).decode(nameBytes)
    } catch {
      name = new TextDecoder("windows-1252").decode(nameBytes)
    }
    entries.push({
      name,
      isDirectory: name.endsWith("/"),
      size: view.getUint32(offset + 24, true),
      compressedSize: view.getUint32(offset + 20, true),
      modified: fromDosTime(
        view.getUint16(offset + 14, true),
        view.getUint16(offset + 12, true)
      ),
      crc: view.getUint32(offset + 16, true),
      method: view.getUint16(offset + 10, true),
      encrypted: (flags & 1) === 1,
      dataOffset: view.getUint32(offset + 42, true),
    })
    offset +=
      46 +
      nameLength +
      view.getUint16(offset + 30, true) +
      view.getUint16(offset + 32, true)
  }
  return entries
}

export async function extractZipEntry(
  bytes: Uint8Array,
  entry: ZipEntry
): Promise<Uint8Array> {
  if (entry.encrypted) throw new Error(`${entry.name} is password-protected`)
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (view.getUint32(entry.dataOffset, true) !== LOCAL_SIGNATURE) {
    throw new Error(`${entry.name} has a damaged header`)
  }
  const start =
    entry.dataOffset +
    30 +
    view.getUint16(entry.dataOffset + 26, true) +
    view.getUint16(entry.dataOffset + 28, true)
  const data = bytes.subarray(start, start + entry.compressedSize)
  if (entry.method !== 0 && entry.method !== 8) {
    throw new Error(
      `${entry.name} uses unsupported compression ${entry.method}`
    )
  }
  const out =
    entry.method === 0
      ? data.slice()
      : await pipeBytes(data, new DecompressionStream("deflate-raw"))
  if (crc32(out) !== entry.crc) {
    throw new Error(`${entry.name} is corrupt: its checksum does not match`)
  }
  return out
}

export async function createZip(
  files: Array<{ name: string; bytes: Uint8Array; modified?: Date }>
): Promise<Uint8Array> {
  const chunks: Uint8Array[] = []
  const directory: Uint8Array[] = []
  let offset = 0

  for (const file of files) {
    const name = new TextEncoder().encode(file.name)
    const deflated = await pipeBytes(
      file.bytes,
      new CompressionStream("deflate-raw")
    )
    const useDeflate = deflated.length < file.bytes.length
    const data = useDeflate ? deflated : file.bytes
    const [date, time] = toDosTime(file.modified ?? new Date())
    const crc = crc32(file.bytes)

    const header = (signature: number, size: number) => {
      const block = new Uint8Array(size + name.length)
      const view = new DataView(block.buffer)
      const shift = signature === CENTRAL_SIGNATURE ? 2 : 0
      view.setUint32(0, signature, true)
      if (shift) view.setUint16(4, 20, true)
      view.setUint16(4 + shift, 20, true)
      view.setUint16(6 + shift, 0x0800, true)
      view.setUint16(8 + shift, useDeflate ? 8 : 0, true)
      view.setUint16(10 + shift, time, true)
      view.setUint16(12 + shift, date, true)
      view.setUint32(14 + shift, crc, true)
      view.setUint32(18 + shift, data.length, true)
      view.setUint32(22 + shift, file.bytes.length, true)
      view.setUint16(26 + shift, name.length, true)
      if (shift) view.setUint32(42, offset, true)
      block.set(name, size)
      return block
    }

    const local = header(LOCAL_SIGNATURE, 30)
    directory.push(header(CENTRAL_SIGNATURE, 46))
    chunks.push(local, data)
    offset += local.length + data.length
  }

  const directorySize = directory.reduce((sum, block) => sum + block.length, 0)
  const end = new Uint8Array(22)
  const view = new DataView(end.buffer)
  view.setUint32(0, END_SIGNATURE, true)
  view.setUint16(8, files.length, true)
  view.setUint16(10, files.length, true)
  view.setUint32(12, directorySize, true)
  view.setUint32(16, offset, true)

  const out = new Uint8Array(offset + directorySize + 22)
  let cursor = 0
  for (const chunk of [...chunks, ...directory, end]) {
    out.set(chunk, cursor)
    cursor += chunk.length
  }
  return out
}
