"use client"

import { useEffect, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import { useClientValue } from "@/hooks/use-client-value"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Textarea } from "@/components/ui/textarea"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Pause, Play, RotateCcw, Square } from "@/components/icons"

interface VoiceOption {
  name: string
  lang: string
}

const hasSpeech = () => "speechSynthesis" in window

export function TextToSpeech() {
  const [text, setText] = useState(
    "Welcome to DevKit. All tools run locally in your browser without sending your data to external servers."
  )
  const [voices, setVoices] = useState<VoiceOption[]>([])
  const [selectedVoice, setSelectedVoice] = useState("")
  const [rate, setRate] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [volume, setVolume] = useState(1)
  const [status, setStatus] = useState<"idle" | "speaking" | "paused">("idle")

  const supported = useClientValue(hasSpeech, true)

  useEffect(() => {
    if (!supported) return
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices()
      setVoices(list.map((v) => ({ name: v.name, lang: v.lang })))
      if (list.length > 0) {
        setSelectedVoice((prev) => prev || list[0].name)
      }
    }
    const timer = setTimeout(loadVoices, 0)
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices)
    return () => {
      clearTimeout(timer)
      window.speechSynthesis.removeEventListener?.("voiceschanged", loadVoices)
      window.speechSynthesis.cancel()
    }
  }, [supported])

  const speak = () => {
    if (!supported || !text.trim()) return
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(text)
    const match = window.speechSynthesis
      .getVoices()
      .find((v) => v.name === selectedVoice)
    if (match) utter.voice = match
    utter.rate = rate
    utter.pitch = pitch
    utter.volume = volume
    utter.onend = () => setStatus("idle")
    utter.onerror = () => setStatus("idle")
    setStatus("speaking")
    window.speechSynthesis.speak(utter)
  }

  const togglePause = () => {
    if (!supported) return
    if (status === "speaking") {
      window.speechSynthesis.pause()
      setStatus("paused")
    } else if (status === "paused") {
      window.speechSynthesis.resume()
      setStatus("speaking")
    }
  }

  const stop = () => {
    if (!supported) return
    window.speechSynthesis.cancel()
    setStatus("idle")
  }

  const features = getCommonFeatures(["PRIVACY", "CUSTOMIZABLE", "REAL_TIME"])

  return (
    <ToolLayout
      title="Text to Speech"
      description="Convert text into natural spoken audio using your browser's native Web Speech synthesis voices with rate and pitch controls"
    >
      <div className="space-y-6">
        <ToolControls>
          <Button
            type="button"
            onClick={speak}
            disabled={!supported || !text.trim()}
          >
            <Play className="h-4 w-4" />
            Speak
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!supported || status === "idle"}
            onClick={togglePause}
          >
            <Pause className="h-4 w-4" />
            {status === "paused" ? "Resume" : "Pause"}
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={!supported || status === "idle"}
            onClick={stop}
          >
            <Square className="h-4 w-4" />
            Stop
          </Button>
          <Button type="button" variant="outline" onClick={() => setText("")}>
            <RotateCcw className="h-4 w-4" />
            Clear
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Speech Input</CardTitle>
                <Badge variant="outline" className="capitalize">
                  {supported ? status : "unsupported"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type or paste text to read aloud..."
                className="min-h-[220px]"
              />
              {!supported && (
                <p className="text-muted-foreground text-xs">
                  Browser SpeechSynthesis API is unavailable in this
                  environment.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Voice Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-1.5">
                <Label htmlFor="tts-voice">Voice</Label>
                <Select value={selectedVoice} onValueChange={setSelectedVoice}>
                  <SelectTrigger id="tts-voice">
                    <SelectValue placeholder="System default" />
                  </SelectTrigger>
                  <SelectContent>
                    {voices.map((v) => (
                      <SelectItem key={`${v.name}-${v.lang}`} value={v.name}>
                        {v.name} ({v.lang})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Rate: {rate.toFixed(2)}×</Label>
                <Slider
                  value={[rate]}
                  min={0.5}
                  max={2}
                  step={0.05}
                  onValueChange={([v]) => setRate(v)}
                />
              </div>

              <div className="space-y-2">
                <Label>Pitch: {pitch.toFixed(2)}</Label>
                <Slider
                  value={[pitch]}
                  min={0.2}
                  max={2}
                  step={0.05}
                  onValueChange={([v]) => setPitch(v)}
                />
              </div>

              <div className="space-y-2">
                <Label>Volume: {Math.round(volume * 100)}%</Label>
                <Slider
                  value={[volume]}
                  min={0}
                  max={1}
                  step={0.05}
                  onValueChange={([v]) => setVolume(v)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
