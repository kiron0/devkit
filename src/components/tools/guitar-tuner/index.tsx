"use client"

import { useCallback, useEffect, useRef, useState } from "react"

import { getCommonFeatures } from "@/lib/tool-patterns"
import {
  detectPitchHz,
  frequencyToNoteInfo,
} from "@/lib/tools/interactive-tools"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { FeatureGrid, ToolControls, ToolLayout } from "@/components/common"
import { Mic, MicOff, Play } from "@/components/icons"

interface TuningPreset {
  name: string
  strings: Array<{ label: string; hz: number }>
}

const TUNINGS: Record<string, TuningPreset> = {
  standard: {
    name: "Standard Guitar (E A D G B E)",
    strings: [
      { label: "E2", hz: 82.41 },
      { label: "A2", hz: 110.0 },
      { label: "D3", hz: 146.83 },
      { label: "G3", hz: 196.0 },
      { label: "B3", hz: 246.94 },
      { label: "E4", hz: 329.63 },
    ],
  },
  dropD: {
    name: "Drop D (D A D G B E)",
    strings: [
      { label: "D2", hz: 73.42 },
      { label: "A2", hz: 110.0 },
      { label: "D3", hz: 146.83 },
      { label: "G3", hz: 196.0 },
      { label: "B3", hz: 246.94 },
      { label: "E4", hz: 329.63 },
    ],
  },
  ukulele: {
    name: "Ukulele (G C E A)",
    strings: [
      { label: "G4", hz: 392.0 },
      { label: "C4", hz: 261.63 },
      { label: "E4", hz: 329.63 },
      { label: "A4", hz: 440.0 },
    ],
  },
  bass: {
    name: "4-String Bass (E A D G)",
    strings: [
      { label: "E1", hz: 41.2 },
      { label: "A1", hz: 55.0 },
      { label: "D2", hz: 73.42 },
      { label: "G2", hz: 98.0 },
    ],
  },
}

export function GuitarTuner() {
  const [tuningKey, setTuningKey] = useState("standard")
  const [activeTone, setActiveTone] = useState<string | null>(null)
  const [listening, setListening] = useState(false)
  const [detectedHz, setDetectedHz] = useState<number | null>(null)
  const [error, setError] = useState("")

  const audioCtxRef = useRef<AudioContext | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const rafRef = useRef<number | null>(null)

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setListening(false)
  }, [])

  useEffect(() => {
    return () => {
      stopMic()
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {})
      }
    }
  }, [stopMic])

  const playReferenceTone = (label: string, hz: number) => {
    try {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      if (!Ctx) return
      const ctx = audioCtxRef.current ?? new Ctx()
      audioCtxRef.current = ctx
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = "triangle"
      osc.frequency.setValueAtTime(hz, ctx.currentTime)
      gain.gain.setValueAtTime(0.25, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 1.5)
      setActiveTone(label)
      setError("")
    } catch {
      setError("Audio output unavailable")
    }
  }

  const toggleMic = async () => {
    if (listening) {
      stopMic()
      return
    }
    setError("")
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext
      const ctx = audioCtxRef.current ?? new Ctx()
      audioCtxRef.current = ctx
      const source = ctx.createMediaStreamSource(stream)
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)

      const buffer = new Float32Array(analyser.fftSize)
      setListening(true)

      const loop = () => {
        analyser.getFloatTimeDomainData(buffer)
        const hz = detectPitchHz(buffer, ctx.sampleRate)
        if (hz && hz >= 35 && hz <= 1000) {
          setDetectedHz(Number(hz.toFixed(1)))
        }
        rafRef.current = requestAnimationFrame(loop)
      }
      rafRef.current = requestAnimationFrame(loop)
    } catch {
      setError("Microphone access denied or unavailable")
      stopMic()
    }
  }

  const tuning = TUNINGS[tuningKey] ?? TUNINGS.standard
  const noteInfo = detectedHz ? frequencyToNoteInfo(detectedHz) : null
  const features = getCommonFeatures(["REAL_TIME", "PRIVACY", "CUSTOMIZABLE"])

  return (
    <ToolLayout
      title="Guitar & Instrument Tuner"
      description="Play accurate Web Audio reference pitches for guitar, bass, and ukulele or tune live with microphone pitch detection"
    >
      <div className="space-y-6">
        <ToolControls>
          <Select value={tuningKey} onValueChange={setTuningKey}>
            <SelectTrigger className="w-[260px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(TUNINGS).map(([k, t]) => (
                <SelectItem key={k} value={k}>
                  {t.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant={listening ? "destructive" : "default"}
            onClick={toggleMic}
          >
            {listening ? (
              <MicOff className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
            {listening ? "Stop Mic Tuner" : "Start Mic Tuner"}
          </Button>
        </ToolControls>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Reference Strings</CardTitle>
                {activeTone && (
                  <Badge variant="secondary">Playing: {activeTone}</Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {tuning.strings.map((str, i) => (
                <Button
                  key={`${str.label}-${i}`}
                  type="button"
                  variant={activeTone === str.label ? "default" : "outline"}
                  className="h-auto flex-col py-3"
                  onClick={() => playReferenceTone(str.label, str.hz)}
                >
                  <span className="flex items-center gap-1.5 text-base font-semibold">
                    <Play className="h-3.5 w-3.5" />
                    {str.label}
                  </span>
                  <span className="text-muted-foreground font-mono text-xs">
                    {str.hz} Hz
                  </span>
                </Button>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Live Pitch Detection</CardTitle>
                <Badge variant={listening ? "default" : "outline"}>
                  {listening ? "Listening" : "Idle"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 text-center">
              <div className="bg-secondary/30 rounded-lg border py-6">
                <div className="font-mono text-5xl font-semibold">
                  {noteInfo ? `${noteInfo.note}${noteInfo.octave}` : "—"}
                </div>
                <div className="text-muted-foreground mt-2 font-mono text-sm">
                  {detectedHz
                    ? `${detectedHz} Hz`
                    : "Click Start Mic Tuner or play a reference string"}
                </div>
                {noteInfo && (
                  <div className="mt-2 font-mono text-xs">
                    {Math.abs(noteInfo.cents) <= 5 ? (
                      <Badge variant="default">
                        In Tune ({noteInfo.cents}¢)
                      </Badge>
                    ) : (
                      <Badge variant="secondary">
                        {noteInfo.cents > 0
                          ? `+${noteInfo.cents}¢ sharp`
                          : `${noteInfo.cents}¢ flat`}
                      </Badge>
                    )}
                  </div>
                )}
              </div>
              {error && <p className="text-destructive text-xs">{error}</p>}
            </CardContent>
          </Card>
        </div>

        <FeatureGrid features={features} />
      </div>
    </ToolLayout>
  )
}
