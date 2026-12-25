import {
  createIcon,
  dot,
  Duo,
  DuoCircle,
  soft,
  squircle,
  type Stroke,
} from "./primitives"

const calendarBody = squircle(3.5, 5, 17, 15.5, 4)
const calendarRings = "M8.5 3v3.6M15.5 3v3.6"
const houseShape =
  "M10.6 3.9a2.2 2.2 0 0 1 2.8 0l6 5a3 3 0 0 1 1.1 2.3V18a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-6.8a3 3 0 0 1 1.1-2.3z"
const trianglePath =
  "M10.1 4.9a2.2 2.2 0 0 1 3.8 0l7 12.2a2.2 2.2 0 0 1-1.9 3.3H5a2.2 2.2 0 0 1-1.9-3.3z"
const binPath =
  "M6.2 7.5h11.6l-.8 11a2.2 2.2 0 0 1-2.2 2H9.2a2.2 2.2 0 0 1-2.2-2z"
const moonPath = "M19.6 14.6A7.6 7.6 0 0 1 9.4 4.4a7.9 7.9 0 1 0 10.2 10.2z"
const filePath = "M14 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8.5z"
const fileFold = "M14 3.5v3a2 2 0 0 0 2 2h3"
const eyePath =
  "M2.8 12.6a1.4 1.4 0 0 1 0-1.2C4.6 7.6 8 5.2 12 5.2s7.4 2.4 9.2 6.2a1.4 1.4 0 0 1 0 1.2c-1.8 3.8-5.2 6.2-9.2 6.2s-7.4-2.4-9.2-6.2z"
const shieldPath =
  "M12 3.2 5 5.8v5.6c0 4.4 2.9 7.8 7 9.4 4.1-1.6 7-5 7-9.4V5.8z"
const trayPath =
  "M7.5 13.2H6.8a3 3 0 0 0-3 3v1.3a3 3 0 0 0 3 3h10.4a3 3 0 0 0 3-3v-1.3a3 3 0 0 0-3-3h-.7"

function SearchGlyph({ s, accent = true }: { s: Stroke; accent?: boolean }) {
  return (
    <>
      <DuoCircle cx={11} cy={11} r={6.6} s={s} />
      <path d="M16 16l4 4" {...s} />
      {accent ? <path d="M8.2 10a3 3 0 0 1 2-2.1" {...s} /> : null}
    </>
  )
}

function EyeGlyph({ s }: { s: Stroke }) {
  return (
    <>
      <Duo d={eyePath} s={s} />
      <circle cx={12} cy={12} r={3} {...s} />
      <circle cx={12} cy={12} r={1.1} {...dot} />
    </>
  )
}

function FileGlyph({ s }: { s: Stroke }) {
  return (
    <>
      <Duo d={filePath} s={s} />
      <path d={fileFold} {...s} />
    </>
  )
}

export const AlertCircle = createIcon("alert-circle", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M12 7.9v4.6" {...s} />
    <circle cx={12} cy={16.1} r={1.05} {...dot} />
  </>
))

export const AlertTriangle = createIcon("alert-triangle", (s) => (
  <>
    <Duo d={trianglePath} s={s} />
    <path d="M12 9.8v3.6" {...s} />
    <circle cx={12} cy={16.6} r={1.05} {...dot} />
  </>
))

export const AlignLeft = createIcon("align-left", (s) => (
  <>
    <path d={squircle(3.5, 4, 17, 16, 3.5)} {...soft} />
    <path d="M4.5 6.5h15M4.5 11.8h10.5M4.5 17.2h13" {...s} />
  </>
))

export const ArrowDown = createIcon("arrow-down", (s) => (
  <path d="M12 5v13.5M6.5 13 12 18.5 17.5 13" {...s} />
))

export const ArrowLeft = createIcon("arrow-left", (s) => (
  <path d="M19 12H5.5M10.5 6.5 5 12l5.5 5.5" {...s} />
))

export const ArrowLeftRight = createIcon("arrow-left-right", (s) => (
  <>
    <path d={squircle(4, 4.8, 16, 14.4, 4)} {...soft} />
    <path d="M4.5 8.5h15M15.5 5l4 3.5-4 3.5" {...s} />
    <path d="M19.5 15.5h-15M8.5 12l-4 3.5 4 3.5" {...s} />
  </>
))

export const ArrowUpDown = createIcon("arrow-up-down", (s) => (
  <>
    <path d={squircle(4.8, 4, 14.4, 16, 4)} {...soft} />
    <path d="M8.5 19.5v-15M5 8.5l3.5-4 3.5 4" {...s} />
    <path d="M15.5 4.5v15M12 15.5l3.5 4 3.5-4" {...s} />
  </>
))

