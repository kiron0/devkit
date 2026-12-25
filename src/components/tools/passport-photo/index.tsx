"use client"

import { useState } from "react"

import { setJpegDensity } from "@/lib/image/binary-formats"
import { largestBox } from "@/lib/image/crop-math"
import { NO_ADJUSTMENTS } from "@/lib/image/effects"
import {
  layoutSheet,
  millimetersToPixels,
  PAPER_SIZES,
  PHOTO_SIZES,
} from "@/lib/image/presets"
import type { Box } from "@/lib/image/raster"
import type { ImageRecipe } from "@/lib/image/recipe"
import { formatBytes } from "@/lib/tools/image-tools"
import { downloadBytes } from "@/lib/tools/pdf-engine"
import { Button } from "@/components/ui/button"
import { FeatureGrid, ToolLayout } from "@/components/common"
import { Download, FileText } from "@/components/icons"
import { CropBox } from "@/components/tools/shared/image/crop-box"
import { ImageDrop } from "@/components/tools/shared/image/image-drop"
import {
  Amount,
  NumberField,
  Panel,
} from "@/components/tools/shared/image/image-fields"
import { ImageStage } from "@/components/tools/shared/image/image-stage"
import { useOpenImage } from "@/components/tools/shared/image/use-open-image"
import {
  errorMessage,
  ErrorNote,
  SelectField,
} from "@/components/tools/shared/panel-basics"

const DPI = 300
const POINTS_PER_MM = 72 / 25.4

const FEATURES = [
  {
    title: "Right size on paper",
    description:
      "Photos carry their print size, so a 35 × 45 mm photo prints at 35 × 45 mm",
  },
  {
    title: "A full sheet",
    description: "Print many copies on photo paper, A4 or US Letter",
  },
  {
    title: "Fits online forms",
    description: "Set a file size limit for application websites",
  },
  {
    title: "Stays on your device",
    description: "Your photo is never uploaded",
  },
]

