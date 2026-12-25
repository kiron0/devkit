export interface SizePreset {
  id: string
  label: string
  width: number
  height: number
  group: string
  maxKilobytes?: number
}

const preset = (
  group: string,
  label: string,
  width: number,
  height: number,
  maxKilobytes?: number
): SizePreset => ({
  id: `${group}-${label}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  label,
  width,
  height,
  group,
  maxKilobytes,
})

export const SIZE_PRESETS: SizePreset[] = [
  preset("Instagram", "Square post", 1080, 1080),
  preset("Instagram", "Portrait post", 1080, 1350),
  preset("Instagram", "Story or reel", 1080, 1920),
  preset("Facebook", "Post", 1200, 630),
  preset("Facebook", "Cover", 851, 315),
  preset("Facebook", "Profile picture", 720, 720),
  preset("LinkedIn", "Post", 1200, 627),
  preset("LinkedIn", "Banner", 1584, 396),
  preset("LinkedIn", "Profile picture", 400, 400),
  preset("X", "Post", 1600, 900),
  preset("X", "Header", 1500, 500),
  preset("YouTube", "Thumbnail", 1280, 720, 2048),
  preset("YouTube", "Channel banner", 2560, 1440, 6144),
  preset("Pinterest", "Pin", 1000, 1500),
  preset("Screen", "Full HD wallpaper", 1920, 1080),
  preset("Screen", "4K wallpaper", 3840, 2160),
  preset("Web", "Share image", 1200, 630),
  preset("Forms", "Application photo, under 100 KB", 300, 300, 100),
  preset("Forms", "Signature, under 60 KB", 300, 80, 60),
]

export const PRESET_GROUPS = [...new Set(SIZE_PRESETS.map((p) => p.group))]

export interface PhotoSize {
  id: string
  label: string
  use: string
  width: number
  height: number
}

export const PHOTO_SIZES: PhotoSize[] = [
  {
    id: "35x45",
    label: "35 × 45 mm",
    use: "UK, Schengen countries, Australia, Japan",
    width: 35,
    height: 45,
  },
  {
    id: "2x2in",
    label: "2 × 2 in",
    use: "United States",
    width: 50.8,
    height: 50.8,
  },
  {
    id: "50x70",
    label: "50 × 70 mm",
    use: "Canada",
    width: 50,
    height: 70,
  },
  {
    id: "33x48",
    label: "33 × 48 mm",
    use: "China",
    width: 33,
    height: 48,
  },
  {
    id: "40x50",
    label: "40 × 50 mm",
    use: "Common passport-size print",
    width: 40,
    height: 50,
  },
  {
    id: "20x25",
    label: "20 × 25 mm",
    use: "Stamp size",
    width: 20,
    height: 25,
  },
]

export const MM_PER_INCH = 25.4

export function millimetersToPixels(mm: number, dpi: number): number {
  return Math.round((mm / MM_PER_INCH) * dpi)
}

export interface PaperSize {
  id: string
  label: string
  width: number
  height: number
}

export const PAPER_SIZES: PaperSize[] = [
  { id: "4x6", label: "4 × 6 in photo", width: 101.6, height: 152.4 },
  { id: "5x7", label: "5 × 7 in photo", width: 127, height: 177.8 },
  { id: "a4", label: "A4", width: 210, height: 297 },
  { id: "letter", label: "US Letter", width: 215.9, height: 279.4 },
]

export interface SheetLayout {
  columns: number
  rows: number
  width: number
  height: number
  left: number
  top: number
  gap: number
}

export function layoutSheet(
  photo: { width: number; height: number },
  paper: { width: number; height: number },
  gap = 2,
  margin = 3
): SheetLayout {
  const fit = (width: number, height: number): SheetLayout => {
    const count = (space: number, size: number) =>
      Math.max(0, Math.floor((space - margin * 2 + gap) / (size + gap)))
    const columns = count(width, photo.width)
    const rows = count(height, photo.height)
    return {
      columns,
      rows,
      width,
      height,
      left: (width - columns * (photo.width + gap) + gap) / 2,
      top: (height - rows * (photo.height + gap) + gap) / 2,
      gap,
    }
  }
  const upright = fit(paper.width, paper.height)
  const sideways = fit(paper.height, paper.width)
  return sideways.columns * sideways.rows > upright.columns * upright.rows
    ? sideways
    : upright
}
