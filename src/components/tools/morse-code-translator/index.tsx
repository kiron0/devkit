"use client"

import { useEffect, useState } from "react"
import { Copy, RotateCcw } from "@/components/icons"

import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolLayout } from "@/components/common"

// Morse code mapping
const MORSE_CODE_MAP: { [key: string]: string } = {
  // Letters
  A: ".-",
  B: "-...",
  C: "-.-.",
  D: "-..",
  E: ".",
  F: "..-.",
  G: "--.",
  H: "....",
  I: "..",
  J: ".---",
  K: "-.-",
  L: ".-..",
  M: "--",
  N: "-.",
  O: "---",
  P: ".--.",
  Q: "--.-",
  R: ".-.",
  S: "...",
  T: "-",
  U: "..-",
  V: "...-",
  W: ".--",
  X: "-..-",
  Y: "-.--",
  Z: "--..",
  // Numbers
  "0": "-----",
  "1": ".----",
  "2": "..---",
  "3": "...--",
  "4": "....-",
  "5": ".....",
  "6": "-....",
  "7": "--...",
  "8": "---..",
  "9": "----.",
  // Punctuation
  ".": ".-.-.-",
  ",": "--..--",
  "?": "..--..",
  "'": ".----.",
  "!": "-.-.--",
  "/": "-..-.",
  "(": "-.--.",
  ")": "-.--.-",
  "&": ".-...",
  ":": "---...",
  ";": "-.-.-.",
  "=": "-...-",
  "+": ".-.-.",
  "-": "-....-",
  _: "..--.-",
  '"': ".-..-.",
  $: "...-..-",
  "@": ".--.-.",
}

const REVERSE_MORSE_MAP: { [key: string]: string } = Object.fromEntries(
  Object.entries(MORSE_CODE_MAP).map(([key, value]) => [value, key])
)

function textToMorse(text: string): string {
  if (!text.trim()) return ""

  return text
    .toUpperCase()
    .split("")
    .map((char) => {
      if (char === " ") return "/"
      return MORSE_CODE_MAP[char] || char
    })
    .join(" ")
}

function morseToText(morse: string): string {
  if (!morse.trim()) return ""

  return morse
    .split(" ")
    .map((code) => {
      if (code === "/") return " "
      return REVERSE_MORSE_MAP[code] || code
    })
    .join("")
}

