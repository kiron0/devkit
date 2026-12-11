import { render, screen } from "@testing-library/react"

import {
  detectPitchHz,
  frequencyToNoteInfo,
} from "@/lib/tools/interactive-tools"
import { GuitarTuner } from "@/components/tools/guitar-tuner"

describe("GuitarTuner & pitch helpers", () => {
  test("identifies A4 = 440Hz and detects synthetic sine wave pitch", () => {
    expect(frequencyToNoteInfo(440)).toMatchObject({
      note: "A",
      octave: 4,
      cents: 0,
    })

    const sampleRate = 44100
    const freq = 110
    const buf = new Float32Array(2048)
    for (let i = 0; i < buf.length; i++) {
      buf[i] = 0.5 * Math.sin((2 * Math.PI * freq * i) / sampleRate)
    }
    const detected = detectPitchHz(buf, sampleRate)
    expect(detected).not.toBeNull()
    expect(detected!).toBeCloseTo(110, 0)
  })

  test("renders standard guitar reference strings", () => {
    render(<GuitarTuner />)
    expect(screen.getByText("82.41 Hz")).toBeInTheDocument()
    expect(screen.getByText("329.63 Hz")).toBeInTheDocument()
  })
})
