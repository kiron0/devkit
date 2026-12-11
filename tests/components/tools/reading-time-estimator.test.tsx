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

    expect(screen.getByText("1 min")).toBeInTheDocument()
    expect(screen.getByText(/200 words/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText("Reading WPM"), {
      target: { value: "400" },
    })
    expect(screen.getByText("30 sec")).toBeInTheDocument()
  })
})
