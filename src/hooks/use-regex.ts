import { useCallback, useEffect, useRef, useState } from "react"
import type { RegexFlags, RegexMatch, RegexTestResult } from "@/types"

import { useDebounce } from "./use-debounce"

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

/**
 * Advanced regex testing hook with performance monitoring
 */
export function useRegex(debounceDelay = 300) {
  const [pattern, setPattern] = useState("")
  const [testString, setTestString] = useState("")
  const [flags, setFlags] = useState<RegexFlags>({
    global: true,
    ignoreCase: false,
    multiline: false,
    dotAll: false,
    unicode: false,
    sticky: false,
  })

  const [result, setResult] = useState<RegexTestResult>({
    isValid: false,
    matches: [],
    highlightedText: "",
    stats: {
      matchCount: 0,
      uniqueMatches: 0,
      totalLength: 0,
      executionTime: 0,
    },
  })

  const [isProcessing, setIsProcessing] = useState(false)

  // Use refs to store current values for stable access in immediateTest
  const patternRef = useRef(pattern)
  const testStringRef = useRef(testString)
  const flagsRef = useRef(flags)

  useEffect(() => {
    patternRef.current = pattern
    testStringRef.current = testString
    flagsRef.current = flags
  }, [pattern, testString, flags])

  // Helper function to create flag string from flags object
  const createFlagString = useCallback((flagsObject: RegexFlags) => {
    return Object.entries(flagsObject)
      .filter(([, value]) => value)
      .map(([key]) => {
        switch (key) {
          case "global":
            return "g"
          case "ignoreCase":
            return "i"
          case "multiline":
            return "m"
          case "dotAll":
            return "s"
          case "unicode":
            return "u"
          case "sticky":
            return "y"
          default:
            return ""
        }
      })
      .join("")
  }, [])

  // Core regex testing function
  const testRegex = useCallback(
    (regexPattern: string, text: string, flagStr: string): RegexTestResult => {
      const startTime = performance.now()

      if (!regexPattern.trim()) {
        return {
          isValid: false,
          matches: [],
          highlightedText: escapeHtml(text),
          stats: {
            matchCount: 0,
            uniqueMatches: 0,
            totalLength: 0,
            executionTime: 0,
          },
        }
      }

      try {
        const regex = new RegExp(regexPattern, flagStr)
        const matches: RegexMatch[] = []

        if (flagStr.includes("g")) {
          const globalMatches = [...text.matchAll(regex)]
          globalMatches.forEach((match) => {
            if (match.index !== undefined) {
              matches.push({
                match: match[0],
                index: match.index,
                groups: match.slice(1),
                namedGroups: match.groups || {},
              })
            }
          })
        } else {
          const matchArray = text.match(regex)
          if (matchArray && matchArray.index !== undefined) {
            matches.push({
              match: matchArray[0],
              index: matchArray.index,
              groups: matchArray.slice(1),
              namedGroups: matchArray.groups || {},
            })
          }
        }

        // Build HTML-escaped highlighted output in a single forward pass
        let highlightedText = ""
        let cursor = 0
        for (const m of matches) {
          if (m.index < cursor) continue
          highlightedText += escapeHtml(text.slice(cursor, m.index))
          highlightedText += `<mark class="bg-primary/20 text-primary font-semibold rounded px-1">${escapeHtml(m.match)}</mark>`
          cursor = m.index + m.match.length
        }
        highlightedText += escapeHtml(text.slice(cursor))

        const executionTime = performance.now() - startTime
        const uniqueMatches = new Set(matches.map((m) => m.match)).size
        const totalLength = matches.reduce(
          (sum, match) => sum + match.match.length,
          0
        )

        return {
          isValid: true,
          matches,
          highlightedText,
          stats: {
            matchCount: matches.length,
            uniqueMatches,
            totalLength,
            executionTime,
          },
        }
      } catch (error) {
        const executionTime = performance.now() - startTime
        return {
          isValid: false,
          matches: [],
          highlightedText: escapeHtml(text),
          error: error instanceof Error ? error.message : "Unknown error",
          stats: {
            matchCount: 0,
            uniqueMatches: 0,
            totalLength: 0,
            executionTime,
          },
        }
      }
    },
    []
  )

  // Debounced test function
  const [debouncedTest] = useDebounce(
    useCallback(() => {
      setIsProcessing(true)

      try {
        const currentFlagString = createFlagString(flags)
        const newResult = testRegex(pattern, testString, currentFlagString)
        setResult(newResult)
      } catch (error) {
        console.error("Error in debouncedTest:", error)
      } finally {
        setIsProcessing(false)
      }
    }, [testRegex, createFlagString, pattern, testString, flags]),
    debounceDelay
  )

  const updateFlag = useCallback((flag: keyof RegexFlags, value: boolean) => {
    setFlags((prev) => ({ ...prev, [flag]: value }))
  }, [])

  const updatePattern = useCallback((newPattern: string) => {
    setPattern(newPattern)
  }, [])

  const updateTestString = useCallback((newTestString: string) => {
    setTestString(newTestString)
  }, [])

  useEffect(() => {
    if (pattern.trim() && testString.trim()) {
      debouncedTest()
    }
  }, [pattern, testString, flags, debouncedTest])

  const immediateTest = useCallback(() => {
    setIsProcessing(true)

    try {
      const currentFlagString = createFlagString(flagsRef.current)
      const newResult = testRegex(
        patternRef.current,
        testStringRef.current,
        currentFlagString
      )
      setResult(newResult)
    } catch (error) {
      console.error("Error in immediateTest:", error)
    } finally {
      setIsProcessing(false)
    }
  }, [testRegex, createFlagString])

  const onClear = useCallback(() => {
    setPattern("")
    setTestString("")
    setFlags({
      global: false,
      ignoreCase: false,
      multiline: false,
      dotAll: false,
      unicode: false,
      sticky: false,
    })
    setResult({
      isValid: false,
      matches: [],
      highlightedText: "",
      stats: {
        matchCount: 0,
        uniqueMatches: 0,
        totalLength: 0,
        executionTime: 0,
      },
    })
    setIsProcessing(false)
  }, [])

  return {
    pattern,
    testString,
    flags,
    result,
    onClear,
    isProcessing,
    updatePattern,
    updateTestString,
    updateFlag,
    immediateTest,
    setPattern,
    setTestString,
    setFlags,
  }
}