export const Crop = createIcon("crop", (s) => (
  <>
    <path d={squircle(7, 7, 10, 10, 1.6)} {...soft} />
    <path d="M7 3v11.5A2.5 2.5 0 0 0 9.5 17H21" {...s} />
    <path d="M3 7h11.5A2.5 2.5 0 0 1 17 9.5V21" {...s} />
  </>
))

export const Sliders = createIcon("sliders", (s) => (
  <>
    <circle cx={9} cy={7.5} r={2.5} {...soft} />
    <circle cx={15} cy={16.5} r={2.5} {...soft} />
    <path d="M3.5 7.5h3M11.5 7.5h9M3.5 16.5h9M17.5 16.5h3" {...s} />
    <circle cx={9} cy={7.5} r={2.5} {...s} />
    <circle cx={15} cy={16.5} r={2.5} {...s} />
  </>
))

export const Undo = createIcon("undo", (s) => (
  <path d="M8.5 5 4 9.5 8.5 14M4.5 9.5H14a5 5 0 0 1 0 10h-3" {...s} />
))

export const Redo = createIcon("redo", (s) => (
  <path d="M15.5 5 20 9.5 15.5 14M19.5 9.5H10a5 5 0 0 0 0 10h3" {...s} />
))

export const ArrowRight = createIcon("arrow-right", (s) => (
  <path d="M5 12h13.5M13.5 6.5 19 12l-5.5 5.5" {...s} />
))

export const ArrowUp = createIcon("arrow-up", (s) => (
  <path d="M12 19V5.5M6.5 11 12 5.5l5.5 5.5" {...s} />
))

export const ArrowUpRight = createIcon("arrow-up-right", (s) => (
  <path d="M7 17 17 7M9 7h8v8" {...s} />
))

export const BarChart3 = createIcon("bar-chart", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.5)} s={s} />
    <path d="M8 16v-4M12 16V8.5M16 16v-6" {...s} />
  </>
))

export const Binary = createIcon("binary", (s) => (
  <>
    <Duo d={squircle(4.5, 4, 6, 7.5, 2.2)} s={s} />
    <Duo d={squircle(13.5, 12.5, 6, 7.5, 2.2)} s={s} />
    <path
      d="M14.5 5.2 16.5 4v7.5M14.5 11.5h4M5.5 13.7 7.5 12.5V20M5.5 20h4"
      {...s}
    />
  </>
))

export const Braces = createIcon("braces", (s) => (
  <>
    <path d={squircle(6.5, 5, 11, 14, 3)} {...soft} />
    <path
      d="M8.5 4.5a2.5 2.5 0 0 0-2.5 2.5v2.5A2.5 2.5 0 0 1 3.5 12a2.5 2.5 0 0 1 2.5 2.5V17a2.5 2.5 0 0 0 2.5 2.5M15.5 4.5a2.5 2.5 0 0 1 2.5 2.5v2.5a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5V17a2.5 2.5 0 0 1-2.5 2.5"
      {...s}
    />
  </>
))

export const Calculator = createIcon("calculator", (s) => (
  <>
    <Duo d={squircle(4.5, 3, 15, 18, 3.5)} s={s} />
    <path d={squircle(7.5, 6, 9, 3.5, 1.2)} {...s} />
    <circle cx={8.5} cy={13} r={1} {...dot} />
    <circle cx={12} cy={13} r={1} {...dot} />
    <circle cx={15.5} cy={13} r={1} {...dot} />
    <circle cx={8.5} cy={16.5} r={1} {...dot} />
    <circle cx={12} cy={16.5} r={1} {...dot} />
    <circle cx={15.5} cy={16.5} r={1} {...dot} />
  </>
))

export const Calendar = createIcon("calendar", (s) => (
  <>
    <Duo d={calendarBody} s={s} />
    <path d={calendarRings} {...s} />
    {[8.2, 12, 15.8].map((x) => (
      <circle key={`a${x}`} cx={x} cy={12.4} r={1.1} {...dot} />
    ))}
    {[8.2, 12].map((x) => (
      <circle key={`b${x}`} cx={x} cy={16.2} r={1.1} {...dot} />
    ))}
  </>
))
export const CalendarDays = Calendar

export const CalendarClock = createIcon("calendar-clock", (s) => (
  <>
    <Duo d={calendarBody} s={s} />
    <path d={calendarRings} {...s} />
    <path d="M12 10.8v3.6l2.4 1.5" {...s} />
  </>
))

export const CaseSensitive = createIcon("case-sensitive", (s) => (
  <>
    <DuoCircle cx={17} cy={14.5} r={3.2} s={s} />
    <path d="m3.5 17.5 3.7-10.2 3.7 10.2M4.8 14.3h4.8M20.2 11.3v6.4" {...s} />
  </>
))