export function MorseCodeTranslator() {
  const [inputText, setInputText] = useState("Hello World")
  const [outputText, setOutputText] = useState("")
  const [isEncoding, setIsEncoding] = useState(true)

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isEncoding) {
        setOutputText(textToMorse(inputText))
      } else {
        setOutputText(morseToText(inputText))
      }
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [inputText, isEncoding])

  const copyToClipboard = async (text: string) => {
    if (!text.trim()) {
      toast({
        title: "Nothing to copy",
        description: "Please enter some text to copy",
        variant: "destructive",
      })
      return
    }

    try {
      await navigator.clipboard.writeText(text)
      toast({
        title: "Copied",
        description: "Text has been copied to clipboard",
      })
    } catch {
      toast({
        title: "Copy failed",
        description: "Clipboard permission was denied",
        variant: "destructive",
      })
    }
  }

  const swapMode = () => {
    setIsEncoding(!isEncoding)
    const temp = inputText
    setInputText(outputText)
    setOutputText(temp)
  }

  const clearAll = () => {
    setInputText("")
    setOutputText("")
  }

  const features = [
    {
      title: "Bidirectional Translation",
      description:
        "Convert text to Morse code or decode Morse code to plain text instantly.",
      icon: "tool",
    },
    {
      title: "Real-time Conversion",
      description:
        "See results as you type with debounced conversion for smooth performance.",
      icon: "tool",
    },
    {
      title: "Client-side Security",
      description:
        "All conversions happen in your browser - no data sent to servers.",
      icon: "tool",
    },
    {
      title: "One-click Copy",
      description:
        "Copy results instantly with a single click for use in projects.",
      icon: "tool",
    },
  ]

  const commonExamples = [
    {
      text: "HELLO WORLD",
      morse: ".... . .-.. .-.. --- / .-- --- .-. .-.. -..",
    },
    { text: "SOS", morse: "... --- ..." },
    { text: "MORSE CODE", morse: "-- --- .-. ... . / -.-. --- -.. ." },
    { text: "123", morse: ".---- ..--- ...--" },
  ]

  return (
    <ToolLayout
      title="Morse Code Translator"
      description="Convert text to Morse code or decode Morse code to plain text instantly in your browser. Supports bidirectional translation, copyable output, and client-only security."
    >
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Morse Code Translator</CardTitle>
            <CardDescription>
              Convert between text and Morse code with real-time translation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Label className="text-sm font-medium">
                  {isEncoding ? "Text → Morse Code" : "Morse Code → Text"}
                </Label>
                <Button
                  onClick={swapMode}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Swap
                </Button>
              </div>
              <Button onClick={clearAll} variant="outline" size="sm">
                Clear All
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor="input">
                {isEncoding ? "Plain Text" : "Morse Code"}
              </Label>
              <Textarea
                id="input"
                placeholder={
                  isEncoding
                    ? "Enter text to convert to Morse code..."
                    : "Enter Morse code to decode (use / for spaces between words)..."
                }
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[120px] resize-none"
              />
              <div className="flex justify-end">
                <Button
                  onClick={() => copyToClipboard(inputText)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy Input
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="output">
                {isEncoding ? "Morse Code" : "Plain Text"}
              </Label>
              <Textarea
                id="output"
                placeholder={
                  isEncoding
                    ? "Morse code will appear here..."
                    : "Decoded text will appear here..."
                }
                value={outputText}
                readOnly
                className="bg-muted/50 min-h-[120px] resize-none"
              />
              <div className="flex justify-end">
                <Button
                  onClick={() => copyToClipboard(outputText)}
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Copy className="h-4 w-4" />
                  Copy Output
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Common Examples</CardTitle>
            <CardDescription>
              Click on any example to see it in action
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {commonExamples.map((example, index) => (
                <div
                  key={index}
                  className="hover:bg-muted/50 cursor-pointer rounded-lg border p-4 transition-colors"
                  onClick={() => {
                    if (isEncoding) {
                      setInputText(example.text)
                    } else {
                      setInputText(example.morse)
                    }
                  }}
                >
                  <div className="space-y-2">
                    <div className="text-sm font-medium">Text:</div>
                    <code className="bg-muted block rounded p-2 text-sm">
                      {example.text}
                    </code>
                    <div className="text-sm font-medium">Morse:</div>
                    <code className="bg-muted block rounded p-2 text-sm">
                      {example.morse}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Morse Code Reference</CardTitle>
            <CardDescription>
              Quick reference for letters, numbers, and common punctuation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Letters</h4>
                <div className="space-y-1 text-xs">
                  {Object.entries(MORSE_CODE_MAP)
                    .filter(([key]) => /^[A-Z]$/.test(key))
                    .map(([letter, code]) => (
                      <div key={letter} className="flex justify-between">
                        <span className="font-mono">{letter}</span>
                        <span className="text-muted-foreground font-mono">
                          {code}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium">Numbers</h4>
                <div className="space-y-1 text-xs">
                  {Object.entries(MORSE_CODE_MAP)
                    .filter(([key]) => /^[0-9]$/.test(key))
                    .map(([number, code]) => (
                      <div key={number} className="flex justify-between">
                        <span className="font-mono">{number}</span>
                        <span className="text-muted-foreground font-mono">
                          {code}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="space-y-2 md:col-span-2 lg:col-span-4">
                <h4 className="text-sm font-medium">Punctuation</h4>
                <div className="grid grid-cols-2 gap-2 text-xs md:grid-cols-3 lg:grid-cols-4">
                  {Object.entries(MORSE_CODE_MAP)
                    .filter(([key]) => !/^[A-Z0-9]$/.test(key))
                    .map(([char, code]) => (
                      <div key={char} className="flex justify-between">
                        <span className="font-mono">{char}</span>
                        <span className="text-muted-foreground font-mono">
                          {code}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Usage Tips</CardTitle>
            <CardDescription>
              How to get the most out of this Morse code translator
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <h4 className="font-medium">Encoding Text</h4>
                <ul className="text-muted-foreground space-y-2 text-sm">
                  <li>• Type or paste any text to convert to Morse code</li>
                  <li>• Letters are automatically converted to uppercase</li>
                  <li>
                    • Spaces between words become &quot;/&quot; in Morse code
                  </li>
                  <li>• Unsupported characters are preserved as-is</li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="font-medium">Decoding Morse</h4>
                <ul className="text-muted-foreground space-y-2 text-sm">
                  <li>• Use &quot;/&quot; to separate words in Morse code</li>
                  <li>• Use spaces to separate letters</li>
                  <li>• Invalid Morse patterns are preserved</li>
                  <li>• Case doesn&apos;t matter when decoding</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <FeatureGrid features={features} />
    </ToolLayout>
  )
}
