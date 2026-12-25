"use client"

import { useEffect, useEffectEvent, useState } from "react"

import { sameSettings } from "@/lib/image/recipe"
import { formatBytes } from "@/lib/tools/image-tools"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Eye, Redo, RotateCcw, Undo } from "@/components/icons"
import { CropBox } from "@/components/tools/shared/image/crop-box"
import { ImageDrop } from "@/components/tools/shared/image/image-drop"
import { Panel } from "@/components/tools/shared/image/image-fields"
import { ImageStage } from "@/components/tools/shared/image/image-stage"
import { useOpenImage } from "@/components/tools/shared/image/use-open-image"
import { ErrorNote } from "@/components/tools/shared/panel-basics"

import { aspectRatio, NO_EDITS, toRecipe, type Edits } from "./edits"
import {
  AdjustPanel,
  CropPanel,
  EffectPanel,
  FramePanel,
  SizePanel,
} from "./panels"
import { SavePanel } from "./save-panel"

type TabId = "crop" | "size" | "adjust" | "effects" | "frame" | "save"

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "crop", label: "Crop" },
  { id: "size", label: "Size" },
  { id: "adjust", label: "Adjust" },
  { id: "effects", label: "Effects" },
  { id: "frame", label: "Frame" },
  { id: "save", label: "Save" },
]

const FEATURES = [
  {
    title: "Crop, turn, resize",
    description:
      "Set the shape, straighten the horizon and pick a size in pixels or percent",
  },
  {
    title: "19 effects",
    description:
      "Black and white, sepia, pencil sketch, oil painting and more, shown on your photo",
  },
  {
    title: "Undo everything",
    description:
      "Every step can be undone, and your original file never changes",
  },
  {
    title: "Fits any upload limit",
    description:
      "Set a file size and DevKit finds the best quality that stays under it",
  },
]

const MAX_STEPS = 60

interface History {
  steps: Edits[]
  at: number
  touched: string
  time: number
}

const FRESH: History = { steps: [NO_EDITS], at: 0, touched: "", time: 0 }

function record(history: History, change: Partial<Edits>): History {
  const { steps, at, touched, time } = history
  const next = { ...steps[at], ...change }
  if (sameSettings(next, steps[at])) return history
  const names = Object.keys(change).sort().join()
  const now = Date.now()
  const joins = at > 0 && names === touched && now - time < 700
  const kept = steps.slice(0, joins ? at : at + 1).slice(-MAX_STEPS)
  return { steps: [...kept, next], at: kept.length, touched: names, time: now }
}

export function PhotoEditor() {
  const { current, opening, error, open } = useOpenImage()
  const [history, setHistory] = useState(FRESH)
  const [tab, setTab] = useState<TabId>("crop")
  const [showOriginal, setShowOriginal] = useState(false)

  const edits = history.steps[history.at]
  const change = (part: Partial<Edits>) =>
    setHistory((past) => record(past, part))
  const step = (by: number) =>
    setHistory((past) => ({
      ...past,
      touched: "",
      at: Math.min(past.steps.length - 1, Math.max(0, past.at + by)),
    }))

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!current || !(event.metaKey || event.ctrlKey)) return
    if (event.key.toLowerCase() !== "z") return
    const target = event.target as HTMLElement | null
    if (target?.matches("input:not([type=range]), textarea")) return
    event.preventDefault()
    step(event.shiftKey ? 1 : -1)
  })

  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKeyDown(event)
    window.addEventListener("keydown", listen)
    return () => window.removeEventListener("keydown", listen)
  }, [])

  const load = async ([file]: File[]) => {
    if (!(await open(file))) return
    setHistory(FRESH)
    setTab("crop")
  }

  const cropping = tab === "crop" && !showOriginal
  const recipe = showOriginal
    ? {}
    : cropping
      ? {
          ...toRecipe({
            ...edits,
            sizeMode: "original",
            shape: "rectangle",
            borderSize: 0,
          }),
          crop: undefined,
        }
      : toRecipe(edits)

  return (
    <ToolLayout
      title="Photo Editor"
      description="Crop, resize, straighten, add effects and save in any format. A quick editor for everyday photos, with nothing to install or upload"
    >
      <div className="space-y-5">
        <ImageDrop
          multiple={false}
          compact={Boolean(current)}
          title={current ? "Edit another image" : undefined}
          onFiles={(files) => void load(files)}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        {opening && (
          <p role="status" className="text-muted-foreground text-sm">
            Opening your image
          </p>
        )}
        {current && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)]">
            <div className="space-y-3 lg:sticky lg:top-20">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-muted-foreground min-w-0 truncate text-[0.8125rem] tabular-nums">
                  {current.file.name}, {current.image.details.width} ×{" "}
                  {current.image.details.height},{" "}
                  {formatBytes(current.file.size)}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Undo"
                    title="Undo"
                    disabled={history.at === 0}
                    onClick={() => step(-1)}
                  >
                    <Undo />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Redo"
                    title="Redo"
                    disabled={history.at === history.steps.length - 1}
                    onClick={() => step(1)}
                  >
                    <Redo />
                  </Button>
                  <Button
                    type="button"
                    variant={showOriginal ? "default" : "ghost"}
                    size="sm"
                    aria-pressed={showOriginal}
                    onClick={() => setShowOriginal(!showOriginal)}
                  >
                    <Eye />
                    Original
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={sameSettings(edits, NO_EDITS)}
                    onClick={() => change(NO_EDITS)}
                  >
                    <RotateCcw />
                    Reset
                  </Button>
                </div>
              </div>
              <ImageStage
                image={current.image}
                recipe={recipe}
                label={`Preview of ${current.file.name}`}
              >
                {cropping
                  ? ({ width, height }) => (
                      <CropBox
                        box={edits.crop}
                        aspect={aspectRatio(
                          edits,
                          current.image.details.width,
                          current.image.details.height
                        )}
                        frameWidth={width}
                        frameHeight={height}
                        round={edits.shape === "circle"}
                        onChange={(crop) => change({ crop })}
                        onDone={() => step(0)}
                      />
                    )
                  : undefined}
              </ImageStage>
            </div>
            <Panel>
              <Tabs
                value={tab}
                onValueChange={(next) => {
                  setTab(next as TabId)
                  setShowOriginal(false)
                }}
                className="gap-5"
              >
                <TabsList className="w-full justify-start">
                  {TABS.map(({ id, label }) => (
                    <TabsTrigger key={id} value={id}>
                      {label}
                    </TabsTrigger>
                  ))}
                </TabsList>
                {[
                  { id: "crop", Content: CropPanel },
                  { id: "size", Content: SizePanel },
                  { id: "adjust", Content: AdjustPanel },
                  { id: "frame", Content: FramePanel },
                ].map(({ id, Content }) => (
                  <TabsContent key={id} value={id}>
                    <Content
                      edits={edits}
                      width={current.image.details.width}
                      height={current.image.details.height}
                      onChange={change}
                    />
                  </TabsContent>
                ))}
                <TabsContent value="effects">
                  <EffectPanel
                    edits={edits}
                    width={current.image.details.width}
                    height={current.image.details.height}
                    image={current.image}
                    onChange={change}
                  />
                </TabsContent>
                <TabsContent value="save">
                  <SavePanel
                    image={current.image}
                    file={current.file}
                    edits={edits}
                  />
                </TabsContent>
              </Tabs>
            </Panel>
          </div>
        )}
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}
