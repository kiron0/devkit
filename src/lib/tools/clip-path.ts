export type Point = [number, number]

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

export function regularPolygon(sides: number, rotationDeg = -90): Point[] {
  const pts: Point[] = []
  for (let i = 0; i < sides; i++) {
    const a = ((rotationDeg + (360 / sides) * i) * Math.PI) / 180
    pts.push([round1(50 + 50 * Math.cos(a)), round1(50 + 50 * Math.sin(a))])
  }
  return pts
}

export function starPolygon(
  points: number,
  innerRatio = 0.45,
  rotationDeg = -90
): Point[] {
  const pts: Point[] = []
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? 50 : 50 * innerRatio
    const a = ((rotationDeg + (180 / points) * i) * Math.PI) / 180
    pts.push([round1(50 + r * Math.cos(a)), round1(50 + r * Math.sin(a))])
  }
  return pts
}

export const CLIP_PRESETS: Array<{
  id: string
  label: string
  points: Point[]
}> = [
  {
    id: "triangle",
    label: "Triangle",
    points: [
      [50, 0],
      [100, 100],
      [0, 100],
    ],
  },
  {
    id: "trapezoid",
    label: "Trapezoid",
    points: [
      [20, 0],
      [80, 0],
      [100, 100],
      [0, 100],
    ],
  },
  {
    id: "parallelogram",
    label: "Parallelogram",
    points: [
      [25, 0],
      [100, 0],
      [75, 100],
      [0, 100],
    ],
  },
  {
    id: "rhombus",
    label: "Rhombus",
    points: [
      [50, 0],
      [100, 50],
      [50, 100],
      [0, 50],
    ],
  },
  { id: "pentagon", label: "Pentagon", points: regularPolygon(5) },
  {
    id: "hexagon",
    label: "Hexagon",
    points: [
      [25, 0],
      [75, 0],
      [100, 50],
      [75, 100],
      [25, 100],
      [0, 50],
    ],
  },
  { id: "heptagon", label: "Heptagon", points: regularPolygon(7) },
  {
    id: "octagon",
    label: "Octagon",
    points: [
      [30, 0],
      [70, 0],
      [100, 30],
      [100, 70],
      [70, 100],
      [30, 100],
      [0, 70],
      [0, 30],
    ],
  },
  { id: "star", label: "Star", points: starPolygon(5, 0.42) },
  {
    id: "cross",
    label: "Cross",
    points: [
      [20, 0],
      [80, 0],
      [80, 20],
      [100, 20],
      [100, 80],
      [80, 80],
      [80, 100],
      [20, 100],
      [20, 80],
      [0, 80],
      [0, 20],
      [20, 20],
    ],
  },
  {
    id: "plus",
    label: "Plus",
    points: [
      [35, 0],
      [65, 0],
      [65, 35],
      [100, 35],
      [100, 65],
      [65, 65],
      [65, 100],
      [35, 100],
      [35, 65],
      [0, 65],
      [0, 35],
      [35, 35],
    ],
  },
  {
    id: "arrow-right",
    label: "Arrow right",
    points: [
      [0, 30],
      [60, 30],
      [60, 0],
      [100, 50],
      [60, 100],
      [60, 70],
      [0, 70],
    ],
  },
  {
    id: "arrow-left",
    label: "Arrow left",
    points: [
      [40, 0],
      [40, 30],
      [100, 30],
      [100, 70],
      [40, 70],
      [40, 100],
      [0, 50],
    ],
  },
  {
    id: "chevron-right",
    label: "Chevron",
    points: [
      [75, 0],
      [100, 50],
      [75, 100],
      [0, 100],
      [25, 50],
      [0, 0],
    ],
  },
  {
    id: "point-right",
    label: "Tag",
    points: [
      [0, 0],
      [75, 0],
      [100, 50],
      [75, 100],
      [0, 100],
    ],
  },
  {
    id: "message",
    label: "Message",
    points: [
      [0, 0],
      [100, 0],
      [100, 75],
      [75, 75],
      [75, 100],
      [50, 75],
      [0, 75],
    ],
  },
  {
    id: "bevel",
    label: "Bevel",
    points: [
      [20, 0],
      [80, 0],
      [100, 20],
      [100, 80],
      [80, 100],
      [20, 100],
      [0, 80],
      [0, 20],
    ],
  },
  {
    id: "notch",
    label: "Notched",
    points: [
      [0, 0],
      [100, 0],
      [100, 100],
      [60, 100],
      [50, 85],
      [40, 100],
      [0, 100],
    ],
  },
  {
    id: "slant",
    label: "Slanted edge",
    points: [
      [0, 0],
      [100, 0],
      [100, 85],
      [0, 100],
    ],
  },
]

export function formatPolygon(points: Point[]): string {
  return `polygon(${points.map(([x, y]) => `${round1(x)}% ${round1(y)}%`).join(", ")})`
}

export function parsePolygon(input: string): Point[] | null {
  const m = /polygon\(\s*(?:(?:nonzero|evenodd)\s*,\s*)?([^)]*)\)/i.exec(input)
  if (!m) return null
  const pts: Point[] = []
  for (const pair of m[1].split(",")) {
    const nums = pair.trim().split(/\s+/)
    if (nums.length !== 2) return null
    const vals = nums.map((n) =>
      /^-?[\d.]+%$/.test(n) ? parseFloat(n) : n === "0" ? 0 : NaN
    )
    if (vals.some((v) => !Number.isFinite(v))) return null
    pts.push([vals[0], vals[1]])
  }
  return pts.length >= 3 ? pts : null
}

export function insertMidpoint(points: Point[], afterIndex: number): Point[] {
  const a = points[afterIndex]
  const b = points[(afterIndex + 1) % points.length]
  const mid: Point = [round1((a[0] + b[0]) / 2), round1((a[1] + b[1]) / 2)]
  return [
    ...points.slice(0, afterIndex + 1),
    mid,
    ...points.slice(afterIndex + 1),
  ]
}

export function snap(value: number, step: number): number {
  if (step <= 0) return round1(value)
  return round1(Math.round(value / step) * step)
}

export function formatCircle(radius: number, cx: number, cy: number): string {
  return `circle(${round1(radius)}% at ${round1(cx)}% ${round1(cy)}%)`
}

export function formatEllipse(
  rx: number,
  ry: number,
  cx: number,
  cy: number
): string {
  return `ellipse(${round1(rx)}% ${round1(ry)}% at ${round1(cx)}% ${round1(cy)}%)`
}

export function formatInset(
  top: number,
  right: number,
  bottom: number,
  left: number,
  radius: number
): string {
  const base = `inset(${round1(top)}% ${round1(right)}% ${round1(bottom)}% ${round1(left)}%`
  return radius > 0 ? `${base} round ${round1(radius)}px)` : `${base})`
}