export const Check = createIcon("check", (s) => (
  <path d="m5.2 12.6 4.3 4.2L18.8 7.4" {...s} />
))
export const CheckIcon = Check

export const CheckCircle = createIcon("check-circle", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="m8.6 12.3 2.3 2.3 4.6-4.8" {...s} />
  </>
))

export const ChevronDown = createIcon("chevron-down", (s) => (
  <path d="m6 9.5 6 6 6-6" {...s} />
))
export const ChevronDownIcon = ChevronDown

export const ChevronUp = createIcon("chevron-up", (s) => (
  <path d="m6 14.5 6-6 6 6" {...s} />
))
export const ChevronUpIcon = ChevronUp

export const ChevronLeft = createIcon("chevron-left", (s) => (
  <path d="m14.5 6-6 6 6 6" {...s} />
))
export const ChevronLeftIcon = ChevronLeft

export const ChevronRight = createIcon("chevron-right", (s) => (
  <path d="m9.5 6 6 6-6 6" {...s} />
))
export const ChevronRightIcon = ChevronRight

export const Clock = createIcon("clock", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M12 8.2V12l2.6 1.6" {...s} />
    <circle cx={12} cy={5.9} r={0.8} {...dot} />
  </>
))

export const Code = createIcon("code", (s) => (
  <>
    <path d={squircle(4.5, 5.5, 15, 13, 3.5)} {...soft} />
    <path d="m8 8-4 4 4 4M16 8l4 4-4 4" {...s} />
  </>
))

export const Code2 = createIcon("code-2", (s) => (
  <>
    <path d={squircle(4.5, 5.5, 15, 13, 3.5)} {...soft} />
    <path
      d="m7.5 8.5-3.5 3.5 3.5 3.5M16.5 8.5 20 12l-3.5 3.5M13.5 6.5l-3 11"
      {...s}
    />
  </>
))

export const Copy = createIcon("copy", (s) => (
  <>
    <Duo d={squircle(8.5, 8.5, 12, 12, 3)} s={s} />
    <path
      d="M15.5 8.5V7a3 3 0 0 0-3-3H7a3 3 0 0 0-3 3v5.5a3 3 0 0 0 3 3h1.5"
      {...s}
    />
  </>
))

export const Copyright = createIcon("copyright", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M14.8 9.4a3.6 3.6 0 1 0 0 5.2" {...s} />
  </>
))

export const Cpu = createIcon("cpu", (s) => (
  <>
    <Duo d={squircle(6, 6, 12, 12, 2.8)} s={s} />
    <path d={squircle(9.5, 9.5, 5, 5, 1.2)} {...s} />
    <path
      d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3"
      {...s}
    />
  </>
))

export const Database = createIcon("database", (s) => (
  <>
    <Duo
      d="M5 6.8c0-1.6 3.1-2.8 7-2.8s7 1.2 7 2.8v10.4c0 1.6-3.1 2.8-7 2.8s-7-1.2-7-2.8z"
      s={s}
    />
    <path
      d="M5 6.8c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8"
      {...s}
    />
  </>
))

export const Download = createIcon("download", (s) => (
  <>
    <path d={squircle(3.8, 13.2, 16.4, 7.3, 3)} {...soft} />
    <path d={trayPath} {...s} />
    <path d="M12 3.5v11M8.3 10.8 12 14.5l3.7-3.7" {...s} />
  </>
))

export const ExternalLink = createIcon("external-link", (s) => (
  <>
    <path d={squircle(4, 5.5, 14.5, 14.5, 3.5)} {...soft} />
    <path
      d="M18.5 13.5v3a3.5 3.5 0 0 1-3.5 3.5H7.5A3.5 3.5 0 0 1 4 16.5V9a3.5 3.5 0 0 1 3.5-3.5h3"
      {...s}
    />
    <path d="M13.8 3.8h6.4v6.4M20.2 3.8l-8.4 8.4" {...s} />
  </>
))

export const Eye = createIcon("eye", (s) => <EyeGlyph s={s} />)

export const EyeOff = createIcon("eye-off", (s) => (
  <>
    <EyeGlyph s={s} />
    <path d="M4.2 4.2l15.6 15.6" {...s} />
  </>
))

export const FileBadgeIcon = createIcon("file-badge", (s) => (
  <>
    <FileGlyph s={s} />
    <DuoCircle cx={12} cy={13.5} r={2.4} s={s} />
    <path d="M10.8 15.6 10 19l2-1 2 1-.8-3.4" {...s} />
  </>
))