function FaceGuide() {
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full"
      fill="none"
      stroke="white"
      strokeOpacity="0.85"
      strokeDasharray="3 2.5"
    >
      <ellipse
        cx="50"
        cy="46"
        rx="27"
        ry="35"
        vectorEffect="non-scaling-stroke"
      />
      <path d="M36 42h28" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function PassportPhoto() {
  const { current, error, setError, open } = useOpenImage()
  const [sizeId, setSizeId] = useState("35x45")
  const [customWidth, setCustomWidth] = useState<number | undefined>(35)
  const [customHeight, setCustomHeight] = useState<number | undefined>(45)
  const [paperId, setPaperId] = useState("4x6")
  const [crop, setCrop] = useState<Box | null>(null)
  const [tilt, setTilt] = useState(0)
  const [brightness, setBrightness] = useState(0)
  const [kilobytes, setKilobytes] = useState<number | undefined>()
  const [busy, setBusy] = useState(false)
  const [status, setStatus] = useState("")

  const known = PHOTO_SIZES.find(({ id }) => id === sizeId)
  const photo = known ?? {
    width: customWidth ?? 35,
    height: customHeight ?? 45,
  }
  const paper = PAPER_SIZES.find(({ id }) => id === paperId)!
  const sheet = layoutSheet(photo, paper)
  const copies = sheet.columns * sheet.rows
  const pixelWidth = millimetersToPixels(photo.width, DPI)
  const pixelHeight = millimetersToPixels(photo.height, DPI)

  const details = current?.image.details
  const ratio = details
    ? ((photo.width / photo.height) * details.height) / details.width
    : 1
  const fitted = crop ? largestBoxWithin(crop, ratio) : largestBox(ratio)

  const look: ImageRecipe = {
    straighten: tilt,
    adjust: { ...NO_ADJUSTMENTS, brightness },
  }

  const makePhoto = async (limit?: number) => {
    const result = await current!.image.save(
      {
        ...look,
        crop: fitted,
        resize: { mode: "exact", width: pixelWidth, height: pixelHeight },
      },
      {
        format: "jpeg",
        mode: limit ? "size" : "quality",
        quality: 95,
        maxBytes: (limit ?? 0) * 1024,
        background: "#ffffff",
      },
      "-id-photo"
    )
    const bytes = new Uint8Array(await result.blob.arrayBuffer())
    const shrunk = result.width !== pixelWidth
    return {
      name: result.name,
      notes: result.notes,
      bytes: setJpegDensity(
        bytes,
        shrunk ? Math.round((DPI * result.width) / pixelWidth) : DPI
      ),
    }
  }

  const run = async (work: () => Promise<string>) => {
    setBusy(true)
    setError("")
    setStatus("")
    try {
      setStatus(await work())
    } catch (err) {
      setError(errorMessage(err, "Could not make the photo"))
    } finally {
      setBusy(false)
    }
  }

  const savePhoto = () =>
    run(async () => {
      const { name, bytes, notes } = await makePhoto(kilobytes)
      downloadBytes(bytes, name, "image/jpeg")
      return [`Saved ${name}, ${formatBytes(bytes.length)}.`, ...notes].join(
        " "
      )
    })

  const saveSheet = () =>
    run(async () => {
      const { PDFDocument, rgb } = await import("pdf-lib")
      const { bytes } = await makePhoto()
      const pdf = await PDFDocument.create()
      const picture = await pdf.embedJpg(bytes)
      const page = pdf.addPage([
        sheet.width * POINTS_PER_MM,
        sheet.height * POINTS_PER_MM,
      ])
      for (let row = 0; row < sheet.rows; row++) {
        for (let column = 0; column < sheet.columns; column++) {
          const left = sheet.left + column * (photo.width + sheet.gap)
          const top = sheet.top + row * (photo.height + sheet.gap)
          const place = {
            x: left * POINTS_PER_MM,
            y: (sheet.height - top - photo.height) * POINTS_PER_MM,
            width: photo.width * POINTS_PER_MM,
            height: photo.height * POINTS_PER_MM,
          }
          page.drawImage(picture, place)
          page.drawRectangle({
            ...place,
            borderWidth: 0.4,
            borderColor: rgb(0.75, 0.75, 0.75),
          })
        }
      }
      downloadBytes(await pdf.save(), "id-photo-sheet.pdf")
      return `Saved id-photo-sheet.pdf with ${copies} photos. Print it at 100% or Actual size.`
    })

  return (
    <ToolLayout
      title="Passport Photo Maker"
      description="Crop a photo to passport, visa or stamp size and print a sheet of copies at home or in a photo shop"
    >
      <div className="space-y-5">
        <ImageDrop
          multiple={false}
          compact={Boolean(current)}
          title={
            current ? "Use another photo" : "Drop a photo of the face here"
          }
          hint="Stand in front of a plain wall in even light, and look straight at the camera"
          onFiles={([file]) => {
            setCrop(null)
            setTilt(0)
            setBrightness(0)
            setStatus("")
            void open(file)
          }}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        {current && (
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
            <ImageStage
              image={current.image}
              recipe={look}
              label="Your photo"
              className="lg:sticky lg:top-20"
            >
              {({ width, height }) => (
                <CropBox
                  box={fitted}
                  aspect={photo.width / photo.height}
                  frameWidth={width}
                  frameHeight={height}
                  guide={<FaceGuide />}
                  onChange={setCrop}
                />
              )}
            </ImageStage>
            <Panel>
              <SelectField
                id="id-size"
                label="Photo size"
                value={sizeId}
                options={[
                  ...PHOTO_SIZES.map(({ id, label, use }) => ({
                    id,
                    label: `${label}, ${use}`,
                  })),
                  { id: "custom", label: "Another size" },
                ]}
                onChange={setSizeId}
              />
              {sizeId === "custom" && (
                <div className="grid grid-cols-2 gap-3">
                  <NumberField
                    id="id-width"
                    label="Width"
                    unit="mm"
                    max={200}
                    value={customWidth}
                    onChange={setCustomWidth}
                  />
                  <NumberField
                    id="id-height"
                    label="Height"
                    unit="mm"
                    max={280}
                    value={customHeight}
                    onChange={setCustomHeight}
                  />
                </div>
              )}
              <p className="text-muted-foreground text-[0.8125rem] leading-relaxed">
                Fit the face in the oval, with the eyes on the line. Rules for
                head size and background differ by country, so check the
                official page before you send it.
              </p>
              <Amount
                id="id-tilt"
                label="Straighten"
                unit="°"
                min={-15}
                max={15}
                step={0.5}
                value={tilt}
                onChange={setTilt}
              />
              <Amount
                id="id-brightness"
                label="Brightness"
                min={-50}
                max={50}
                value={brightness}
                onChange={setBrightness}
              />
              <NumberField
                id="id-limit"
                label="Largest file size, if the form has a limit"
                unit="KB"
                value={kilobytes}
                placeholder="No limit"
                onChange={setKilobytes}
              />
              <Button
                type="button"
                size="lg"
                className="w-full"
                disabled={busy}
                onClick={() => void savePhoto()}
              >
                <Download />
                Save one photo
              </Button>
              <p className="text-muted-foreground text-[0.8125rem] tabular-nums">
                JPG, {pixelWidth} × {pixelHeight} px at {DPI} dots per inch
              </p>
              <div className="border-border space-y-4 border-t pt-5">
                <SelectField
                  id="id-paper"
                  label="Paper"
                  value={paperId}
                  options={PAPER_SIZES}
                  onChange={setPaperId}
                />
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  className="w-full"
                  disabled={busy || copies === 0}
                  onClick={() => void saveSheet()}
                >
                  <FileText />
                  {copies
                    ? `Save a sheet of ${copies} as PDF`
                    : "This size does not fit the paper"}
                </Button>
              </div>
              {status && (
                <p
                  role="status"
                  className="text-muted-foreground text-[0.8125rem] leading-relaxed"
                >
                  {status}
                </p>
              )}
            </Panel>
          </div>
        )}
        <FeatureGrid features={FEATURES} />
      </div>
    </ToolLayout>
  )
}

function largestBoxWithin(box: Box, ratio: number): Box {
  if (Math.abs(box.width / box.height - ratio) < 1e-6) return box
  const area = box.width * box.height
  const height = Math.min(1, 1 / ratio, Math.sqrt(area / ratio))
  const width = height * ratio
  const x = box.x + (box.width - width) / 2
  const y = box.y + (box.height - height) / 2
  return {
    x: Math.min(1 - width, Math.max(0, x)),
    y: Math.min(1 - height, Math.max(0, y)),
    width,
    height,
  }
}
