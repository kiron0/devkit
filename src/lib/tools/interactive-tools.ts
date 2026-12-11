export function csprngInt(maxExclusive: number): number {
  if (maxExclusive <= 1) return 0
  const maxUint32 = 0x100000000
  const limit = maxUint32 - (maxUint32 % maxExclusive)
  const buf = new Uint32Array(1)
  while (true) {
    globalThis.crypto.getRandomValues(buf)
    if (buf[0] < limit) {
      return buf[0] % maxExclusive
    }
  }
}

export function rollDice(
  sides: number,
  count: number,
  modifier = 0
): { rolls: number[]; subtotal: number; total: number } {
  const safeSides = Math.max(2, Math.min(1000, Math.round(sides)))
  const safeCount = Math.max(1, Math.min(50, Math.round(count)))
  const rolls: number[] = []
  let subtotal = 0
  for (let i = 0; i < safeCount; i++) {
    const val = csprngInt(safeSides) + 1
    rolls.push(val)
    subtotal += val
  }
  return {
    rolls,
    subtotal,
    total: subtotal + Math.round(modifier),
  }
}

export function flipCoins(count: number): Array<"Heads" | "Tails"> {
  const safeCount = Math.max(1, Math.min(50, Math.round(count)))
  const out: Array<"Heads" | "Tails"> = []
  for (let i = 0; i < safeCount; i++) {
    out.push(csprngInt(2) === 0 ? "Heads" : "Tails")
  }
  return out
}

export function computeDftMagnitudes(
  samples: number[],
  maxBins = 32
): Array<{ bin: number; magnitude: number }> {
  const n = samples.length
  if (n === 0) return []
  const bins = Math.min(maxBins, Math.floor(n / 2))
  const out: Array<{ bin: number; magnitude: number }> = []
  for (let k = 0; k < bins; k++) {
    let re = 0
    let im = 0
    for (let t = 0; t < n; t++) {
      const angle = (2 * Math.PI * k * t) / n
      re += samples[t] * Math.cos(angle)
      im -= samples[t] * Math.sin(angle)
    }
    const mag = (2 * Math.hypot(re, im)) / n
    out.push({ bin: k, magnitude: Number(mag.toFixed(4)) })
  }
  return out
}

const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
]

export function frequencyToNoteInfo(freqHz: number): {
  note: string
  octave: number
  cents: number
  targetHz: number
} {
  if (!Number.isFinite(freqHz) || freqHz <= 0) {
    return { note: "-", octave: 0, cents: 0, targetHz: 0 }
  }
  const midiFloat = 69 + 12 * Math.log2(freqHz / 440)
  const midi = Math.round(midiFloat)
  const cents = Math.round((midiFloat - midi) * 100)
  const noteIdx = ((midi % 12) + 12) % 12
  const octave = Math.floor(midi / 12) - 1
  const targetHz = 440 * Math.pow(2, (midi - 69) / 12)
  return {
    note: NOTE_NAMES[noteIdx],
    octave,
    cents,
    targetHz: Number(targetHz.toFixed(2)),
  }
}

export function detectPitchHz(
  buffer: Float32Array,
  sampleRate: number
): number | null {
  const size = buffer.length
  let rms = 0
  for (let i = 0; i < size; i++) rms += buffer[i] * buffer[i]
  rms = Math.sqrt(rms / size)
  if (rms < 0.01) return null

  const minLag = Math.floor(sampleRate / 1000)
  const maxLag = Math.min(Math.floor(sampleRate / 60), Math.floor(size / 2))
  let bestLag = -1
  let bestCorr = 0

  for (let lag = minLag; lag <= maxLag; lag++) {
    let sum = 0
    for (let i = 0; i < size - lag; i++) {
      sum += buffer[i] * buffer[i + lag]
    }
    const norm = sum / (size - lag)
    if (norm > bestCorr) {
      bestCorr = norm
      bestLag = lag
    }
  }

  if (bestLag <= 0) return null
  return sampleRate / bestLag
}

export function stepGameOfLife(
  grid: boolean[],
  cols: number,
  rows: number,
  wrapEdges: boolean
): boolean[] {
  const next = new Array<boolean>(cols * rows).fill(false)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let neighbors = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc === 0) continue
          let nr = r + dr
          let nc = c + dc
          if (wrapEdges) {
            nr = (nr + rows) % rows
            nc = (nc + cols) % cols
          } else if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
            continue
          }
          if (grid[nr * cols + nc]) neighbors++
        }
      }
      const alive = grid[r * cols + c]
      next[r * cols + c] = alive
        ? neighbors === 2 || neighbors === 3
        : neighbors === 3
    }
  }
  return next
}