export const FileCode2 = createIcon("file-code", (s) => (
  <>
    <FileGlyph s={s} />
    <path d="m10 12.8-1.8 1.8 1.8 1.8M14 12.8l1.8 1.8-1.8 1.8" {...s} />
  </>
))

export const FileSpreadsheet = createIcon("file-spreadsheet", (s) => (
  <>
    <FileGlyph s={s} />
    <path d="M8.5 12h7M8.5 15.5h7M12 12v5.5" {...s} />
  </>
))

export const FileText = createIcon("file-text", (s) => (
  <>
    <FileGlyph s={s} />
    <path d="M8.8 13h6.4M8.8 16.4h4.2" {...s} />
  </>
))

export const Fingerprint = createIcon("fingerprint", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path
      d="M8.5 15.5v-3.2a3.5 3.5 0 0 1 7 0v1.8M12 11.5v5.5M6.2 12.3a5.8 5.8 0 0 1 11.6 0v3.5"
      {...s}
    />
  </>
))

export const GitBranch = createIcon("git-branch", (s) => (
  <>
    <DuoCircle cx={7} cy={6.5} r={2.5} s={s} />
    <DuoCircle cx={17} cy={6.5} r={2.5} s={s} />
    <DuoCircle cx={7} cy={17.5} r={2.5} s={s} />
    <path d="M7 9v6M17 9a6 6 0 0 1-6 6H9.5" {...s} />
  </>
))

export const GitCommit = createIcon("git-commit", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={3.5} s={s} />
    <path d="M3.5 12h5M15.5 12h5" {...s} />
  </>
))

export const GitMerge = createIcon("git-merge", (s) => (
  <>
    <DuoCircle cx={7} cy={6.5} r={2.5} s={s} />
    <DuoCircle cx={17} cy={17.5} r={2.5} s={s} />
    <DuoCircle cx={7} cy={17.5} r={2.5} s={s} />
    <path d="M7 9v6M7 9a8 8 0 0 0 7.5 8.5" {...s} />
  </>
))

export const GitPullRequest = createIcon("git-pull-request", (s) => (
  <>
    <DuoCircle cx={7} cy={6.5} r={2.5} s={s} />
    <DuoCircle cx={7} cy={17.5} r={2.5} s={s} />
    <DuoCircle cx={17} cy={17.5} r={2.5} s={s} />
    <path
      d="M7 9v6M17 15V9a2.5 2.5 0 0 0-2.5-2.5H13M14.5 4.8 12.8 6.5l1.7 1.7"
      {...s}
    />
  </>
))

const githubPath =
  "M15 21.5v-3.6a3.6 3.6 0 0 0-1-2.8c3.3-.4 6.5-1.6 6.5-6.9a5.4 5.4 0 0 0-1.4-3.7 5 5 0 0 0-.1-3.7s-1.1-.4-3.7 1.4a12.6 12.6 0 0 0-6.6 0C6.1.4 5 .8 5 .8a5 5 0 0 0-.1 3.7 5.4 5.4 0 0 0-1.4 3.7c0 5.3 3.2 6.5 6.5 6.9a3.6 3.6 0 0 0-1 2.8v3.6"

const GITHUB_SCALE = 0.84

export const GitHub = createIcon("github", (s) => {
  const scaled = { ...s, strokeWidth: s.strokeWidth / GITHUB_SCALE }
  return (
    <g transform={`translate(1.9 2.4) scale(${GITHUB_SCALE})`}>
      <path d={`${githubPath}z`} {...soft} />
      <path d={githubPath} {...scaled} />
      <path d="M9 18.5c-3.5 1.1-4.4-1.6-6-2" {...scaled} />
    </g>
  )
})

export const Globe = createIcon("globe", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path
      d="M3.8 12h16.4M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z"
      {...s}
    />
  </>
))

export const Grid3X3 = createIcon("grid-3x3", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.5)} s={s} />
    <path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17" {...s} />
  </>
))

export const Hash = createIcon("hash", (s) => (
  <>
    <path d={squircle(3.8, 3.8, 16.4, 16.4, 4)} {...soft} />
    <path d="M9.6 4.5 7.6 19.5M16.4 4.5l-2 15M4.8 9h14.6M4.2 15h14.6" {...s} />
  </>
))

export const History = createIcon("history", (s) => (
  <>
    <circle cx={12} cy={12} r={8} {...soft} />
    <path
      d="M4.2 12a7.8 7.8 0 1 0 2.3-5.5L4.2 8.8M4.2 4.5v4.3h4.3M12 8.2V12l2.6 1.5"
      {...s}
    />
  </>
))

export const Home = createIcon("home", (s) => (
  <>
    <Duo d={houseShape} s={s} />
    <path d="M10 16.2h4" {...s} />
  </>
))

