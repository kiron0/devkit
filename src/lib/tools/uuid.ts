export type UuidVersion = "v1" | "v4" | "v6" | "v7" | "nil" | "max"

const GREGORIAN_OFFSET = BigInt("122192928000000000")

let lastTicks = BigInt(0)
let lastMillis = 0
let sequence = 0

function randomBytes(length: number): Uint8Array {
  return globalThis.crypto.getRandomValues(new Uint8Array(length))
}

function format(bytes: Uint8Array): string {
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-")
}

function stamp(bytes: Uint8Array, version: number): Uint8Array {
  bytes[6] = (bytes[6] & 0x0f) | (version << 4)
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  return bytes
}

function nextTicks(): string {
  const now = BigInt(Date.now()) * BigInt(10000) + GREGORIAN_OFFSET
  lastTicks = now > lastTicks ? now : lastTicks + BigInt(1)
  return lastTicks.toString(16).padStart(15, "0")
}

function gregorianTail(): string {
  const tail = randomBytes(8)
  tail[0] = (tail[0] & 0x3f) | 0x80
  tail[2] |= 0x01
  const hex = Array.from(tail, (b) => b.toString(16).padStart(2, "0")).join("")
  return `${hex.slice(0, 4)}-${hex.slice(4)}`
}

export function generateUuidV1(): string {
  const ticks = nextTicks()
  return `${ticks.slice(7)}-${ticks.slice(3, 7)}-1${ticks.slice(0, 3)}-${gregorianTail()}`
}

export function generateUuidV6(): string {
  const ticks = nextTicks()
  return `${ticks.slice(0, 8)}-${ticks.slice(8, 12)}-6${ticks.slice(12)}-${gregorianTail()}`
}

export function generateUuidV4(): string {
  return format(stamp(randomBytes(16), 4))
}

export function generateUuidV7(): string {
  const bytes = randomBytes(16)
  const now = Date.now()
  if (now > lastMillis) {
    lastMillis = now
    sequence = ((bytes[6] & 0x07) << 8) | bytes[7]
  } else if (++sequence > 0xfff) {
    lastMillis++
    sequence = 0
  }
  let millis = lastMillis
  for (let i = 5; i >= 0; i--) {
    bytes[i] = millis % 256
    millis = Math.floor(millis / 256)
  }
  bytes[6] = sequence >> 8
  bytes[7] = sequence & 0xff
  return format(stamp(bytes, 7))
}

export function generateUuid(version: UuidVersion): string {
  switch (version) {
    case "v1":
      return generateUuidV1()
    case "v6":
      return generateUuidV6()
    case "v7":
      return generateUuidV7()
    case "nil":
      return "00000000-0000-0000-0000-000000000000"
    case "max":
      return "ffffffff-ffff-ffff-ffff-ffffffffffff"
    default:
      return generateUuidV4()
  }
}
