import { fireEvent, render, screen } from "@testing-library/react"

import { ReadingTimeEstimator } from "@/components/tools/reading-time-estimator"

describe("ReadingTimeEstimator", () => {
  test("computes reading and speaking durations dynamically when WPM changes", () => {
    render(<ReadingTimeEstimator />)

    const textarea = screen.getByPlaceholderText(
      /Paste your blog post, speech script, or documentation/i
    )
    const words200 = Array.from({ length: 200 }, () => "word").join(" ")
    fireEvent.change(textarea, { target: { value: words200 } })

    // At 200 WPM, 200 words takes 1 min
    expect(screen.getByText("1 min")).toBeInTheDocument()
    expect(screen.getByText(/200 words/i)).toBeInTheDocument()

    // Double reading speed to 400 WPM => 30 sec
    fireEvent.change(screen.getByLabelText("Reading WPM"), {
      target: { value: "400" },
    })
    expect(screen.getByText("30 sec")).toBeInTheDocument()
  })
})