export const Image = createIcon("image", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.8)} s={s} />
    <circle cx={8.8} cy={9.2} r={1.6} {...dot} />
    <path d="m5.2 18 4.8-4.8 3 2.8 3.2-3.5 2.8 3.2" {...s} />
  </>
))
export const ImageIcon = Image

export const Info = createIcon("info", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M12 11.4v4.6" {...s} />
    <circle cx={12} cy={8.2} r={1.05} {...dot} />
  </>
))

export const KeyRound = createIcon("key-round", (s) => (
  <>
    <DuoCircle cx={8.5} cy={15.5} r={4.5} s={s} />
    <path d="M11.7 12.3 19.5 4.5M16.4 7.6l2.2 2.2M14.2 9.8l1.6 1.6" {...s} />
    <circle cx={7.6} cy={16.4} r={1.1} {...dot} />
  </>
))
export const Key = KeyRound

export const Keyboard = createIcon("keyboard", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 3.5)} s={s} />
    <circle cx={7.5} cy={9.8} r={0.9} {...dot} />
    <circle cx={10.5} cy={9.8} r={0.9} {...dot} />
    <circle cx={13.5} cy={9.8} r={0.9} {...dot} />
    <circle cx={16.5} cy={9.8} r={0.9} {...dot} />
    <path d="M8 14.5h8" {...s} />
  </>
))

export const Layers = createIcon("layers", (s) => (
  <>
    <Duo d="M12 3.8l8.2 4.1-8.2 4.1-8.2-4.1z" s={s} />
    <path d="M3.8 12l8.2 4.1 8.2-4.1M3.8 16.1l8.2 4.1 8.2-4.1" {...s} />
  </>
))

export const LayoutGrid = createIcon("layout-grid", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 7.2, 7.2, 2.2)} s={s} />
    <path d={squircle(13.3, 3.5, 7.2, 7.2, 2.2)} {...s} />
    <path d={squircle(3.5, 13.3, 7.2, 7.2, 2.2)} {...s} />
    <Duo d={squircle(13.3, 13.3, 7.2, 7.2, 2.2)} s={s} />
  </>
))

export const Link = createIcon("link", (s) => (
  <>
    <path d={squircle(4.2, 4.2, 15.6, 15.6, 4.5)} {...soft} />
    <path
      d="M10 13.5a4.5 4.5 0 0 0 6.4 0l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 6.1"
      {...s}
    />
    <path
      d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-2.4 2.4a4.5 4.5 0 0 0 6.4 6.4L13 17.9"
      {...s}
    />
  </>
))
export const Link2 = Link

export const Loader2 = createIcon("loader", (s) => (
  <>
    <circle cx={12} cy={12} r={8.5} {...s} strokeOpacity={0.22} />
    <path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5" {...s} />
  </>
))

export const Lock = createIcon("lock", (s) => (
  <>
    <Duo d={squircle(4.5, 10.5, 15, 10, 3.2)} s={s} />
    <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" {...s} />
    <circle cx={12} cy={15.2} r={1.2} {...dot} />
  </>
))

export const Mail = createIcon("mail", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3.5)} s={s} />
    <path d="m6.5 9 5.5 4 5.5-4" {...s} />
  </>
))

export const Menu = createIcon("menu", (s) => (
  <>
    <path d="M4.5 7.5h15M4.5 12h11.5M4.5 16.5h8" {...s} />
    <DuoCircle cx={17.5} cy={16.5} r={2} s={s} />
  </>
))

export const MessageSquare = createIcon("message-square", (s) => (
  <Duo
    d="M7 4h10a3.5 3.5 0 0 1 3.5 3.5v7A3.5 3.5 0 0 1 17 18H9.2L4.5 21v-3.8A3.5 3.5 0 0 1 3.5 14.5v-7A3.5 3.5 0 0 1 7 4z"
    s={s}
  />
))

export const MessageSquareCode = createIcon("message-square-code", (s) => (
  <>
    <Duo
      d="M7 4h10a3.5 3.5 0 0 1 3.5 3.5v7A3.5 3.5 0 0 1 17 18H9.2L4.5 21v-3.8A3.5 3.5 0 0 1 3.5 14.5v-7A3.5 3.5 0 0 1 7 4z"
      s={s}
    />
    <path d="m10 9.2-2 2 2 2M14 9.2l2 2-2 2" {...s} />
  </>
))

export const Mic = createIcon("mic", (s) => (
  <>
    <Duo d={squircle(9, 3.5, 6, 10, 3)} s={s} />
    <path d="M5.8 11.5a6.2 6.2 0 0 0 12.4 0M12 17.7v3.3M8.8 21h6.4" {...s} />
  </>
))

