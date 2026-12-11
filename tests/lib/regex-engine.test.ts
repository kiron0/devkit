import {
  analyzeRegex,
  analyzeRegexIssues,
  analyzeRegexPerformance,
  explainRegex,
  REGEX_EXAMPLES,
  tokenizeRegex,
} from "@/lib/regex-engine"

describe("regex-engine", () => {
  test("tokenizeRegex breaks patterns into ordered tokens and preserves positions", () => {
    const tokens = tokenizeRegex("^\\d{2,4}-[a-z]+$")
    expect(tokens.map((t) => t.token)).toEqual([
      "^",
      "\\d",
      "{2,4}",
      "-",
      "[a-z]",
      "+",
      "$",
    ])
    expect(tokens[0].position).toEqual([0, 0])
    expect(tokens[1].position).toEqual([1, 2])
  })

  test("explainRegex explains anchors, classes, quantifiers, groups, and literals", () => {
    const explanations = explainRegex("^(?:foo)\\d{3}$")
    expect(explanations.length).toBeGreaterThan(0)
    expect(explanations.some((e) => e.type === "anchor")).toBe(true)
    expect(explanations.some((e) => e.type === "group")).toBe(true)
    expect(explanations.some((e) => e.token === "\\d")).toBe(true)
    expect(explanations.some((e) => e.explanation.includes("exactly 3"))).toBe(
      true
    )
    expect(explainRegex("   ")).toEqual([])
  })

  test("analyzeRegexPerformance scores complex patterns higher and handles invalid syntax", () => {
    const simple = analyzeRegexPerformance("abc")
    const complex = analyzeRegexPerformance("^(?=.*[a-z])(?=.*\\d).+$")
    expect(complex.complexityScore).toBeGreaterThan(simple.complexityScore)

    const invalid = analyzeRegexPerformance("[unclosed")
    expect(invalid.complexityScore).toBe(0)
  })

  test("analyzeRegexIssues flags catastrophic backtracking and broad patterns", () => {
    const { warnings, suggestions } = analyzeRegexIssues("(a+)+.*")
    expect(warnings.some((w) => w.includes("catastrophic backtracking"))).toBe(
      true
    )
    expect(warnings.some((w) => w.includes("broad pattern"))).toBe(true)
    expect(suggestions.length).toBeGreaterThan(0)

    const { suggestions: classSuggestions } =
      analyzeRegexIssues("[0-9][a-zA-Z0-9_]")
    expect(classSuggestions.some((s) => s.includes("\\d"))).toBe(true)
    expect(classSuggestions.some((s) => s.includes("\\w"))).toBe(true)
  })

  test("analyzeRegex returns complete analysis and all REGEX_EXAMPLES compile", () => {
    const analysis = analyzeRegex("\\b\\w+@\\w+\\.\\w+\\b")
    expect(analysis.explanation.length).toBeGreaterThan(0)
    expect(analysis.performance.complexityScore).toBeGreaterThan(0)

    for (const ex of REGEX_EXAMPLES) {
      const flagStr = [
        ex.flags.global ? "g" : "",
        ex.flags.ignoreCase ? "i" : "",
        ex.flags.multiline ? "m" : "",
        ex.flags.dotAll ? "s" : "",
        ex.flags.unicode ? "u" : "",
      ].join("")
      const re = new RegExp(ex.pattern, flagStr)
      expect(re.test(ex.testString)).toBe(true)
    }
  })
})
