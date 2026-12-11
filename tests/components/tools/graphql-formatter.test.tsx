import { fireEvent, render, screen } from "@testing-library/react"

import { GraphqlFormatter } from "@/components/tools/graphql-formatter"

describe("GraphqlFormatter", () => {
  test("formats nested GraphQL queries with proper brace indentation and minifies", () => {
    const { container } = render(<GraphqlFormatter />)

    const initial = container.querySelector("pre")?.textContent ?? ""
    expect(initial).toContain("query GetProject($id: ID!) {")
    expect(initial).toContain("  project(id: $id) {")
    expect(initial).toContain("    owner {")

    fireEvent.click(screen.getByLabelText("Minify"))
    const minified = container.querySelector("pre")?.textContent ?? ""
    expect(minified).not.toContain("\n")
    expect(minified).toContain("query GetProject($id:ID!)")

    fireEvent.click(screen.getByLabelText("Minify"))
    const textarea = screen.getByPlaceholderText(
      "Paste GraphQL query or SDL..."
    )
    fireEvent.change(textarea, {
      target: {
        value:
          "mutation CreateItem($name:String!){createItem(name:$name){id name}}",
      },
    })
    const formatted = container.querySelector("pre")?.textContent ?? ""
    expect(formatted).toContain("mutation CreateItem($name: String!) {")
    expect(formatted).toContain("  createItem(name: $name) {")
  })
})