export const MicOff = createIcon("mic-off", (s) => (
  <>
    <Duo d={squircle(9, 3.5, 6, 10, 3)} s={s} />
    <path d="M5.8 11.5a6.2 6.2 0 0 0 10.6 4.4M12 17.7v3.3M4 4l16 16" {...s} />
  </>
))

export const Monitor = createIcon("monitor", (s) => (
  <>
    <Duo d={squircle(3, 4, 18, 12.5, 3)} s={s} />
    <path d="M9 20h6M12 16.5V20" {...s} />
  </>
))

export const MonitorSmartphone = createIcon("monitor-smartphone", (s) => (
  <>
    <path
      d="M18 9V6.8A2.8 2.8 0 0 0 15.2 4H5.8A2.8 2.8 0 0 0 3 6.8v7.4A2.8 2.8 0 0 0 5.8 17H11M7.5 20H11"
      {...s}
    />
    <Duo d={squircle(14, 10.5, 6.8, 10.2, 2)} s={s} />
    <circle cx={17.4} cy={18.2} r={0.7} {...dot} />
  </>
))

export const Moon = createIcon("moon", (s) => (
  <>
    <Duo d={moonPath} s={s} />
    <path d="M16.5 3.6v2.8M15.1 5h2.8" {...s} />
  </>
))

export const MoreHorizontal = createIcon("more-horizontal", (s) => (
  <>
    <DuoCircle cx={5.5} cy={12} r={2} s={s} />
    <DuoCircle cx={12} cy={12} r={2} s={s} />
    <DuoCircle cx={18.5} cy={12} r={2} s={s} />
  </>
))

export const MousePointerClick = createIcon("mouse-pointer-click", (s) => (
  <>
    <Duo d="m9 9 3.6 10.2 1.8-4.2 4.2-1.8z" s={s} />
    <path d="M6.5 3.5v2M3.5 6.5h2M5 5l1.3 1.3" {...s} />
  </>
))

export const Move = createIcon("move", (s) => (
  <>
    <circle cx={12} cy={12} r={4.5} {...soft} />
    <path
      d="M12 3.5v17M3.5 12h17M9.5 6 12 3.5 14.5 6M9.5 18 12 20.5 14.5 18M6 9.5 3.5 12 6 14.5M18 9.5 20.5 12 18 14.5"
      {...s}
    />
  </>
))

export const Palette = createIcon("palette", (s) => (
  <>
    <Duo
      d="M12 3.5a8.5 8.5 0 0 0 0 17h1.4a2.2 2.2 0 0 0 1.6-3.7 1.8 1.8 0 0 1 1.3-3h1.6A2.6 2.6 0 0 0 20.5 11.2 8.5 8.5 0 0 0 12 3.5z"
      s={s}
    />
    <circle cx={8.2} cy={10.2} r={1.1} {...dot} />
    <circle cx={11.5} cy={7.8} r={1.1} {...dot} />
    <circle cx={15.2} cy={9.4} r={1.1} {...dot} />
  </>
))

export const PanelLeft = createIcon("panel-left", (s) => (
  <>
    <path d="M7.5 4h2v16h-2a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z" {...soft} />
    <path d={squircle(3.5, 4, 17, 16, 4)} {...s} />
    <path d="M9.5 4v16" {...s} />
  </>
))
export const PanelLeftIcon = PanelLeft

export const Pause = createIcon("pause", (s) => (
  <>
    <Duo d={squircle(6, 5, 4, 14, 1.5)} s={s} />
    <Duo d={squircle(14, 5, 4, 14, 1.5)} s={s} />
  </>
))

export const Phone = createIcon("phone", (s) => (
  <Duo
    d="M6.5 4h2.8a1.6 1.6 0 0 1 1.6 1.3l.6 2.8a1.6 1.6 0 0 1-.5 1.5l-1.5 1.3a11 11 0 0 0 3.6 3.6l1.3-1.5a1.6 1.6 0 0 1 1.5-.5l2.8.6a1.6 1.6 0 0 1 1.3 1.6v2.8a1.8 1.8 0 0 1-2 1.8A15.5 15.5 0 0 1 4.7 6a1.8 1.8 0 0 1 1.8-2z"
    s={s}
  />
))

export const Play = createIcon("play", (s) => (
  <Duo
    d="M7.2 5.4a1.6 1.6 0 0 1 2.4-1.4l9.6 6.6a1.6 1.6 0 0 1 0 2.8l-9.6 6.6a1.6 1.6 0 0 1-2.4-1.4z"
    s={s}
  />
))

export const Plus = createIcon("plus", (s) => (
  <path d="M12 5.5v13M5.5 12h13" {...s} />
))

