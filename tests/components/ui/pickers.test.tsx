import { useState } from "react"
import { fireEvent, render, screen } from "@testing-library/react"

import { Combobox } from "@/components/ui/combobox"
import { DatePicker } from "@/components/ui/date-picker"
import { TimePicker } from "@/components/ui/time-picker"

function DateHarness() {
  const [v, setV] = useState("2026-12-15")
  return (
    <>
      <DatePicker aria-label="Due" value={v} onChange={setV} clearable />
      <output>{v || "empty"}</output>
    </>
  )
}

function TimeHarness() {
  const [v, setV] = useState("09:30")
  return (
    <>
      <TimePicker aria-label="Start time" value={v} onChange={setV} />
      <output>{v}</output>
    </>
  )
}

function ComboHarness() {
  const [v, setV] = useState("Europe/London")
  return (
    <>
      <Combobox
        aria-label="Zone"
        value={v}
        onChange={setV}
        options={["Europe/London", "Asia/Tokyo", "America/New_York"].map(
          (z) => ({ value: z })
        )}
      />
      <output>{v}</output>
    </>
  )
}

describe("pickers", () => {
  test("date picker shows a readable date and clears", () => {
    render(<DateHarness />)
    expect(screen.getByRole("button", { name: "Due" })).toHaveTextContent(
      "Tue, Dec 15, 2026"
    )
    fireEvent.click(screen.getByRole("button", { name: "Clear date" }))
    expect(screen.getByRole("status")).toHaveTextContent("empty")
    expect(screen.getByRole("button", { name: "Due" })).toHaveTextContent(
      "Pick a date"
    )
  })

  test("time picker selects hour then minute", () => {
    render(<TimeHarness />)
    expect(
      screen.getByRole("button", { name: "Start time" })
    ).toHaveTextContent("09:30")
    fireEvent.click(screen.getByRole("button", { name: "Start time" }))
    fireEvent.click(
      screen
        .getByRole("listbox", { name: "Hour" })
        .querySelectorAll("button")[14]
    )
    expect(screen.getByRole("status")).toHaveTextContent("14:30")
    fireEvent.click(
      screen
        .getByRole("listbox", { name: "Minute" })
        .querySelectorAll("button")[5]
    )
    expect(screen.getByRole("status")).toHaveTextContent("14:05")
  })

  test("combobox filters and selects with the keyboard", () => {
    render(<ComboHarness />)
    fireEvent.click(screen.getByRole("combobox", { name: "Zone" }))
    const search = screen.getByPlaceholderText("Search…")
    fireEvent.change(search, { target: { value: "tok" } })
    expect(screen.getAllByRole("option")).toHaveLength(1)
    fireEvent.keyDown(search, { key: "Enter" })
    expect(screen.getByRole("status")).toHaveTextContent("Asia/Tokyo")
  })
})
