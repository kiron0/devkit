import { blake2b } from "@noble/hashes/blake2.js"
import { blake3 } from "@noble/hashes/blake3.js"
import { md5, ripemd160, sha1 } from "@noble/hashes/legacy.js"
import { sha224, sha256, sha384, sha512 } from "@noble/hashes/sha2.js"
import { sha3_256, sha3_512 } from "@noble/hashes/sha3.js"

import { bytesToHex } from "@/lib/tools/string-encoders"

interface IncrementalHash {
  update(bytes: Uint8Array): unknown
  digest(): Uint8Array
}

export interface HashAlgorithm {
  id: string
  name: string
  bits: number
  description: string
  broken: boolean
  create: () => IncrementalHash
}

export const HASH_ALGORITHMS: HashAlgorithm[] = [
  {
    id: "md5",
    name: "MD5",
    bits: 128,
    description: "Checksums only; collisions are trivial",
    broken: true,
    create: () => md5.create(),
  },
  {
    id: "sha1",
    name: "SHA-1",
    bits: 160,
    description: "Legacy; collisions are practical",
    broken: true,
    create: () => sha1.create(),
  },
  {
    id: "sha224",
    name: "SHA-224",
    bits: 224,
    description: "Truncated SHA-2",
    broken: false,
    create: () => sha224.create(),
  },
  {
    id: "sha256",
    name: "SHA-256",
    bits: 256,
    description: "The default choice",
    broken: false,
    create: () => sha256.create(),
  },
  {
    id: "sha384",
    name: "SHA-384",
    bits: 384,
    description: "Common in subresource integrity",
    broken: false,
    create: () => sha384.create(),
  },
  {
    id: "sha512",
    name: "SHA-512",
    bits: 512,
    description: "Longest SHA-2 digest",
    broken: false,
    create: () => sha512.create(),
  },
  {
    id: "sha3-256",
    name: "SHA3-256",
    bits: 256,
    description: "Keccak-based NIST standard",
    broken: false,
    create: () => sha3_256.create(),
  },
  {
    id: "sha3-512",
    name: "SHA3-512",
    bits: 512,
    description: "Longest SHA-3 digest",
    broken: false,
    create: () => sha3_512.create(),
  },
  {
    id: "blake2b",
    name: "BLAKE2b",
    bits: 512,
    description: "Fast on 64-bit machines",
    broken: false,
    create: () => blake2b.create(),
  },
  {
    id: "blake3",
    name: "BLAKE3",
    bits: 256,
    description: "Very fast tree hash",
    broken: false,
    create: () => blake3.create(),
  },
  {
    id: "ripemd160",
    name: "RIPEMD-160",
    bits: 160,
    description: "Used in Bitcoin addresses",
    broken: false,
    create: () => ripemd160.create(),
  },
]

function selectAlgorithms(ids: string[]): HashAlgorithm[] {
  return HASH_ALGORITHMS.filter((algorithm) => ids.includes(algorithm.id))
}

export function hashBytes(
  bytes: Uint8Array,
  ids: string[]
): Record<string, string> {
  return Object.fromEntries(
    selectAlgorithms(ids).map((algorithm) => {
      const state = algorithm.create()
      state.update(bytes)
      return [algorithm.id, bytesToHex(state.digest())]
    })
  )
}

export function hashText(text: string, ids: string[]): Record<string, string> {
  return hashBytes(Uint8Array.from(new TextEncoder().encode(text)), ids)
}

const CHUNK_SIZE = 4 * 1024 * 1024

export async function hashFile(
  file: Blob,
  ids: string[],
  onProgress?: (fraction: number) => void
): Promise<Record<string, string>> {
  const states = selectAlgorithms(ids).map((algorithm) => ({
    id: algorithm.id,
    state: algorithm.create(),
  }))
  for (let offset = 0; offset < file.size; offset += CHUNK_SIZE) {
    const chunk = new Uint8Array(
      await file.slice(offset, offset + CHUNK_SIZE).arrayBuffer()
    )
    for (const { state } of states) state.update(chunk)
    onProgress?.(Math.min(1, (offset + CHUNK_SIZE) / file.size))
  }
  return Object.fromEntries(
    states.map(({ id, state }) => [id, bytesToHex(state.digest())])
  )
}