export const QrCode = createIcon("qr-code", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 6.8, 6.8, 1.8)} s={s} />
    <Duo d={squircle(13.7, 3.5, 6.8, 6.8, 1.8)} s={s} />
    <Duo d={squircle(3.5, 13.7, 6.8, 6.8, 1.8)} s={s} />
    <path d="M14 14h2.5v2.5M19.8 14v.5M14 19.8h2M19.8 19.8v-2.3h-2" {...s} />
  </>
))

export const Radio = createIcon("radio", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={2.2} s={s} />
    <path
      d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"
      {...s}
    />
  </>
))

export const RefreshCw = createIcon("refresh-cw", (s) => (
  <>
    <circle cx={12} cy={12} r={7.8} {...soft} />
    <path
      d="M19.6 10.6a7.8 7.8 0 0 0-13.8-3.2M4.4 13.4a7.8 7.8 0 0 0 13.8 3.2"
      {...s}
    />
    <path d="M5.4 3.8v3.8h3.8M18.6 20.2v-3.8h-3.8" {...s} />
  </>
))

export const Regex = createIcon("regex", (s) => (
  <>
    <Duo d={squircle(3.5, 13.5, 5.5, 5.5, 1.8)} s={s} />
    <path d="M15.5 4.5v9M11.6 6.8l7.8 4.4M19.4 6.8l-7.8 4.4" {...s} />
  </>
))

export const RotateCcw = createIcon("rotate-ccw", (s) => (
  <>
    <circle cx={12} cy={12} r={7.5} {...soft} />
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9" {...s} />
    <path d="M4.5 4.5V9H9" {...s} />
  </>
))

export const RotateCw = createIcon("rotate-cw", (s) => (
  <>
    <circle cx={12} cy={12} r={7.5} {...soft} />
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9" {...s} />
    <path d="M19.5 4.5V9H15" {...s} />
  </>
))

export const Rows = createIcon("rows", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 6.5, 2.2)} s={s} />
    <Duo d={squircle(3.5, 13.5, 17, 6.5, 2.2)} s={s} />
  </>
))

export const Save = createIcon("save", (s) => (
  <>
    <Duo
      d="M7 3.5h8.8l4.7 4.7V17a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5z"
      s={s}
    />
    <path
      d="M7.5 20.5v-5A1.5 1.5 0 0 1 9 14h6a1.5 1.5 0 0 1 1.5 1.5v5M8 3.5v3.3a1 1 0 0 0 1 1h5"
      {...s}
    />
  </>
))

export const Scale = createIcon("scale", (s) => (
  <>
    <path d="M12 4v16M7 20h10M5 8h14" {...s} />
    <Duo d="M5 8l-2.2 5.5a2.6 2.6 0 0 0 4.4 0z" s={s} />
    <Duo d="M19 8l-2.2 5.5a2.6 2.6 0 0 0 4.4 0z" s={s} />
  </>
))

export const Scissors = createIcon("scissors", (s) => (
  <>
    <DuoCircle cx={6.8} cy={7.2} r={2.8} s={s} />
    <DuoCircle cx={6.8} cy={16.8} r={2.8} s={s} />
    <path d="M9.1 9l10.4 7.8M9.1 15l10.4-7.8" {...s} />
  </>
))

export const Search = createIcon("search", (s) => <SearchGlyph s={s} />)

export const SearchX = createIcon("search-x", (s) => (
  <>
    <SearchGlyph s={s} accent={false} />
    <path d="M8.8 8.8l4.4 4.4M13.2 8.8l-4.4 4.4" {...s} />
  </>
))

export const Settings = createIcon("settings", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={3.2} s={s} />
    <path
      d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.6 1.6M16.6 16.6l1.6 1.6M18.2 5.8l-1.6 1.6M7.4 16.6l-1.6 1.6"
      {...s}
    />
    <circle cx={12} cy={12} r={6.6} {...s} />
  </>
))

export const Share2 = createIcon("share-2", (s) => (
  <>
    <DuoCircle cx={17.5} cy={6} r={2.6} s={s} />
    <DuoCircle cx={6.5} cy={12} r={2.6} s={s} />
    <DuoCircle cx={17.5} cy={18} r={2.6} s={s} />
    <path d="m8.8 10.7 6.4-3.4M8.8 13.3l6.4 3.4" {...s} />
  </>
))

export const Shield = createIcon("shield", (s) => (
  <>
    <Duo d={shieldPath} s={s} />
    <path d="M12 8v4.6" {...s} />
    <circle cx={12} cy={15.6} r={1} {...dot} />
  </>
))

