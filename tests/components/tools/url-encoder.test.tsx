import { fireEvent, render, screen } from "@testing-library/react"

import { URLEncoder } from "@/components/tools/url-encoder"

describe("URLEncoder", () => {
  test("encodes URLs with query characters and parses query parameters", () => {
    render(<URLEncoder />)

    const input = screen.getByPlaceholderText("Enter URL to encode...")
    fireEvent.change(input, {
      target: { value: "https://example.com/search?q=hello world&tag=a+b" },
    })

    const output = screen.getByPlaceholderText(
      "Encoded URL will appear here..."
    ) as HTMLTextAreaElement
    expect(output.value).toBe(
      "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26tag%3Da%2Bb"
    )
    expect(screen.getByText("Parsed Query Parameters (2)")).toBeInTheDocument()
    expect(screen.getByText("hello world")).toBeInTheDocument()
  })

  test("decodes percent-encoded URLs and supports Query Builder", () => {
    render(<URLEncoder />)

    fireEvent.click(screen.getByRole("button", { name: /^Decode$/i }))
    const encodedInput = screen.getByPlaceholderText(
      "Enter encoded URL to decode..."
    )
    fireEvent.change(encodedInput, {
      target: { value: "https%3A%2F%2Fdevkit.test%2F%3Fpage%3D2" },
    })

    const decodedOutput = screen.getByPlaceholderText(
      "Decoded URL will appear here..."
    ) as HTMLTextAreaElement
    expect(decodedOutput.value).toBe("https://devkit.test/?page=2")

    fireEvent.click(screen.getByRole("button", { name: /^Encode$/i }))
    const keyInputs = screen.getAllByPlaceholderText("Key")
    const valInputs = screen.getAllByPlaceholderText("Value")
    fireEvent.change(keyInputs[0], { target: { value: "sort" } })
    fireEvent.change(valInputs[0], { target: { value: "desc" } })
    fireEvent.click(screen.getByRole("button", { name: /Generate URL/i }))

    expect(
      (
        screen.getByPlaceholderText(
          "Enter URL to encode..."
        ) as HTMLTextAreaElement
      ).value
    ).toContain("?sort=desc")
  })
})
