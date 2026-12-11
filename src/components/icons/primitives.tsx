import type { ComponentType, ReactNode, SVGProps } from "react"

export type IconProps = Omit<SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string
  strokeWidth?: number | string
  absoluteStrokeWidth?: boolean
  color?: string
}

export type DevKitIcon = ComponentType<IconProps>
export type LucideIcon = DevKitIcon

export type Stroke = {
  stroke: string
  strokeWidth: number
  strokeLinecap: "round"
  strokeLinejoin: "round"
  fill: "none"
}

const BASE_STROKE = 1.8
const MIN_STROKE = 1.7
const FILL_OPACITY = 0.16

export const soft = {
  fill: "currentColor",
  fillOpacity: FILL_OPACITY,
  stroke: "none",
} as const

export const dot = { fill: "currentColor", stroke: "none" } as const

export function squircle(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  return `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
}

export function Duo({ d, s }: { d: string; s: Stroke }) {
  return (
    <>
      <path d={d} {...soft} />
      <path d={d} {...s} />
    </>
  )
}

export function DuoCircle({
  cx,
  cy,
  r,
  s,
}: {
  cx: number
  cy: number
  r: number
  s: Stroke
}) {
  return (
    <>
      <circle cx={cx} cy={cy} r={r} {...soft} />
      <circle cx={cx} cy={cy} r={r} {...s} />
    </>
  )
}

export function createIcon(name: string, render: (s: Stroke) => ReactNode) {
  function Icon({
    size = 24,
    strokeWidth,
    absoluteStrokeWidth,
    color = "currentColor",
    className,
    style,
    ...props
  }: IconProps) {
    void absoluteStrokeWidth
    const requested = Number(strokeWidth ?? BASE_STROKE)
    const width = Number.isFinite(requested)
      ? Math.max(requested, MIN_STROKE)
      : BASE_STROKE
    const labelled = Boolean(props["aria-label"] || props["aria-labelledby"])

    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden={labelled ? undefined : true}
        focusable="false"
        data-icon={name}
        className={className ? `icon ${className}` : "icon"}
        style={{ color, ...style }}
        {...props}
      >
        {render({
          stroke: "currentColor",
          strokeWidth: width,
          strokeLinecap: "round",
          strokeLinejoin: "round",
          fill: "none",
        })}
      </svg>
    )
  }
  Icon.displayName = name
  return Icon
}
