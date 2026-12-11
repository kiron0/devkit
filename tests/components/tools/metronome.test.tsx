import { fireEvent, render, screen } from "@testing-library/react"

import { Metronome } from "@/components/tools/metronome"

describe("Metronome", () => {
  test("updates BPM presets and toggles play/stop state", () => {
    render(<Metronome />)

    expect(
      screen.getByText("120 BPM", { selector: "span,div" })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole("button", { name: "140 BPM" }))
    expect(
      screen.getByText("140 BPM", { selector: "span,div" })
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: /Start/i }))
    expect(screen.getByRole("button", { name: /Stop/i })).toBeInTheDocument()
  })
})