export const ShieldCheck = createIcon("shield-check", (s) => (
  <>
    <Duo d={shieldPath} s={s} />
    <path d="m9 12.2 2.2 2.2 4-4.2" {...s} />
  </>
))

export const Smartphone = createIcon("smartphone", (s) => (
  <>
    <Duo d={squircle(6.5, 3, 11, 18, 2.8)} s={s} />
    <circle cx={12} cy={17.5} r={1} {...dot} />
  </>
))

export const Square = createIcon("square", (s) => (
  <Duo d={squircle(4.5, 4.5, 15, 15, 3.2)} s={s} />
))

export const Star = createIcon("star", (s) => (
  <Duo
    d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.2-4.1 5.8-.8z"
    s={s}
  />
))

export const Sun = createIcon("sun", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={4.2} s={s} />
    <path
      d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"
      {...s}
    />
  </>
))

export const Tags = createIcon("tags", (s) => (
  <>
    <Duo
      d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5.3a2 2 0 0 1 1.4.6l6.7 6.7a2 2 0 0 1 0 2.8l-4.8 4.8a2 2 0 0 1-2.8 0l-6.7-6.7A2 2 0 0 1 4 10.8z"
      s={s}
    />
    <circle cx={8.2} cy={8.2} r={1.1} {...dot} />
  </>
))

export const Target = createIcon("target", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <circle cx={12} cy={12} r={4.8} {...s} />
    <circle cx={12} cy={12} r={1.6} {...dot} />
  </>
))

export const Terminal = createIcon("terminal", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3.5)} s={s} />
    <path d="m7.2 9.8 2.8 2.4-2.8 2.4M12.2 14.8h4.5" {...s} />
  </>
))

export const Trash2 = createIcon("trash", (s) => (
  <>
    <Duo d={binPath} s={s} />
    <path
      d="M4 7.5h16M9.3 7.5V5.6a2 2 0 0 1 2-2h1.4a2 2 0 0 1 2 2v1.9M10.4 11.5v5M13.6 11.5v5"
      {...s}
    />
  </>
))

export const TrendingUp = createIcon("trending-up", (s) => (
  <>
    <path d="m3.5 16.5 5.5-5.5 3.8 3.8 7.7-7.8V19H3.5z" {...soft} />
    <path d="m3.5 16.5 5.5-5.5 3.8 3.8 7.7-7.8M15 7h5.5v5.5" {...s} />
  </>
))

export const Type = createIcon("type", (s) => (
  <>
    <path d={squircle(4, 4.5, 16, 15, 3.5)} {...soft} />
    <path d="M5.5 6.8V5h13v1.8M12 5v14M9 19h6" {...s} />
  </>
))

export const Upload = createIcon("upload", (s) => (
  <>
    <path d={squircle(3.8, 13.2, 16.4, 7.3, 3)} {...soft} />
    <path d={trayPath} {...s} />
    <path d="M12 14.5v-11M8.3 7.2 12 3.5l3.7 3.7" {...s} />
  </>
))

export const Users = createIcon("users", (s) => (
  <>
    <circle cx={9} cy={8.4} r={3.3} {...soft} />
    <path d="M3.3 19.2c.7-3 2.9-4.7 5.7-4.7s5 1.7 5.7 4.7z" {...soft} />
    <circle cx={9} cy={8.4} r={3.3} {...s} />
    <path
      d="M3.3 19.2c.7-3 2.9-4.7 5.7-4.7s5 1.7 5.7 4.7M15.6 5.4a3.1 3.1 0 0 1 0 6M17.4 14.6c1.6.6 2.8 2 3.3 4.2"
      {...s}
    />
  </>
))

export const Video = createIcon("video", (s) => (
  <>
    <Duo d={squircle(3, 6, 12.5, 12, 3)} s={s} />
    <path d="m15.5 10 5-2.6v9.2l-5-2.6" {...s} />
  </>
))

export const Wrench = createIcon("wrench", (s) => (
  <>
    <Duo
      d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.3 7.3l-6.2 6.2a2.1 2.1 0 0 1-3-3l6.2-6.2a5.5 5.5 0 0 1 7.3-7.3z"
      s={s}
    />
    <circle cx={6.1} cy={17.9} r={0.9} {...dot} />
  </>
))

export const X = createIcon("x", (s) => (
  <path d="M6.8 6.8l10.4 10.4M17.2 6.8 6.8 17.2" {...s} />
))
export const XIcon = X

export const XCircle = createIcon("x-circle", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="m9.4 9.4 5.2 5.2M14.6 9.4l-5.2 5.2" {...s} />
  </>
))

export const Zap = createIcon("zap", (s) => (
  <Duo d="M13.2 3.5 5.5 13h5.8l-.5 7.5L18.5 11h-5.8z" s={s} />
))
