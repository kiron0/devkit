import { fireEvent, render, screen } from "@testing-library/react"

import { analyzePassiveVoice } from "@/lib/tools/writing-analysis"
import { PassiveVoiceDetector } from "@/components/tools/passive-voice-detector"

describe("PassiveVoiceDetector & analyzePassiveVoice", () => {
  test("detects regular and irregular passive constructions", () => {
    const res = analyzePassiveVoice(
      "The patch was written by Alice. Tests are run daily. Engineers shipped the fix."
    )
    expect(res.passiveSentences).toBe(2)
    expect(res.totalSentences).toBe(3)
    expect(res.items[0].matches).toContain("was written")
    expect(res.items[1].matches).toContain("are run")
  })

  test("renders passive breakdown and reacts to active sample button", () => {
    render(<PassiveVoiceDetector />)
    expect(screen.getByTestId("passive-percent").textContent).toContain(
      "% passive"
    )

    fireEvent.click(screen.getByRole("button", { name: "Active Voice" }))
    expect(screen.getByTestId("passive-percent").textContent).toContain(
      "0% passive"
    )
  })
})
