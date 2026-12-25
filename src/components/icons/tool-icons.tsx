import {
  createIcon,
  dot,
  Duo,
  DuoCircle,
  soft,
  squircle,
  type DevKitIcon,
} from "./primitives"

export const ToolUuidIcon = createIcon("tool-uuid", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3.5)} s={s} />
    <path d="M7.2 9.5v5M10.8 9.5h2.4a2.5 2.5 0 0 1 0 5h-2.4z" {...s} />
    <circle cx={17.2} cy={12} r={1.1} {...dot} />
  </>
))

export const ToolRegexIcon = createIcon("tool-regex", (s) => (
  <>
    <path d={squircle(3, 4.5, 18, 15, 3.8)} {...soft} />
    <path d="M6.8 18.5 10 5.5M14 18.5l3.2-13" {...s} />
    <circle cx={12} cy={15.5} r={1.25} {...dot} />
    <path d="M12 8.2v3.6M10.4 9.1l3.2 1.8M13.6 9.1l-3.2 1.8" {...s} />
  </>
))

export const ToolJwtIcon = createIcon("tool-jwt", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M12 6.5v11M7.2 9.2l9.6 5.6M16.8 9.2l-9.6 5.6" {...s} />
    <circle cx={12} cy={12} r={1.4} {...dot} />
  </>
))

export const ToolHashIcon = createIcon("tool-hash", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 4)} s={s} />
    <path d="M10 7.2 8.8 16.8M15.2 7.2 14 16.8M7 10.2h10M6.8 13.8h10" {...s} />
  </>
))

export const ToolQrIcon = createIcon("tool-qr", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 6.8, 6.8, 1.8)} s={s} />
    <Duo d={squircle(13.7, 3.5, 6.8, 6.8, 1.8)} s={s} />
    <Duo d={squircle(3.5, 13.7, 6.8, 6.8, 1.8)} s={s} />
    <circle cx={6.9} cy={6.9} r={1} {...dot} />
    <circle cx={17.1} cy={6.9} r={1} {...dot} />
    <circle cx={6.9} cy={17.1} r={1} {...dot} />
    <path
      d="M14 14h2.5v2.5M19.8 14v.8M14 19.8h2.2M19.8 19.8v-2.4h-2.2"
      {...s}
    />
  </>
))

export const ToolJsonToTsIcon = createIcon("tool-json-to-ts", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3.5)} s={s} />
    <path
      d="M8.5 8.5a1.5 1.5 0 0 0-1.5 1.5v1a1.2 1.2 0 0 1-1 1 1.2 1.2 0 0 1 1 1v1a1.5 1.5 0 0 0 1.5 1.5"
      {...s}
    />
    <path d="M12.5 9.5h5M15 9.5v5.5" {...s} />
  </>
))

export const ToolCronIcon = createIcon("tool-cron", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 15.5, 4)} s={s} />
    <path d="M8.5 3v3.5M15.5 3v3.5M12 10.5v3.5l2.5 1.5" {...s} />
    <circle cx={7.8} cy={10.5} r={0.9} {...dot} />
    <circle cx={16.2} cy={10.5} r={0.9} {...dot} />
  </>
))

export const ToolHttpIcon = createIcon("tool-http", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3.5)} s={s} />
    <path d="M3.5 9.2h17M7.2 13.5l1.6 1.6 3.2-3.2M14.2 13.5h3" {...s} />
    <circle cx={6.5} cy={6.8} r={0.75} {...dot} />
    <circle cx={9} cy={6.8} r={0.75} {...dot} />
  </>
))

export const ToolGitIcon = createIcon("tool-git", (s) => (
  <>
    <DuoCircle cx={7} cy={6.5} r={2.5} s={s} />
    <DuoCircle cx={17} cy={7.5} r={2.5} s={s} />
    <DuoCircle cx={7} cy={17.5} r={2.5} s={s} />
    <path d="M7 9v6M17 10a5.5 5.5 0 0 1-5.5 5.5h-2" {...s} />
  </>
))

export const ToolResponsiveIcon = createIcon("tool-responsive", (s) => (
  <>
    <path
      d="M18 9V6.8A2.8 2.8 0 0 0 15.2 4H5.8A2.8 2.8 0 0 0 3 6.8v7.4A2.8 2.8 0 0 0 5.8 17H11M7.5 20H11"
      {...s}
    />
    <Duo d={squircle(14, 10.2, 6.8, 10.5, 2)} s={s} />
    <circle cx={17.4} cy={18.2} r={0.8} {...dot} />
  </>
))

export const ToolPlaygroundIcon = createIcon("tool-playground", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3.5)} s={s} />
    <path d="m7.2 9.8 2.8 2.4-2.8 2.4M12.2 14.6h4.6" {...s} />
  </>
))

export const ToolMetaTagIcon = createIcon("tool-meta-tag", (s) => (
  <>
    <Duo
      d="M4 5.5A1.5 1.5 0 0 1 5.5 4h5.3a2 2 0 0 1 1.4.6l6.7 6.7a2 2 0 0 1 0 2.8l-4.8 4.8a2 2 0 0 1-2.8 0l-6.7-6.7A2 2 0 0 1 4 10.8z"
      s={s}
    />
    <circle cx={8.2} cy={8.2} r={1.1} {...dot} />
  </>
))

export const ToolCopyrightIcon = createIcon("tool-copyright", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M14.8 9.3a3.7 3.7 0 1 0 0 5.4" {...s} />
  </>
))

export const ToolLoremIcon = createIcon("tool-lorem", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.5)} s={s} />
    <path d="M7.2 9h9.6M7.2 12.5h9.6M7.2 16h5.8" {...s} />
  </>
))

export const ToolTextUtilsIcon = createIcon("tool-text-utils", (s) => (
  <>
    <DuoCircle cx={17} cy={14.5} r={3.2} s={s} />
    <path d="m3.5 17.5 3.7-10.2 3.7 10.2M4.8 14.3h4.8M20.2 11.3v6.4" {...s} />
  </>
))

export const ToolPromptFillerIcon = createIcon("tool-prompt-filler", (s) => (
  <>
    <Duo
      d="M7 4h10a3.5 3.5 0 0 1 3.5 3.5v7A3.5 3.5 0 0 1 17 18H9.2L4.5 21v-3.8A3.5 3.5 0 0 1 3.5 14.5v-7A3.5 3.5 0 0 1 7 4z"
      s={s}
    />
    <path d="M8.5 8.8H7.2v4.4h1.3M15.5 8.8h1.3v4.4h-1.3M10.5 11h3" {...s} />
  </>
))

export const ToolMarkdownIcon = createIcon("tool-markdown", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3.5)} s={s} />
    <path
      d="M6.5 15V9.2l2.6 3.1 2.6-3.1V15M16.2 9.2V15M14.2 13l2 2 2-2"
      {...s}
    />
  </>
))

export const ToolMorseIcon = createIcon("tool-morse", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 3.5)} s={s} />
    <circle cx={7.2} cy={10} r={1.2} {...dot} />
    <path d="M10.5 10h6.3M7 14.2h4.2" {...s} />
    <circle cx={14.2} cy={14.2} r={1.2} {...dot} />
    <circle cx={17.2} cy={14.2} r={1.2} {...dot} />
  </>
))

export const ToolColorIcon = createIcon("tool-color", (s) => (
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

export const ToolImageConverterIcon = createIcon(
  "tool-image-converter",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4, 17, 16, 3.8)} s={s} />
      <circle cx={8.8} cy={9.2} r={1.5} {...dot} />
      <path d="m5.2 18 4.8-4.8 3 2.8 3.2-3.5 2.8 3.2" {...s} />
    </>
  )
)

export const ToolBgRemoverIcon = createIcon("tool-bg-remover", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.8)} s={s} />
    <path d="M12 3.5v17M3.5 12h8.5" {...s} />
    <circle cx={16} cy={8.5} r={1.1} {...dot} />
    <circle cx={16} cy={15.5} r={1.1} {...dot} />
  </>
))

export const ToolPasswordIcon = createIcon("tool-password", (s) => (
  <>
    <Duo d={squircle(4.5, 10.5, 15, 10, 3.2)} s={s} />
    <path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7" {...s} />
    <circle cx={9} cy={15.5} r={1} {...dot} />
    <circle cx={12} cy={15.5} r={1} {...dot} />
    <circle cx={15} cy={15.5} r={1} {...dot} />
  </>
))

export const ToolJsonFormatterIcon = createIcon("tool-json-formatter", (s) => (
  <>
    <path d={squircle(6.5, 5, 11, 14, 3)} {...soft} />
    <path
      d="M8.5 4.5a2.5 2.5 0 0 0-2.5 2.5v2.5A2.5 2.5 0 0 1 3.5 12a2.5 2.5 0 0 1 2.5 2.5V17a2.5 2.5 0 0 0 2.5 2.5M15.5 4.5a2.5 2.5 0 0 1 2.5 2.5v2.5a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5V17a2.5 2.5 0 0 1-2.5 2.5"
      {...s}
    />
    <circle cx={12} cy={10} r={1} {...dot} />
    <circle cx={12} cy={14} r={1} {...dot} />
  </>
))

export const ToolCodeBeautifierIcon = createIcon(
  "tool-code-beautifier",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3.5)} s={s} />
      <path
        d="m8.2 9.5-2.6 2.5 2.6 2.5M15.8 9.5l2.6 2.5-2.6 2.5M13 8.5l-2 7"
        {...s}
      />
    </>
  )
)

export const ToolSqlIcon = createIcon("tool-sql", (s) => (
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

export const ToolCssLayoutIcon = createIcon("tool-css-layout", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 7.2, 10, 2.2)} s={s} />
    <path d={squircle(13.3, 3.5, 7.2, 6, 2.2)} {...s} />
    <Duo d={squircle(13.3, 11.5, 7.2, 9, 2.2)} s={s} />
    <path d={squircle(3.5, 15.5, 7.2, 5, 2.2)} {...s} />
  </>
))

export const ToolCssAnimationIcon = createIcon("tool-css-animation", (s) => (
  <>
    <DuoCircle cx={16} cy={8.5} r={4.2} s={s} />
    <path d="M4 18.5c2.5-5 5.2-7.5 8-7.5M5.5 11.5a4 4 0 0 1 3-3" {...s} />
  </>
))

export const ToolBoxShadowIcon = createIcon("tool-box-shadow", (s) => (
  <>
    <path d={squircle(7.5, 7.5, 12.5, 12.5, 3)} {...soft} />
    <path
      d={squircle(7.5, 7.5, 12.5, 12.5, 3)}
      {...s}
      strokeDasharray="2.5 2.5"
    />
    <Duo d={squircle(4, 4, 12.5, 12.5, 3)} s={s} />
  </>
))

export const ToolCssCursorIcon = createIcon("tool-css-cursor", (s) => (
  <>
    <Duo d="m8.2 8.2 3.8 11 1.9-4.4 4.4-1.9z" s={s} />
    <path d="M6 3.5v2M3.5 6h2M4.8 4.8 6 6" {...s} />
  </>
))

export const ToolTimestampIcon = createIcon("tool-timestamp", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M12 8V12l3 1.8" {...s} />
    <circle cx={12} cy={5.8} r={0.85} {...dot} />
    <circle cx={18.2} cy={12} r={0.85} {...dot} />
  </>
))

export const ToolCsvJsonIcon = createIcon("tool-csv-json", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.5)} s={s} />
    <path d="M3.5 9.5h17M10 9.5V20M14 14.5h3.5M14 17.5h2" {...s} />
  </>
))

export const ToolNumberBaseIcon = createIcon("tool-number-base", (s) => (
  <>
    <Duo d={squircle(4.5, 4, 6, 7.5, 2.2)} s={s} />
    <Duo d={squircle(13.5, 12.5, 6, 7.5, 2.2)} s={s} />
    <path
      d="M14.5 5.2 16.5 4v7.5M14.5 11.5h4M5.5 13.7 7.5 12.5V20M5.5 20h4"
      {...s}
    />
  </>
))

export const ToolBase64Icon = createIcon("tool-base64", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.5)} s={s} />
    <path
      d="M7.5 9.5h3.5a1.3 1.3 0 0 1 0 2.5H7.5v2.5h3.8a1.3 1.3 0 0 0 0-2.5M7.5 9.5v5M14.5 9.5v5M14.5 12.2h3.2M17.2 9.5v5"
      {...s}
    />
  </>
))

export const ToolUrlEncoderIcon = createIcon("tool-url-encoder", (s) => (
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

export const ToolFontPairingIcon = createIcon("tool-font-pairing", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.5)} s={s} />
    <path d="M7 9.5h5.5M9.8 9.5V16M14.5 11.8h3M16 11.8V16" {...s} />
  </>
))

export const ToolSeoCheckerIcon = createIcon("tool-seo-checker", (s) => (
  <>
    <DuoCircle cx={10.8} cy={10.8} r={6.6} s={s} />
    <path d="M15.8 15.8 20 20M8.2 12l1.8-2.2 1.6 1.4 2.2-2.6" {...s} />
  </>
))

export const ToolHtmlPdfIcon = createIcon("tool-html-pdf", (s) => (
  <>
    <Duo
      d="M14 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8.5z"
      s={s}
    />
    <path
      d="M14 3.5v3a2 2 0 0 0 2 2h3M9 13.5h6M13 11.5l2 2-2 2M11 15.5l-2-2"
      {...s}
    />
  </>
))

export const ToolScreenRecorderIcon = createIcon(
  "tool-screen-recorder",
  (s) => (
    <>
      <Duo d={squircle(3, 5.5, 13.5, 13, 3.2)} s={s} />
      <path d="m16.5 10 4.5-2.5v9L16.5 14" {...s} />
      <circle cx={8.2} cy={10.5} r={1.4} {...dot} />
    </>
  )
)

export const CatDeveloperIcon = ToolPlaygroundIcon
export const CatTextIcon = ToolLoremIcon
export const CatColorIcon = ToolColorIcon
export const CatImageIcon = ToolImageConverterIcon
export const CatSecurityIcon = ToolPasswordIcon
export const CatFormatterIcon = ToolCodeBeautifierIcon
export const CatCssIcon = ToolCssLayoutIcon
export const CatValidatorIcon = createIcon("cat-validator", (s) => (
  <>
    <Duo
      d="M12 3.2 5 5.8v5.6c0 4.4 2.9 7.8 7 9.4 4.1-1.6 7-5 7-9.4V5.8z"
      s={s}
    />
    <path d="m9 12.2 2.2 2.2 4-4.2" {...s} />
  </>
))
export const CatConverterIcon = createIcon("cat-converter", (s) => (
  <>
    <path d={squircle(4, 4.8, 16, 14.4, 4)} {...soft} />
    <path d="M4.5 8.5h15M15.5 5l4 3.5-4 3.5" {...s} />
    <path d="M19.5 15.5h-15M8.5 12l-4 3.5 4 3.5" {...s} />
  </>
))
export const CatFileIcon = ToolHtmlPdfIcon
export const CatEncoderIcon = ToolNumberBaseIcon
export const CatSeoIcon = ToolSeoCheckerIcon
export const CatDesignIcon = ToolBoxShadowIcon
export const CatFontIcon = ToolFontPairingIcon
export const CatVideoIcon = ToolScreenRecorderIcon
export const CatCalculatorIcon = createIcon("cat-calculator", (s) => (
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
export const CatOptimizerIcon = createIcon("cat-optimizer", (s) => (
  <Duo d="M13.2 3.5 5.5 13h5.8l-.5 7.5L18.5 11h-5.8z" s={s} />
))
export const CatViewerIcon = createIcon("cat-viewer", (s) => (
  <>
    <Duo
      d="M2.8 12.6a1.4 1.4 0 0 1 0-1.2C4.6 7.6 8 5.2 12 5.2s7.4 2.4 9.2 6.2a1.4 1.4 0 0 1 0 1.2c-1.8 3.8-5.2 6.2-9.2 6.2s-7.4-2.4-9.2-6.2z"
      s={s}
    />
    <circle cx={12} cy={12} r={3} {...s} />
    <circle cx={12} cy={12} r={1.1} {...dot} />
  </>
))
export const CatDebugIcon = createIcon("cat-debug", (s) => (
  <>
    <Duo
      d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.1-3.1a5.5 5.5 0 0 1-7.3 7.3l-6.2 6.2a2.1 2.1 0 0 1-3-3l6.2-6.2a5.5 5.5 0 0 1 7.3-7.3z"
      s={s}
    />
    <circle cx={6.1} cy={17.9} r={0.9} {...dot} />
  </>
))
export const CatPdfIcon = ToolHtmlPdfIcon
export const CatProductivityIcon = ToolTimestampIcon
export const CatAiIcon = createIcon("cat-ai", (s) => (
  <>
    <Duo d={squircle(6, 6, 12, 12, 2.8)} s={s} />
    <path d={squircle(9.5, 9.5, 5, 5, 1.2)} {...s} />
    <path
      d="M9.5 3v3M14.5 3v3M9.5 18v3M14.5 18v3M3 9.5h3M3 14.5h3M18 9.5h3M18 14.5h3"
      {...s}
    />
  </>
))
export const CatMathIcon = CatCalculatorIcon

export const ToolWordCharCounterIcon = createIcon(
  "tool-word-char-counter",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4, 17, 16, 3.5)} s={s} />
      <path d="M7.5 9h9M7.5 12.5h6M7.5 16h3.5" {...s} />
      <circle cx={15.5} cy={15.5} r={1.3} {...dot} />
    </>
  )
)

export const ToolLineSpaceCounterIcon = createIcon(
  "tool-line-space-counter",
  (s) => (
    <>
      <Duo d={squircle(4, 3.5, 16, 17, 3.2)} s={s} />
      <path d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5" {...s} />
      <circle cx={15.8} cy={15.5} r={1.1} {...dot} />
    </>
  )
)

export const ToolByteCounterIcon = createIcon("tool-byte-counter", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3.2)} s={s} />
    <path
      d="M8 9.5v5M11.5 9.5h2.2a1.3 1.3 0 0 1 0 2.5h-2.2m0 0h2.5a1.3 1.3 0 0 1 0 2.5h-2.5"
      {...s}
    />
    <circle cx={17} cy={12} r={1} {...dot} />
  </>
))

export const ToolPomodoroIcon = createIcon("tool-pomodoro", (s) => (
  <>
    <DuoCircle cx={12} cy={13} r={7.5} s={s} />
    <path d="M12 9.5V13l2.6 1.8M9.5 3.8h5M12 3.8v1.7" {...s} />
    <circle cx={12} cy={13} r={1} {...dot} />
  </>
))

export const ToolUnitConverterIcon = createIcon("tool-unit-converter", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
    <path
      d="M7.5 10h9M14 7.5 16.5 10 14 12.5M16.5 14h-9M10 11.5 7.5 14 10 16.5"
      {...s}
    />
  </>
))

export const ToolAngleConverterIcon = createIcon(
  "tool-angle-converter",
  (s) => (
    <>
      <path d="M5 18.5h14L5 6.5v12z" {...soft} />
      <path d="M5 6.5v12h14M5 18.5l11-8.5" {...s} />
      <path d="M10.5 18.5a5.5 5.5 0 0 0-1.4-3.7" {...s} />
      <circle cx={5} cy={18.5} r={1.2} {...dot} />
    </>
  )
)

export const ToolTemperatureConverterIcon = createIcon(
  "tool-temperature-converter",
  (s) => (
    <>
      <DuoCircle cx={12} cy={16.8} r={3.4} s={s} />
      <path d="M10 14V5.5a2 2 0 1 1 4 0V14" {...s} />
      <path d="M12 9.5v6.5" {...s} />
      <circle cx={12} cy={16.8} r={1.3} {...dot} />
    </>
  )
)

export const ToolWeightConverterIcon = createIcon(
  "tool-weight-converter",
  (s) => (
    <>
      <Duo d="M6.2 9.5h11.6l1.5 10H4.7l1.5-10z" s={s} />
      <path d="M9.5 9.5a2.5 2.5 0 0 1 5 0" {...s} />
      <circle cx={12} cy={14.5} r={1.2} {...dot} />
    </>
  )
)

export const ToolTimeConverterIcon = createIcon("tool-time-converter", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path d="M12 7.5v4.5l3.2 2" {...s} />
    <circle cx={12} cy={12} r={1} {...dot} />
  </>
))

export const ToolBase58Icon = createIcon("tool-base58", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.5)} s={s} />
    <path
      d="M7.8 9.2h2.8a1.4 1.4 0 0 1 0 2.8H7.8v2.8h3a1.4 1.4 0 0 1 0-2.8M15 9.2h-2v2.4a1.6 1.6 0 1 1 1.6 2.8"
      {...s}
    />
    <circle cx={16.8} cy={14.5} r={1} {...dot} />
  </>
))

export const ToolHtmlEntitiesIcon = createIcon("tool-html-entities", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3.5)} s={s} />
    <path
      d="M8.5 9.5 6 12l2.5 2.5M15.5 9.5 18 12l-2.5 2.5M13 8.8 11 15.2"
      {...s}
    />
  </>
))

export const ToolAspectRatioIcon = createIcon("tool-aspect-ratio", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3)} s={s} />
    <path d="M7.5 12V9.5H10M16.5 12v2.5H14" {...s} />
  </>
))

export const ToolPxRemIcon = createIcon("tool-px-rem", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
    <path
      d="M7 9.5v5M7 10h2a1.4 1.4 0 0 1 0 2.8H7M13.5 14.5l3-5M13.5 9.5l3 5"
      {...s}
    />
  </>
))

export const ToolCssClampIcon = createIcon("tool-css-clamp", (s) => (
  <>
    <Duo d={squircle(4, 4, 16, 16, 3.5)} s={s} />
    <path d="M7.5 15.5 16.5 8.5M7.5 8.5v7M16.5 8.5v7" {...s} />
    <circle cx={12} cy={12} r={1.1} {...dot} />
  </>
))

export const ToolLineHeightIcon = createIcon("tool-line-height", (s) => (
  <>
    <path d="M4 5h16M4 19h16" {...soft} />
    <path d="M5.5 7v10M3.8 8.8 5.5 7l1.7 1.8M3.8 15.2 5.5 17l1.7-1.8" {...s} />
    <path d="M11 8.5h8.5M11 12h6.5M11 15.5h8.5" {...s} />
  </>
))

export const ToolGridWidthIcon = createIcon("tool-grid-width", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M9.2 4v16M14.8 4v16M3.5 10h17" {...s} />
  </>
))

export const ToolCssUnitIcon = createIcon("tool-css-unit", (s) => (
  <>
    <Duo d={squircle(3.5, 6, 17, 12, 2.8)} s={s} />
    <path d="M7.5 6v3.5M11.5 6v5M15.5 6v3.5" {...s} />
    <circle cx={11.5} cy={14.5} r={1.1} {...dot} />
  </>
))

export const ToolZIndexIcon = createIcon("tool-z-index", (s) => (
  <>
    <Duo d="M12 4.5 20 8.5l-8 4-8-4z" s={s} />
    <path d="m4 12.2 8 4 8-4M4 15.8l8 4 8-4" {...s} />
  </>
))

export const ToolCssValidatorIcon = createIcon("tool-css-validator", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.8)} s={s} />
    <path d="m8.2 12.4 2.5 2.5 5.1-5.4" {...s} />
  </>
))

export const ToolLessFormatterIcon = createIcon("tool-less-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.5)} s={s} />
    <path
      d="M8.5 8.5a2 2 0 0 0-2 2v1l-1 .5 1 .5v1a2 2 0 0 0 2 2M15.5 8.5a2 2 0 0 1 2 2v1l1 .5-1 .5v1a2 2 0 0 1-2 2"
      {...s}
    />
    <circle cx={12} cy={12} r={1.1} {...dot} />
  </>
))

export const ToolAsciiArtIcon = createIcon("tool-ascii-art", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3)} s={s} />
    <path d="M7 15 9.5 9 12 15M8 13.2h3M14.5 9v6M17 9v6" {...s} />
  </>
))

export const ToolTextCaseIcon = createIcon("tool-text-case", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3.2)} s={s} />
    <path
      d="M6.8 14.8 9.2 9.2l2.4 5.6M7.6 13.2h3.2M14.2 13.5a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0M17.8 11.7v3.6"
      {...s}
    />
  </>
))

export const ToolRot13Icon = createIcon("tool-rot13", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path d="M12 6.8v2.4M12 14.8v2.4M6.8 12h2.4M14.8 12h2.4" {...s} />
    <circle cx={12} cy={12} r={2} {...s} />
  </>
))

export const ToolWhitespaceIcon = createIcon("tool-whitespace", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.2)} s={s} />
    <path d="M7.5 9.5h9M7.5 14.5h3.5M14.5 14.5h2M13 13l3 3M16 13l-3 3" {...s} />
  </>
))

export const ToolCompressorIcon = createIcon("tool-compressor", (s) => (
  <>
    <Duo d={squircle(4.5, 7, 15, 10, 2.8)} s={s} />
    <path
      d="M12 3.2v3.6M9.8 5 12 7.2 14.2 5M12 20.8v-3.6M9.8 19 12 16.8 14.2 19"
      {...s}
    />
  </>
))

export const ToolReadingTimeIcon = createIcon("tool-reading-time", (s) => (
  <>
    <Duo
      d="M4.5 5.5h5.8a2.2 2.2 0 0 1 2.2 2.2v10.8H6a2 2 0 0 1-1.5-2V5.5z"
      s={s}
    />
    <path
      d="M19.5 5.5h-5.8a2.2 2.2 0 0 0-2.2 2.2v10.8h6.5a2 2 0 0 0 1.5-2V5.5z"
      {...s}
    />
  </>
))

export const ToolParaCounterIcon = createIcon("tool-para-counter", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.2)} s={s} />
    <path d="M11 8.5H9.2a2.2 2.2 0 0 0 0 4.4H11m0-4.4v7.5m3.5-7.5v7.5" {...s} />
  </>
))

export const ToolEscapeUnescapeIcon = createIcon(
  "tool-escape-unescape",
  (s) => (
    <>
      <Duo d={squircle(3.5, 5, 17, 14, 3.2)} s={s} />
      <path d="m7.5 9.2 4 5.6M13.5 9.5h3M13.5 14.5h3" {...s} />
      <circle cx={15} cy={12} r={1} {...dot} />
    </>
  )
)

export const ToolLineSortIcon = createIcon("tool-line-sort", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.2)} s={s} />
    <path
      d="M7.5 8.8h5M7.5 12h4M7.5 15.2h3M15.5 8.5v7M13.8 13.8l1.7 1.7 1.7-1.7"
      {...s}
    />
  </>
))

export const ToolDelimiterIcon = createIcon("tool-delimiter", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3.2)} s={s} />
    <path d="M9.5 8.5v7M14.5 8.5v7M6.5 12h11" {...s} />
  </>
))

export const ToolColorPaletteIcon = createIcon("tool-color-palette", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <circle cx={9} cy={9.5} r={1.2} {...dot} />
    <circle cx={14.5} cy={9.5} r={1.2} {...dot} />
    <circle cx={9.5} cy={14.5} r={1.2} {...dot} />
    <circle cx={15} cy={14} r={1.6} {...s} />
  </>
))

export const ToolRgbToHexIcon = createIcon("tool-rgb-to-hex", (s) => (
  <>
    <DuoCircle cx={9} cy={10} r={4} s={s} />
    <circle cx={15} cy={10} r={4} {...s} />
    <path d="M8 17.5h8" {...s} />
    <circle cx={12} cy={14.8} r={1.1} {...dot} />
  </>
))

export const ToolHexToRgbIcon = createIcon("tool-hex-to-rgb", (s) => (
  <>
    <Duo d="M12 3.8 19 8v8l-7 4.2L5 16V8z" s={s} />
    <circle cx={12} cy={12} r={2} {...dot} />
  </>
))

export const ToolGradientIcon = createIcon("tool-gradient", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.2)} s={s} />
    <path d="M7.5 16 16.5 8M7.5 12l5-4M11.5 16l5-4" {...s} />
  </>
))

export const ToolContrastIcon = createIcon("tool-contrast", (s) => (
  <>
    <circle cx={12} cy={12} r={8.2} {...s} />
    <path
      d="M12 3.8a8.2 8.2 0 0 1 0 16.4z"
      fill="currentColor"
      fillOpacity={0.35}
      stroke="none"
    />
    <path d="M12 3.8v16.4" {...s} />
  </>
))

export const ToolRelationshipIcon = createIcon("tool-relationship", (s) => (
  <>
    <DuoCircle cx={12} cy={7.5} r={3.2} s={s} />
    <circle cx={7.5} cy={16} r={3.2} {...s} />
    <circle cx={16.5} cy={16} r={3.2} {...s} />
  </>
))

export const ToolBlindnessIcon = createIcon("tool-blindness", (s) => (
  <>
    <Duo
      d="M3.5 12c2.2-3.8 5.2-5.5 8.5-5.5s6.3 1.7 8.5 5.5c-2.2 3.8-5.2 5.5-8.5 5.5S5.7 15.8 3.5 12z"
      s={s}
    />
    <circle cx={12} cy={12} r={2.3} {...s} />
    <circle cx={12} cy={12} r={1} {...dot} />
  </>
))

export const ToolColorMeaningIcon = createIcon("tool-color-meaning", (s) => (
  <>
    <Duo
      d="M12 3.8c3.6 4.4 5.8 7.4 5.8 10.4a5.8 5.8 0 0 1-11.6 0c0-3 2.2-6 5.8-10.4z"
      s={s}
    />
    <circle cx={12} cy={14.5} r={1.3} {...dot} />
  </>
))

export const ToolColorValidatorIcon = createIcon(
  "tool-color-validator",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4, 17, 16, 3.5)} s={s} />
      <path d="m8 12.3 2.6 2.6 5.4-5.6" {...s} />
    </>
  )
)

export const ToolTriangleIcon = createIcon("tool-triangle", (s) => (
  <>
    <Duo d="M12 4.5 20 18.8H4z" s={s} />
    <circle cx={12} cy={14.2} r={1.1} {...dot} />
  </>
))

export const ToolGlassmorphismIcon = createIcon("tool-glassmorphism", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 13, 11, 2.8)} s={s} />
    <path d={squircle(7.5, 8.5, 13, 11, 2.8)} {...s} />
    <path d="m11 12.5 3-2.5" {...s} />
  </>
))

export const ToolText3dIcon = createIcon("tool-text-3d", (s) => (
  <>
    <Duo d="M5.5 6.5h11v3H12.8V18H9.2V9.5H5.5z" s={s} />
    <path d="M16.5 6.5 19 9v3h-3.7v8.5h-2.5" {...s} />
  </>
))

export const ToolCodePreviewIcon = createIcon("tool-code-preview", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3)} s={s} />
    <path
      d="M3 8.8h18M8.5 13l-2 1.8 2 1.8M15.5 13l2 1.8-2 1.8M13 12.2l-2 5.2"
      {...s}
    />
  </>
))

export const ToolSvgCssIcon = createIcon("tool-svg-css", (s) => (
  <>
    <Duo d="M12 4.2 19.5 12 12 19.8 4.5 12z" s={s} />
    <circle cx={12} cy={12} r={1.8} {...dot} />
  </>
))

export const ToolMinifyCssIcon = createIcon("tool-minify-css", (s) => (
  <>
    <Duo d={squircle(4.5, 7, 15, 10, 2.6)} s={s} />
    <path d="M9.5 12h5M12 3.2v3.2M12 20.8v-3.2" {...s} />
  </>
))

export const ToolMinifyJsIcon = createIcon("tool-minify-js", (s) => (
  <>
    <Duo d={squircle(4, 5, 16, 14, 3)} s={s} />
    <path
      d="M10 9.5v4.2a1.6 1.6 0 0 1-3 0M14 9.5h2.2a1.2 1.2 0 0 1 0 2.4h-2a1.2 1.2 0 0 1 0 2.4H16.5"
      {...s}
    />
  </>
))

export const ToolJsonMinifierIcon = createIcon("tool-json-minifier", (s) => (
  <>
    <Duo d={squircle(4, 5, 16, 14, 3)} s={s} />
    <path
      d="M9 8.8a1.4 1.4 0 0 0-1.4 1.4v1l-.8.8.8.8v1A1.4 1.4 0 0 0 9 15.2M15 8.8a1.4 1.4 0 0 1 1.4 1.4v1l.8.8-.8.8v1a1.4 1.4 0 0 1-1.4 1.4"
      {...s}
    />
  </>
))

export const ToolHtmlMinifierIcon = createIcon("tool-html-minifier", (s) => (
  <>
    <Duo d={squircle(4, 5, 16, 14, 3)} s={s} />
    <path d="M9.2 9.5 6.8 12l2.4 2.5M14.8 9.5l2.4 2.5-2.4 2.5" {...s} />
  </>
))

export const ToolYamlJsonIcon = createIcon("tool-yaml-json", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.2)} s={s} />
    <path d="M7.5 9.5h4.5M7.5 13h7M7.5 16.5h4.5" {...s} />
    <circle cx={15.8} cy={9.5} r={1.1} {...dot} />
  </>
))

export const ToolMdHtmlPlainIcon = createIcon("tool-md-html-plain", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3)} s={s} />
    <path
      d="M6.5 14.5v-5l2 2.5 2-2.5v5M14 12h4.5M16.5 9.8 18.8 12l-2.3 2.2"
      {...s}
    />
  </>
))

export const ToolBinaryDecimalIcon = createIcon("tool-binary-decimal", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <circle cx={8.8} cy={9.8} r={1.8} {...s} />
    <path d="M14.5 8v3.6M14.5 14v3.6" {...s} />
    <circle cx={8.8} cy={15.5} r={1.1} {...dot} />
  </>
))

export const ToolHexAsciiIcon = createIcon("tool-hex-ascii", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
    <path
      d="M7.5 9.5v5M11.5 9.5v5M7.5 12h4M14.5 14.5l3-5M14.5 9.5l3 5"
      {...s}
    />
  </>
))

export const ToolPhpJsonIcon = createIcon("tool-php-json", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 3.5)} s={s} />
    <path
      d="M8 14.5v-5h2a1.4 1.4 0 0 1 0 2.8H8M14.2 14.5v-5h2a1.4 1.4 0 0 1 0 2.8h-2"
      {...s}
    />
  </>
))

export const ToolGzipIcon = createIcon("tool-gzip", (s) => (
  <>
    <Duo d={squircle(5, 3.5, 14, 17, 3)} s={s} />
    <path d="M10.5 7h3M10.5 10.5h3M10.5 14h3M12 3.5v13.5" {...s} />
    <circle cx={12} cy={17.5} r={1} {...dot} />
  </>
))

export const ToolJsonTableIcon = createIcon("tool-json-table", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10M15.5 9.5v10" {...s} />
  </>
))

export const ToolJsonSizeIcon = createIcon("tool-json-size", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M7.5 16v-4.5M12 16V8M16.5 16v-6.5" {...s} />
  </>
))

export const ToolSideDiffIcon = createIcon("tool-side-diff", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3)} s={s} />
    <path d="M12 4.5v15M6.5 10.5h3M6.5 14h3M14.5 12h3M16 10.5v3" {...s} />
  </>
))

export const ToolJsonKeysIcon = createIcon("tool-json-keys", (s) => (
  <>
    <DuoCircle cx={9} cy={12} r={3.5} s={s} />
    <path d="M12.5 12h7M17.5 12v2.5M15 12v1.8" {...s} />
  </>
))

export const ToolMdHtmlPreviewIcon = createIcon("tool-md-html-preview", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3)} s={s} />
    <path d="M12 4.5v15M6 9.5h3.5M6 13h3M14.5 11.5 16.5 13.5 19 9.8" {...s} />
  </>
))

export const ToolHtmlValidatorIcon = createIcon("tool-html-validator", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.2)} s={s} />
    <path
      d="M8.5 9.5 6 12l2.5 2.5M15.5 9.5 18 12l-2.5 2.5M10.5 12l1.2 1.4 2.6-2.8"
      {...s}
    />
  </>
))

export const ToolJsonValidatorIcon = createIcon("tool-json-validator", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.2)} s={s} />
    <path
      d="M8.5 8.5a1.5 1.5 0 0 0-1.5 1.5v1l-.8 1 .8 1v1a1.5 1.5 0 0 0 1.5 1.5M15.5 8.5a1.5 1.5 0 0 1 1.5 1.5v1l.8 1-.8 1v1a1.5 1.5 0 0 1-1.5 1.5M10.4 12.2l1.2 1.2 2.4-2.5"
      {...s}
    />
  </>
))

export const ToolXmlValidatorIcon = createIcon("tool-xml-validator", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.2)} s={s} />
    <path d="M8 9.2 6 12l2 2.8M16 9.2l2 2.8-2 2.8M13.2 8.5 10.8 15.5" {...s} />
  </>
))

export const ToolEmailValidatorIcon = createIcon(
  "tool-email-validator",
  (s) => (
    <>
      <Duo d={squircle(3, 5.5, 18, 13, 2.8)} s={s} />
      <path d="m4.5 7 7.5 5 7.5-5" {...s} />
    </>
  )
)

export const ToolUrlValidatorIcon = createIcon("tool-url-validator", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path
      d="M3.8 12h16.4M12 3.8a11 11 0 0 1 0 16.4M12 3.8a11 11 0 0 0 0 16.4"
      {...s}
    />
  </>
))

export const ToolCreditCardIcon = createIcon("tool-credit-card", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 2.8)} s={s} />
    <path d="M3 10h18M7 15h4" {...s} />
  </>
))

export const ToolFaviconCheckerIcon = createIcon(
  "tool-favicon-checker",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
      <path d="M3.5 9h17" {...s} />
      <circle cx={6.8} cy={6.8} r={1} {...dot} />
      <path d="m9.5 14.2 2 2 3.8-4" {...s} />
    </>
  )
)

export const ToolSocialShareIcon = createIcon("tool-social-share", (s) => (
  <>
    <DuoCircle cx={17.5} cy={6.5} r={2.8} s={s} />
    <circle cx={6.5} cy={12} r={2.8} {...s} />
    <circle cx={17.5} cy={17.5} r={2.8} {...s} />
    <path d="m9 10.8 6-3M9 13.2l6 3" {...s} />
  </>
))

export const ToolAltTextIcon = createIcon("tool-alt-text", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 2.8)} s={s} />
    <path d="M4.5 16.5 9.5 11.5l3.5 3.5 2.5-2.5 4 4" {...s} />
    <circle cx={9} cy={9} r={1.2} {...dot} />
  </>
))

export const ToolBrokenLinkIcon = createIcon("tool-broken-link", (s) => (
  <>
    <Duo
      d="M9.5 14.5 7 17a3 3 0 0 1-4.2-4.2l2.5-2.5M14.5 9.5 17 7a3 3 0 0 1 4.2 4.2l-2.5 2.5"
      s={s}
    />
    <path d="m9.5 9.5 5 5" {...s} />
  </>
))

export const ToolHtmlTagCounterIcon = createIcon(
  "tool-html-tag-counter",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
      <path
        d="M8.5 9.8 6 12l2.5 2.2M15.5 9.8 18 12l-2.5 2.2M12 8.8v6.4"
        {...s}
      />
    </>
  )
)

export const ToolHtmlFormatterIcon = createIcon("tool-html-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path
      d="M8.2 9.5 6 12l2.2 2.5M15.8 9.5 18 12l-2.2 2.5M10.5 10h3M10.5 14h3"
      {...s}
    />
  </>
))

export const ToolCssFormatterIcon = createIcon("tool-css-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M8 9h8M10 12h6M10 15h4" {...s} />
  </>
))

export const ToolJsFormatterIcon = createIcon("tool-js-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path
      d="M9 9.5v4.5a1.5 1.5 0 0 1-2.5 0M13 9.5h3M13 12.2h3M13 15h2"
      {...s}
    />
  </>
))

export const ToolXmlFormatterIcon = createIcon("tool-xml-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="m7.5 9.5 2.5 5M10 9.5l-2.5 5M14 9.5v5h2.5" {...s} />
  </>
))

export const ToolGraphqlFormatterIcon = createIcon(
  "tool-graphql-formatter",
  (s) => (
    <>
      <Duo d="M12 4 19 8v8l-7 4-7-4V8z" s={s} />
      <path d="m12 4.5 6 10.5H6z" {...s} />
    </>
  )
)

export const ToolCssScssIcon = createIcon("tool-css-scss", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M7.5 9h5M9.5 12.2h6M11.5 15.4h5" {...s} />
  </>
))

export const ToolErbFormatterIcon = createIcon("tool-erb-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M8.5 9.5 6 12l2.5 2.5M15.5 9.5 18 12l-2.5 2.5" {...s} />
    <circle cx={12} cy={12} r={1.3} {...dot} />
  </>
))

export const ToolHamlHtmlIcon = createIcon("tool-haml-html", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M7 9.5h3M9 12.5h5M11 15.5h6" {...s} />
  </>
))

export const ToolHmacIcon = createIcon("tool-hmac", (s) => (
  <>
    <Duo
      d="M12 3.5 18.5 6.2v5.4c0 4.3-2.7 7.6-6.5 9.1-3.8-1.5-6.5-4.8-6.5-9.1V6.2z"
      s={s}
    />
    <circle cx={10.5} cy={11.5} r={1.8} {...s} />
    <path d="M12.3 11.5h3.5M14.5 11.5v1.6" {...s} />
  </>
))

export const ToolBasicAuthIcon = createIcon("tool-basic-auth", (s) => (
  <>
    <Duo d={squircle(3.5, 5.5, 17, 13, 3)} s={s} />
    <circle cx={8.8} cy={12} r={1.8} {...s} />
    <path d="M12.5 10.5h4.5M12.5 13.5h3.2" {...s} />
  </>
))

export const ToolBcryptIcon = createIcon("tool-bcrypt", (s) => (
  <>
    <Duo d={squircle(4.5, 10, 15, 10.5, 3)} s={s} />
    <path d="M8 10V7.8a4 4 0 0 1 8 0V10" {...s} />
    <path d="M9.5 14.5h5M12 13v3" {...s} />
  </>
))

export const ToolPasswordStrengthIcon = createIcon(
  "tool-password-strength",
  (s) => (
    <>
      <Duo
        d="M12 3.5 18.5 6.2v5.4c0 4.3-2.7 7.6-6.5 9.1-3.8-1.5-6.5-4.8-6.5-9.1V6.2z"
        s={s}
      />
      <path d="M8.5 14v-2.2M12 14v-4.2M15.5 14v-6" {...s} />
    </>
  )
)

export const ToolBip39Icon = createIcon("tool-bip39", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path
      d="M7.5 9h3.5M13 9h3.5M7.5 12h4.5M14 12h2.5M7.5 15h3M12.5 15h4"
      {...s}
    />
  </>
))

export const ToolDataEncryptIcon = createIcon("tool-data-encrypt", (s) => (
  <>
    <Duo d={squircle(4.5, 9.5, 15, 11, 3)} s={s} />
    <path d="M8.2 9.5V7.5a3.8 3.8 0 0 1 7.6 0v2" {...s} />
    <circle cx={12} cy={14.8} r={1.3} {...dot} />
  </>
))

export const ToolPgpKeyIcon = createIcon("tool-pgp-key", (s) => (
  <>
    <DuoCircle cx={9} cy={12} r={4.2} s={s} />
    <circle cx={9} cy={12} r={1.2} {...dot} />
    <path d="M13.2 12h6.8M17.2 12v2.4M19.5 12v1.6" {...s} />
  </>
))

export const ToolUlidIcon = createIcon("tool-ulid", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
    <path d="M7.5 15V9.5M12 15V11M16.5 15V8.5" {...s} />
    <circle cx={16.5} cy={7.2} r={1} {...dot} />
  </>
))

export const ToolQueryJsonIcon = createIcon("tool-query-json", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.2)} s={s} />
    <path
      d="M8.5 9.2c-1 0-1.5.5-1.5 1.3v.8l-.8.7.8.7v.8c0 .8.5 1.3 1.5 1.3M15.5 9.2c1 0 1.5.5 1.5 1.3v.8l.8.7-.8.7v.8c0 .8-.5 1.3-1.5 1.3"
      {...s}
    />
    <path d="M10.5 12h3M12.3 10.4 14 12l-1.7 1.6" {...s} />
  </>
))

export const ToolFakerDataIcon = createIcon("tool-faker-data", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M3.5 9h17M3.5 14h17M9.5 9v11" {...s} />
    <circle cx={6.5} cy={6.5} r={0.9} {...dot} />
    <circle cx={14.5} cy={11.5} r={0.9} {...dot} />
  </>
))

export const ToolChmodIcon = createIcon("tool-chmod", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3.2)} s={s} />
    <path
      d="M7.5 9.5v5M12 9.5v5M16.5 9.5v5M7.5 11.2h2M12 12.8h2M16.5 10.5h2"
      {...s}
    />
  </>
))

export const ToolCodeLineCounterIcon = createIcon(
  "tool-code-line-counter",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
      <path
        d="M7 9h1.5M10.5 9h6.5M7 12h1.5M10.5 12h4.5M7 15h1.5M10.5 15h6"
        {...s}
      />
    </>
  )
)

export const ToolKeyboardInfoIcon = createIcon("tool-keyboard-info", (s) => (
  <>
    <Duo d={squircle(3, 6, 18, 12, 2.8)} s={s} />
    <path d="M6.5 10h1.5M10 10h1.5M13.5 10h1.5M16.8 10h.7M8.5 14.5h7" {...s} />
  </>
))

export const ToolSlugGeneratorIcon = createIcon("tool-slug-generator", (s) => (
  <>
    <Duo d={squircle(3.5, 6.5, 17, 11, 3.5)} s={s} />
    <path d="M7 12h3M12 12h1.5M15.5 12H17" {...s} />
    <circle cx={12} cy={12} r={0.9} {...dot} />
  </>
))

export const ToolSvgToReactIcon = createIcon("tool-svg-to-react", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={2.2} s={s} />
    <ellipse
      cx={12}
      cy={12}
      rx={8.5}
      ry={3.2}
      transform="rotate(30 12 12)"
      {...s}
    />
    <ellipse
      cx={12}
      cy={12}
      rx={8.5}
      ry={3.2}
      transform="rotate(-30 12 12)"
      {...s}
    />
  </>
))

export const ToolCssSpecificityIcon = createIcon(
  "tool-css-specificity",
  (s) => (
    <>
      <Duo d="M12 4 19.5 8 12 12 4.5 8z" s={s} />
      <path d="m4.5 12 7.5 4 7.5-4M4.5 16l7.5 4 7.5-4" {...s} />
    </>
  )
)

export const ToolResponsiveFontIcon = createIcon(
  "tool-responsive-font",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
      <path d="M6.5 15 9 8.5 11.5 15M7.3 13h3.4M14 15l1.8-4.5L17.5 15" {...s} />
    </>
  )
)

export const ToolDataUrlIcon = createIcon("tool-data-url", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
    <path d="M7 9.5h4.5M7 13h10M14.5 9.5H17" {...s} />
  </>
))

export const ToolHtmlJsxIcon = createIcon("tool-html-jsx", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="m8.2 9.5-2 2.5 2 2.5M15.8 9.5l2 2.5-2 2.5M13 8.5l-2 7" {...s} />
  </>
))

export const ToolHtmlPreviewIcon = createIcon("tool-html-preview", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3)} s={s} />
    <path
      d="M3 9h18M7.5 14c1.2-1.8 3-2.6 4.5-2.6s3.3.8 4.5 2.6c-1.2 1.8-3 2.6-4.5 2.6S8.7 15.8 7.5 14z"
      {...s}
    />
    <circle cx={12} cy={14} r={1} {...dot} />
  </>
))

export const ToolPhpSerializeIcon = createIcon("tool-php-serialize", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path
      d="M8.5 9.5h2.2a1.3 1.3 0 0 1 0 2.6H8.5v2.9M14.2 9.5h2a1.3 1.3 0 0 1 0 2.6h-2"
      {...s}
    />
  </>
))

export const ToolScssFormatterIcon = createIcon("tool-scss-formatter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M7.5 9h5M9.5 12h6M9.5 15h4" {...s} />
    <circle cx={7.5} cy={12} r={0.9} {...dot} />
  </>
))

export const ToolSemverIcon = createIcon("tool-semver", (s) => (
  <>
    <Duo d={squircle(3.5, 6, 17, 12, 3)} s={s} />
    <circle cx={7.5} cy={12} r={1.2} {...dot} />
    <circle cx={12} cy={12} r={1.2} {...dot} />
    <circle cx={16.5} cy={12} r={1.2} {...dot} />
  </>
))

export const ToolUidDecoderIcon = createIcon("tool-uid-decoder", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M7.5 9.5h9M7.5 12.5h5.5M15.5 12.5H17M7.5 15.5h4" {...s} />
  </>
))

export const ToolUrlParserIcon = createIcon("tool-url-parser", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path
      d="M4.2 12h15.6M12 3.8a11 11 0 0 1 0 16.4M12 3.8a11 11 0 0 0 0 16.4"
      {...s}
    />
  </>
))

export const ToolImageCompressorIcon = createIcon(
  "tool-image-compressor",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
      <path d="m6.5 16.5 4-4.2 3 3 2.5-2.3 2 3.5" {...s} />
      <path d="M12 2.5v3.5M10 4.5 12 6.5l2-2" {...s} />
    </>
  )
)

export const ToolSvgOptimizerIcon = createIcon("tool-svg-optimizer", (s) => (
  <>
    <Duo d="M12 3.8 19.2 8v8L12 20.2 4.8 16V8z" s={s} />
    <path d="m8.8 12.2 2.2 2.2 4.2-4.6" {...s} />
  </>
))

export const ToolFaviconGenIcon = createIcon("tool-favicon-gen", (s) => (
  <>
    <Duo d={squircle(4, 4, 16, 16, 4)} s={s} />
    <path
      d="M12 7.5 13.4 10.6 16.8 11l-2.5 2.2.7 3.3-3-1.7-3 1.7.7-3.3L7.2 11l3.4-.4z"
      {...s}
    />
  </>
))

export const ToolBase64ImageOptIcon = createIcon("tool-base64-img-opt", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M7.5 10h4M7.5 14h3M15.5 8.5v7M13.5 13.5 15.5 15.5l2-2" {...s} />
  </>
))

export const ToolImageBase64OptIcon = createIcon("tool-img-base64-opt", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <circle cx={9} cy={9.5} r={1.3} {...dot} />
    <path
      d="m6.5 16.5 3.8-4 2.7 2.8M15.5 9.5v6M13.5 11.5 15.5 9.5l2 2"
      {...s}
    />
  </>
))

export const ToolBase64ImageConvIcon = createIcon(
  "tool-base64-img-conv",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
      <path
        d="m7.5 10 2.2-2.2M7.5 10l2.2 2.2M7.5 10H16M16.5 14l-2.2-2.2M16.5 14l-2.2 2.2M16.5 14H8"
        {...s}
      />
    </>
  )
)

export const ToolIconMakerIcon = createIcon("tool-icon-maker", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 8, 8, 2)} s={s} />
    <path
      d="M13.5 3.5h5a2 2 0 0 1 2 2v5h-7zM3.5 13.5h7v7h-5a2 2 0 0 1-2-2zM13.5 13.5h7v5a2 2 0 0 1-2 2h-5z"
      {...s}
    />
  </>
))

export const ToolImageExtractorIcon = createIcon(
  "tool-image-extractor",
  (s) => (
    <>
      <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
      <path
        d="m6.5 16.5 3.8-3.8 2.8 2.8M14.5 11.5 17 9M17 9h-2.5M17 9v2.5"
        {...s}
      />
    </>
  )
)

export const ToolSvgExtractorIcon = createIcon("tool-svg-extractor", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="m8 9.5-2 2.5 2 2.5M16 9.5l2 2.5-2 2.5" {...s} />
    <circle cx={12} cy={12} r={1.5} {...dot} />
  </>
))

export const ToolTextToSvgIcon = createIcon("tool-text-to-svg", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path d="M8 9h8M12 9v6.5" {...s} />
    <circle cx={7.5} cy={16} r={1} {...dot} />
    <circle cx={16.5} cy={16} r={1} {...dot} />
  </>
))

export const ToolFontPreviewerIcon = createIcon("tool-font-previewer", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path
      d="M7.5 15.5 10.5 8l3 7.5M8.5 13.2h4M15.5 15.5v-5m0 2.5a1.5 1.5 0 0 1 3 0v2.5"
      {...s}
    />
  </>
))

export const ToolFontLigatureIcon = createIcon("tool-font-ligature", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 14, 3)} s={s} />
    <path
      d="M7.5 15.5v-5a2 2 0 0 1 2-2h1.5M7 11.5h4M13.5 8.5v7M13.5 15.5h3"
      {...s}
    />
  </>
))

export const ToolFontFallbackIcon = createIcon("tool-font-fallback", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path
      d="M7 9.5h6M7 13h4.5M15 9.5v5.5M15 15l-1.5-1.5M15 15l1.5-1.5"
      {...s}
    />
  </>
))

export const ToolFontLineHeightIcon = createIcon(
  "tool-font-line-height",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
      <path
        d="M6.5 8v8M5.2 9.5 6.5 8l1.3 1.5M5.2 14.5 6.5 16l1.3-1.5M10.5 9h7M10.5 12h7M10.5 15h5"
        {...s}
      />
    </>
  )
)

export const ToolFontMetadataIcon = createIcon("tool-font-metadata", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <circle cx={12} cy={8.5} r={1} {...dot} />
    <path d="M12 11.5v4.5M8.5 16h7" {...s} />
  </>
))

export const ToolFontGlyphIcon = createIcon("tool-font-glyph", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M9.5 4v16M14.5 4v16M3.5 9.5h17M3.5 14.5h17" {...soft} />
    <path d="M10.8 11.2h2.4M12 10v4" {...s} />
  </>
))

export const ToolFontComparisonIcon = createIcon(
  "tool-font-comparison",
  (s) => (
    <>
      <Duo d={squircle(3.5, 4.5, 7.5, 15, 2)} s={s} />
      <path
        d="M13 4.5h5.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H13zM6 15l1.2-5L8.4 15M15.2 15l1.2-5 1.2 5"
        {...s}
      />
    </>
  )
)

export const ToolFontSubsetterIcon = createIcon("tool-font-subsetter", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <circle cx={8.5} cy={15} r={1.8} {...s} />
    <circle cx={15.5} cy={15} r={1.8} {...s} />
    <path d="M9.8 13.7 15.5 8M14.2 13.7 8.5 8" {...s} />
  </>
))

export const ToolFontConverterIcon = createIcon("tool-font-converter", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path d="M8.5 10h7l-2-2M15.5 14h-7l2 2" {...s} />
  </>
))

export const ToolFontPairIcon = createIcon("tool-font-pair", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <path
      d="M6.8 15 9 9l2.2 6M7.5 13.2h3M14 15v-4.2m0 2.1a1.4 1.4 0 0 1 2.8 0V15"
      {...s}
    />
  </>
))

export const ToolDeviceInfoIcon = createIcon("tool-device-info", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 13, 10.5, 2.5)} s={s} />
    <path d="M8 18h4M10 15v3" {...s} />
    <rect x={14.5} y={9.5} width={6} height={10} rx={1.8} {...s} />
  </>
))

export const ToolIpInfoIcon = createIcon("tool-ip-info", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <path d="M3.8 12h16.4M12 3.8v16.4" {...soft} />
    <circle cx={12} cy={12} r={2.2} {...s} />
  </>
))

export const ToolUserAgentIcon = createIcon("tool-user-agent", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3)} s={s} />
    <circle cx={9} cy={10} r={1.8} {...s} />
    <path
      d="M6.5 15.5c.7-1.4 1.8-2 2.5-2s1.8.6 2.5 2M14 10h4M14 13.5h3"
      {...s}
    />
  </>
))

export const ToolComparePdfIcon = createIcon("tool-compare-pdf", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 8, 16, 2)} s={s} />
    <path d="M13 4h5.5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H13z" {...s} />
    <path d="M6 10h3M6 13.5h3M15.2 10h3M15.2 13.5h3" {...s} />
  </>
))

export const ToolAiSentimentIcon = createIcon("tool-ai-sentiment", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.2} s={s} />
    <circle cx={9.2} cy={10.2} r={1} {...dot} />
    <circle cx={14.8} cy={10.2} r={1} {...dot} />
    <path d="M8.5 14.2a4.2 4.2 0 0 0 7 0" {...s} />
  </>
))

export const ToolAiSummarizerIcon = createIcon("tool-ai-summarizer", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M7.5 8.5h9M7.5 11.5h6M10 15.5h6.5" {...s} />
    <circle cx={7.5} cy={15.5} r={1.1} {...dot} />
  </>
))

export const ToolTotpIcon = createIcon("tool-totp", (s) => (
  <>
    <DuoCircle cx={12} cy={13} r={7.5} s={s} />
    <path d="M12 9.2V13l2.6 1.6M9.5 3.5h5" {...s} />
    <circle cx={12} cy={13} r={1} {...dot} />
  </>
))

export const ToolX509Icon = createIcon("tool-x509", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 12.5, 3)} s={s} />
    <path d="M7 8.5h7M7 11.5h4.5" {...s} />
    <circle cx={16} cy={16.5} r={2.6} {...soft} />
    <circle cx={16} cy={16.5} r={2.6} {...s} />
    <path d="m14.7 18.8-.7 2.7 2-1 2 1-.7-2.7" {...s} />
  </>
))

export const ToolKeyPairIcon = createIcon("tool-key-pair", (s) => (
  <>
    <DuoCircle cx={7.5} cy={8} r={3.6} s={s} />
    <DuoCircle cx={16.5} cy={16} r={3.6} s={s} />
    <path d="M10.2 10.6 13.8 13.4M7.5 11.6V20M16.5 12.4V4" {...s} />
  </>
))

export const ToolIbanIcon = createIcon("tool-iban", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 3)} s={s} />
    <path d="M3 9.5h18M6.5 14.5h4M14 14.5h3.5" {...s} />
  </>
))

export const ToolJsonSchemaIcon = createIcon("tool-json-schema", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.5)} s={s} />
    <path
      d="M9 8c-1.6 0-1.6 1-1.6 2s-.8 2-1.4 2c.6 0 1.4.9 1.4 2s0 2 1.6 2M15 8c1.6 0 1.6 1 1.6 2s.8 2 1.4 2c-.6 0-1.4.9-1.4 2s0 2-1.6 2"
      {...s}
    />
    <circle cx={12} cy={12} r={1.1} {...dot} />
  </>
))

export const ToolTomlIcon = createIcon("tool-toml", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M7 8h5M7 12h3.5M13 12h4M7 16h3.5M13 16h4" {...s} />
    <path d="M14 8h3" {...s} />
  </>
))

export const ToolDockerComposeIcon = createIcon("tool-docker-compose", (s) => (
  <>
    <Duo d={squircle(3, 11, 18, 8.5, 2.5)} s={s} />
    <path
      d="M5.5 7h3.5v4H5.5zM10.25 7h3.5v4h-3.5zM10.25 3h3.5v4h-3.5zM15 7h3.5v4H15z"
      {...s}
    />
    <path d="M7 15.2h10" {...s} />
  </>
))

export const ToolJsonDiffIcon = createIcon("tool-json-diff", (s) => (
  <>
    <Duo d={squircle(3, 4, 8, 16, 2.5)} s={s} />
    <Duo d={squircle(13, 4, 8, 16, 2.5)} s={s} />
    <path d="M5.5 9h3M15.5 9h3M17 7.5v3M5.5 14h3M15.5 14h3" {...s} />
  </>
))

export const ToolRobotsIcon = createIcon("tool-robots", (s) => (
  <>
    <Duo d={squircle(4.5, 7, 15, 12, 3.5)} s={s} />
    <path d="M12 7V4M9.5 4h5M4.5 12.5H3M21 12.5h-1.5M9.5 16h5" {...s} />
    <circle cx={9.2} cy={12} r={1.1} {...dot} />
    <circle cx={14.8} cy={12} r={1.1} {...dot} />
  </>
))

export const ToolSitemapIcon = createIcon("tool-sitemap", (s) => (
  <>
    <Duo d={squircle(9, 3, 6, 5, 1.5)} s={s} />
    <Duo d={squircle(3, 16, 6, 5, 1.5)} s={s} />
    <Duo d={squircle(15, 16, 6, 5, 1.5)} s={s} />
    <path d="M12 8v4M6 16v-2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2" {...s} />
  </>
))

export const ToolWifiQrIcon = createIcon("tool-wifi-qr", (s) => (
  <>
    <path
      d="M3.5 9.5a12 12 0 0 1 17 0M6.5 12.8a7.6 7.6 0 0 1 11 0M9.5 16a3.4 3.4 0 0 1 5 0"
      {...s}
    />
    <circle cx={12} cy={19} r={1.4} {...dot} />
  </>
))

export const ToolEnvIcon = createIcon("tool-env", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M7 9h3.5M12.5 9h4.5M7 13h3.5M12.5 13h3M7 17h3.5" {...s} />
    <circle cx={11.5} cy={9} r={0.5} {...dot} />
    <circle cx={11.5} cy={13} r={0.5} {...dot} />
  </>
))

export const ToolBezierIcon = createIcon("tool-bezier", (s) => (
  <>
    <path d="M4 20C11 20 13 4 20 4" {...s} />
    <path d="M4 20 10 6M20 4l-6 14" {...s} strokeDasharray="2 2.5" />
    <circle cx={10} cy={6} r={1.8} {...soft} />
    <circle cx={10} cy={6} r={1.8} {...s} />
    <circle cx={14} cy={18} r={1.8} {...soft} />
    <circle cx={14} cy={18} r={1.8} {...s} />
  </>
))

export const ToolMathCalcIcon = createIcon("tool-math-calc", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.5)} s={s} />
    <path
      d="M7.5 9h4M9.5 7v4M13.5 9h3M14 14.5l2.5 2.5M16.5 14.5 14 17M7.5 15.5h4"
      {...s}
    />
  </>
))

export const ToolMdTableIcon = createIcon("tool-md-table", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 2.8)} s={s} />
    <path d="M3 9.5h18M3 14.5h18M9 4.5v15M15 4.5v15" {...s} />
  </>
))

export const ToolRomanIcon = createIcon("tool-roman", (s) => (
  <>
    <Duo d={squircle(3, 5, 18, 14, 3)} s={s} />
    <path d="M6.5 9v6M9.5 9l1.75 6L13 9M15.5 9l2.5 6M18 9l-2.5 6" {...s} />
  </>
))

export const ToolBitsIcon = createIcon("tool-bits", (s) => (
  <>
    <Duo d={squircle(3, 6, 18, 12, 3)} s={s} />
    <path d="M7 10v4M10.5 10h1.5v4M15.5 10v4M17.5 10v4" {...s} />
  </>
))

export const ToolChecksumIcon = createIcon("tool-checksum", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.5)} s={s} />
    <path d="M7.5 9h9M7.5 12h5" {...s} />
    <path d="m12.5 16 1.8 1.8 3.4-3.6" {...s} />
  </>
))

export const ToolBarcodeIcon = createIcon("tool-barcode", (s) => (
  <>
    <path d={squircle(3, 5, 18, 14, 2.5)} {...soft} />
    <path d="M6 8v8M8.5 8v8M10 8v8M12.5 8v8M15 8v8M16.5 8v8M18 8v8" {...s} />
  </>
))

export const ToolUnicodeIcon = createIcon("tool-unicode", (s) => (
  <>
    <Duo d={squircle(3.5, 3.5, 17, 17, 3.5)} s={s} />
    <path d="M8 8v4.5a2.5 2.5 0 0 0 5 0V8M15.5 8v8" {...s} />
  </>
))

export const ToolPunycodeIcon = createIcon("tool-punycode", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path
      d="M3.5 12h17M12 3.5c2.4 2.3 3.5 5.2 3.5 8.5s-1.1 6.2-3.5 8.5M12 3.5C9.6 5.8 8.5 8.7 8.5 12s1.1 6.2 3.5 8.5"
      {...s}
    />
  </>
))

export const ToolSecHeadersIcon = createIcon("tool-sec-headers", (s) => (
  <>
    <Duo d="M12 3 19 6v5.5c0 4.2-3 7.8-7 9.5-4-1.7-7-5.3-7-9.5V6z" s={s} />
    <path d="M9 10h6M9 13.5h4" {...s} />
  </>
))

export const ToolCspIcon = createIcon("tool-csp", (s) => (
  <>
    <Duo d="M12 3 19 6v5.5c0 4.2-3 7.8-7 9.5-4-1.7-7-5.3-7-9.5V6z" s={s} />
    <path d="m9.5 10-2 2 2 2M14.5 10l2 2-2 2" {...s} />
  </>
))

export const ToolSpfDmarcIcon = createIcon("tool-spf-dmarc", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 3)} s={s} />
    <path d="m3.5 7 8.5 6 8.5-6" {...s} />
    <circle cx={18} cy={17} r={1.2} {...dot} />
  </>
))

export const ToolEmailHeaderIcon = createIcon("tool-email-header", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 18, 13, 3)} s={s} />
    <path d="M6.5 9.5h4M6.5 12.5h7M6.5 15.5h5" {...s} />
    <circle cx={16.5} cy={9.5} r={1.2} {...dot} />
  </>
))

export const ToolGitignoreIcon = createIcon("tool-gitignore", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3)} s={s} />
    <path d="M7 8.5h3M7 12h6M7 15.5h4.5M14.5 14l3 3M17.5 14l-3 3" {...s} />
  </>
))

export const ToolSqlGenIcon = createIcon("tool-sql-gen", (s) => (
  <>
    <path
      d="M5 6.5c0-1.4 3.1-2.5 7-2.5s7 1.1 7 2.5v11c0 1.4-3.1 2.5-7 2.5s-7-1.1-7-2.5z"
      {...soft}
    />
    <ellipse cx={12} cy={6.5} rx={7} ry={2.5} {...s} />
    <path
      d="M5 6.5v11c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-11M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"
      {...s}
    />
  </>
))

export const ToolMimeIcon = createIcon("tool-mime", (s) => (
  <>
    <Duo
      d="M6 3h8l4.5 4.5V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"
      s={s}
    />
    <path d="M14 3v4.5h4.5M8 13h8M8 16.5h5" {...s} />
  </>
))

export const ToolTimezoneIcon = createIcon("tool-timezone", (s) => (
  <>
    <DuoCircle cx={12} cy={12} r={8.5} s={s} />
    <path d="M12 7.5V12l3 2" {...s} />
    <path d="M3.5 12h2M18.5 12h2" {...s} />
  </>
))

export const ToolDateCalcIcon = createIcon("tool-date-calc", (s) => (
  <>
    <Duo d={squircle(3.5, 5, 17, 15, 3)} s={s} />
    <path d="M3.5 9.5h17M8 3v4M16 3v4M8 14h3M9.5 12.5v3M13.5 14h3" {...s} />
  </>
))

export const ToolLoanIcon = createIcon("tool-loan", (s) => (
  <>
    <Duo
      d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z"
      s={s}
    />
    <path
      d="M13.8 11.5c-.4-.7-1.1-1-1.8-1-1 0-1.8.6-1.8 1.4 0 1.9 3.6 1 3.6 2.9 0 .8-.8 1.4-1.8 1.4-.8 0-1.5-.4-1.9-1M12 9.5v1M12 16.2v1"
      {...s}
    />
  </>
))

export const ToolClipPathIcon = createIcon("tool-clip-path", (s) => (
  <>
    <Duo d="M12 3 20 9l-3 11H7L4 9z" s={s} />
    <circle cx={12} cy={3.5} r={1.3} {...dot} />
    <circle cx={20} cy={9} r={1.3} {...dot} />
    <circle cx={4} cy={9} r={1.3} {...dot} />
  </>
))

export const ToolCurlIcon = createIcon("tool-curl", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3.5)} s={s} />
    <path d="M7 9.5 9.8 12 7 14.5M12 15h3" {...s} />
    <circle cx={17.4} cy={9} r={1.2} {...dot} />
  </>
))

export const ToolSubnetIcon = createIcon("tool-subnet", (s) => (
  <>
    <Duo d={squircle(8.5, 3, 7, 5.5, 1.6)} s={s} />
    <Duo d={squircle(3, 15.5, 7, 5.5, 1.6)} s={s} />
    <Duo d={squircle(14, 15.5, 7, 5.5, 1.6)} s={s} />
    <path d="M12 8.5V12M6.5 15.5V12h11v3.5" {...s} />
  </>
))

export const ToolHarIcon = createIcon("tool-har", (s) => (
  <>
    <path d={squircle(3, 3.5, 18, 17, 3.5)} {...soft} />
    <path d="M6 7.5h5M8.5 12h7M12.5 16.5H18" {...s} />
    <path d={squircle(3, 3.5, 18, 17, 3.5)} {...s} />
  </>
))

export const ToolSourceMapIcon = createIcon("tool-source-map", (s) => (
  <>
    <Duo d="m9 5-5.5 2.2V19L9 16.8l6 2.2 5.5-2.2V5L15 7.2z" s={s} />
    <path d="M9 5v11.8M15 7.2V19" {...s} />
    <circle cx={12} cy={11.5} r={1.3} {...dot} />
  </>
))

export const ToolJsonRepairIcon = createIcon("tool-json-repair", (s) => (
  <>
    <path d={squircle(6.5, 4, 11, 16, 3)} {...soft} />
    <path
      d="M8.5 4C6.3 4 6 5.2 6 7v2.2c0 1.6-.7 2.3-2 2.8 1.3.5 2 1.2 2 2.8V17c0 1.8.3 3 2.5 3M15.5 4C17.7 4 18 5.2 18 7v2.2c0 1.6.7 2.3 2 2.8-1.3.5-2 1.2-2 2.8V17c0 1.8-.3 3-2.5 3"
      {...s}
    />
    <path d="M12 9v6M9 12h6" {...s} />
  </>
))

export const ToolSchemaCheckIcon = createIcon("tool-json-schema", (s) => (
  <>
    <Duo d={squircle(4, 3, 16, 18, 3.5)} s={s} />
    <path
      d="m7.5 8 1.3 1.3L11 7M7.5 15l1.3 1.3L11 14M14 8.5h2.5M14 15.5h2.5"
      {...s}
    />
  </>
))

export const ToolTableConvertIcon = createIcon("tool-table-convert", (s) => (
  <>
    <Duo d={squircle(3, 3.5, 13, 11.5, 2.6)} s={s} />
    <path
      d="M3 7.5h13M9.5 7.5V15M20.5 11v6a3 3 0 0 1-3 3H10M12.5 17.5 10 20l2.5 2"
      {...s}
    />
  </>
))

export const ToolZipIcon = createIcon("tool-zip", (s) => (
  <>
    <Duo
      d="M7 3h7l5 5v10a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z"
      s={s}
    />
    <path d="M14 3v5h5M9 5.5h1.5M9 8.5h1.5M9 11.5h1.5" {...s} />
    <circle cx={9.8} cy={16} r={1.6} {...s} />
  </>
))

export const ToolImagesPdfIcon = createIcon("tool-images-pdf", (s) => (
  <>
    <Duo d={squircle(3, 3, 12, 10, 2.5)} s={s} />
    <path d="m3.5 11 3.2-3.2 2.6 2.6 1.6-1.6 3.6 3.4" {...s} />
    <circle cx={11.4} cy={6.4} r={1.1} {...dot} />
    <path
      d="M19 9v9a3 3 0 0 1-3 3H9M12 17h3.5M12 17l1.6-1.6M12 17l1.6 1.6"
      {...s}
    />
  </>
))

export const ToolPdfImagesIcon = createIcon("tool-pdf-images", (s) => (
  <>
    <path
      d="M12.5 3H7a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h1.5M12.5 3 17 7.5V9M12.5 3v4.5H17"
      {...s}
    />
    <Duo d={squircle(9.5, 11.5, 11.5, 9.5, 2.4)} s={s} />
    <path d="m10 19 3-2.8 2.2 2 1.5-1.3 3.8 3" {...s} />
    <circle cx={17.7} cy={14.6} r={1} {...dot} />
  </>
))

export const ToolRedirectIcon = createIcon("tool-redirect", (s) => (
  <>
    <Duo d={squircle(3, 4, 7.5, 6.5, 1.9)} s={s} />
    <Duo d={squircle(13.5, 13.5, 7.5, 6.5, 1.9)} s={s} />
    <path
      d="M10.5 7.2h4.2a2.6 2.6 0 0 1 2.6 2.6v3.7M15.2 11.4l2.1 2.1 2.1-2.1"
      {...s}
    />
  </>
))

export const ToolCalendarEventIcon = createIcon("tool-calendar-event", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 16, 3.5)} s={s} />
    <path
      d="M3.5 9.5h17M8 2.8v3.4M16 2.8v3.4M12 12.2v5.4M9.3 14.9h5.4"
      {...s}
    />
  </>
))

export const ToolImageResizerIcon = createIcon("tool-image-resizer", (s) => (
  <>
    <Duo d={squircle(3, 11, 10, 10, 2.8)} s={s} />
    <path d="M8 3h9.5A3.5 3.5 0 0 1 21 6.5V16" {...s} />
    <path d="M12 12l5-5M13.2 6.8H17.2V10.8" {...s} />
  </>
))

export const ToolPhotoEditorIcon = createIcon("tool-photo-editor", (s) => (
  <>
    <path d={squircle(3, 4, 18, 16, 4)} {...soft} />
    <path
      d="M11.5 20H7a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2"
      {...s}
    />
    <circle cx={8.3} cy={9} r={1.15} {...dot} />
    <path d="M3.5 16.5 8 12.8l3 2.4" {...s} />
    <path d="M14.5 20.5l.6-2.700 4.3-4.3 2.1 2.1-4.3 4.3z" {...s} />
  </>
))

export const ToolWatermarkIcon = createIcon("tool-watermark", (s) => (
  <>
    <Duo d={squircle(3, 4, 18, 16, 4)} s={s} />
    <path d="M7 15.5l2.5-7 2.5 7M7.900 13.2h3.2" {...s} />
    <path
      d="M17 10c1.3 1.700 2 2.700 2 3.700a2 2 0 0 1-4 0c0-1 .7-2 2-3.700z"
      {...dot}
    />
  </>
))

export const ToolCollageIcon = createIcon("tool-collage", (s) => (
  <>
    <Duo d={squircle(3, 3, 8, 18, 2.6)} s={s} />
    <Duo d={squircle(14, 3, 7, 7.5, 2.4)} s={s} />
    <Duo d={squircle(14, 13.5, 7, 7.5, 2.4)} s={s} />
    <path d="M3.3 16.5 6.5 13l4.2 4.5" {...s} />
    <circle cx={7.2} cy={7.5} r={1.1} {...dot} />
  </>
))

export const ToolSplitterIcon = createIcon("tool-splitter", (s) => (
  <>
    <Duo d={squircle(3, 3, 7.6, 7.6, 2.4)} s={s} />
    <Duo d={squircle(13.4, 3, 7.6, 7.6, 2.4)} s={s} />
    <Duo d={squircle(3, 13.4, 7.6, 7.6, 2.4)} s={s} />
    <path d="M14 17.2h6.5M17.2 14v6.5" {...s} />
  </>
))

export const ToolPassportIcon = createIcon("tool-passport", (s) => (
  <>
    <Duo d={squircle(4.5, 3, 15, 18, 3.5)} s={s} />
    <circle cx={12} cy={9.5} r={2.6} {...s} />
    <path d="M7.5 17.5c.6-2.3 2.3-3.5 4.5-3.5s3.900 1.2 4.5 3.5" {...s} />
  </>
))

export const TOOL_ICON_MAP: Record<string, DevKitIcon> = {
  "uuid-generator": ToolUuidIcon,
  "regex-tester": ToolRegexIcon,
  "jwt-decoder": ToolJwtIcon,
  "hash-generator": ToolHashIcon,
  "qr-generator": ToolQrIcon,
  "json-to-typescript": ToolJsonToTsIcon,
  "cron-calculator": ToolCronIcon,
  "http-status-lookup": ToolHttpIcon,
  "git-command-generator": ToolGitIcon,
  "responsive-testing": ToolResponsiveIcon,
  playground: ToolPlaygroundIcon,
  "meta-tag-generator": ToolMetaTagIcon,
  "copyright-code-generator": ToolCopyrightIcon,
  "lorem-generator": ToolLoremIcon,
  "text-utilities": ToolTextUtilsIcon,
  "prompt-filler": ToolPromptFillerIcon,
  markdown: ToolMarkdownIcon,
  "morse-code-translator": ToolMorseIcon,
  "color-converter": ToolColorIcon,
  "image-converter": ToolImageConverterIcon,
  "image-background-remover": ToolBgRemoverIcon,
  "password-generator": ToolPasswordIcon,
  "json-formatter": ToolJsonFormatterIcon,
  "code-beautifier": ToolCodeBeautifierIcon,
  "sql-formatter": ToolSqlIcon,
  "css-layout-generator": ToolCssLayoutIcon,
  "css-animation-generator": ToolCssAnimationIcon,
  "css-box-shadow-generator": ToolBoxShadowIcon,
  "css-cursor-viewer": ToolCssCursorIcon,
  "timestamp-converter": ToolTimestampIcon,
  "csv-json-converter": ToolCsvJsonIcon,
  "number-base-converter": ToolNumberBaseIcon,
  base64: ToolBase64Icon,
  "url-encoder": ToolUrlEncoderIcon,
  "font-pairing-suggestions": ToolFontPairingIcon,
  "seo-checker": ToolSeoCheckerIcon,
  "html-pdf-converter": ToolHtmlPdfIcon,
  "screen-recorder": ToolScreenRecorderIcon,
  "word-character-counter": ToolWordCharCounterIcon,
  "line-space-counter": ToolLineSpaceCounterIcon,
  "byte-counter": ToolByteCounterIcon,
  "pomodoro-timer": ToolPomodoroIcon,
  "unit-converter": ToolUnitConverterIcon,
  "angle-converter": ToolAngleConverterIcon,
  "temperature-converter": ToolTemperatureConverterIcon,
  "weight-converter": ToolWeightConverterIcon,
  "time-converter": ToolTimeConverterIcon,
  "base58-encoder-decoder": ToolBase58Icon,
  "html-entities-encoder-decoder": ToolHtmlEntitiesIcon,
  "aspect-ratio-calculator": ToolAspectRatioIcon,
  "pixel-to-rem-calculator": ToolPxRemIcon,
  "css-clamp-calculator": ToolCssClampIcon,
  "line-height-calculator": ToolLineHeightIcon,
  "grid-column-width-calculator": ToolGridWidthIcon,
  "css-unit-converter": ToolCssUnitIcon,
  "z-index-conflict-checker": ToolZIndexIcon,
  "css-validator": ToolCssValidatorIcon,
  "less-formatter": ToolLessFormatterIcon,
  "ascii-art-text-generator": ToolAsciiArtIcon,
  "text-case-converter": ToolTextCaseIcon,
  "rot13-encoder-decoder": ToolRot13Icon,
  "whitespace-cleaner": ToolWhitespaceIcon,
  "text-compressor": ToolCompressorIcon,
  "reading-time-estimator": ToolReadingTimeIcon,
  "paragraph-sentence-counter": ToolParaCounterIcon,
  "escape-unescape": ToolEscapeUnescapeIcon,
  "line-sort-dedupe": ToolLineSortIcon,
  "text-delimiter": ToolDelimiterIcon,
  "color-picker-palette-generator": ToolColorPaletteIcon,
  "rgb-to-hex-converter": ToolRgbToHexIcon,
  "hex-to-rgb-converter": ToolHexToRgbIcon,
  "color-gradient-generator": ToolGradientIcon,
  "color-contrast-checker": ToolContrastIcon,
  "color-relationship-generator": ToolRelationshipIcon,
  "color-blindness-simulator": ToolBlindnessIcon,
  "color-meaning-tool": ToolColorMeaningIcon,
  "color-code-validator": ToolColorValidatorIcon,
  "css-triangle-generator": ToolTriangleIcon,
  "glassmorphism-css-generator": ToolGlassmorphismIcon,
  "css-3d-text-generator": ToolText3dIcon,
  "code-preview-maker": ToolCodePreviewIcon,
  "svg-css-converter": ToolSvgCssIcon,
  "minify-css": ToolMinifyCssIcon,
  "minify-javascript": ToolMinifyJsIcon,
  "json-minifier": ToolJsonMinifierIcon,
  "html-minifier": ToolHtmlMinifierIcon,
  "yaml-json-converter": ToolYamlJsonIcon,
  "markdown-html-plaintext-converter": ToolMdHtmlPlainIcon,
  "binary-to-decimal-converter": ToolBinaryDecimalIcon,
  "hex-ascii-converter": ToolHexAsciiIcon,
  "php-json-converter": ToolPhpJsonIcon,
  "gzip-converter": ToolGzipIcon,
  "json-to-table-viewer": ToolJsonTableIcon,
  "json-size-explorer": ToolJsonSizeIcon,
  "side-by-side-diff-viewer": ToolSideDiffIcon,
  "json-key-counter": ToolJsonKeysIcon,
  "markdown-to-html-previewer": ToolMdHtmlPreviewIcon,
  "html-validator": ToolHtmlValidatorIcon,
  "json-validator": ToolJsonValidatorIcon,
  "xml-validator": ToolXmlValidatorIcon,
  "email-validator": ToolEmailValidatorIcon,
  "url-validator": ToolUrlValidatorIcon,
  "credit-card-validator": ToolCreditCardIcon,
  "favicon-checker": ToolFaviconCheckerIcon,
  "social-share-link-generator": ToolSocialShareIcon,
  "alt-text-checker": ToolAltTextIcon,
  "broken-link-checker": ToolBrokenLinkIcon,
  "html-tag-counter": ToolHtmlTagCounterIcon,
  "html-formatter": ToolHtmlFormatterIcon,
  "css-formatter": ToolCssFormatterIcon,
  "javascript-formatter": ToolJsFormatterIcon,
  "xml-formatter": ToolXmlFormatterIcon,
  "graphql-formatter": ToolGraphqlFormatterIcon,
  "css-to-scss-sass-converter": ToolCssScssIcon,
  "erb-formatter": ToolErbFormatterIcon,
  "haml-html-converter": ToolHamlHtmlIcon,
  "hmac-generator": ToolHmacIcon,
  "basic-auth-generator": ToolBasicAuthIcon,
  "bcrypt-generator": ToolBcryptIcon,
  "password-strength-checker": ToolPasswordStrengthIcon,
  "bip39-passphrase": ToolBip39Icon,
  "data-encrypt-decrypt": ToolDataEncryptIcon,
  "pgp-key-generator": ToolPgpKeyIcon,
  "ulid-generator": ToolUlidIcon,
  "query-string-json-converter": ToolQueryJsonIcon,
  "faker-data-generator": ToolFakerDataIcon,
  "chmod-calculator": ToolChmodIcon,
  "code-line-counter": ToolCodeLineCounterIcon,
  "keyboard-info-viewer": ToolKeyboardInfoIcon,
  "slug-generator": ToolSlugGeneratorIcon,
  "svg-to-react-component": ToolSvgToReactIcon,
  "css-specificity-checker": ToolCssSpecificityIcon,
  "responsive-font-checker": ToolResponsiveFontIcon,
  "data-url-generator": ToolDataUrlIcon,
  "html-jsx-converter": ToolHtmlJsxIcon,
  "html-previewer": ToolHtmlPreviewIcon,
  "php-serialize-unserialize": ToolPhpSerializeIcon,
  "scss-formatter": ToolScssFormatterIcon,
  "semver-calculator": ToolSemverIcon,
  "uid-ulid-decoder": ToolUidDecoderIcon,
  "url-parser": ToolUrlParserIcon,
  "image-compressor": ToolImageCompressorIcon,
  "svg-optimizer": ToolSvgOptimizerIcon,
  "favicon-generator": ToolFaviconGenIcon,
  "base64-image-optimizer": ToolBase64ImageOptIcon,
  "image-base64-optimizer": ToolImageBase64OptIcon,
  "base64-image-converter": ToolBase64ImageConvIcon,
  "icon-maker": ToolIconMakerIcon,
  "image-extractor": ToolImageExtractorIcon,
  "svg-extractor": ToolSvgExtractorIcon,
  "text-to-svg-converter": ToolTextToSvgIcon,
  "font-previewer": ToolFontPreviewerIcon,
  "font-ligature-tester": ToolFontLigatureIcon,
  "font-fallback-tester": ToolFontFallbackIcon,
  "font-line-height-tester": ToolFontLineHeightIcon,
  "font-metadata-viewer": ToolFontMetadataIcon,
  "font-glyph-viewer": ToolFontGlyphIcon,
  "font-comparison-tool": ToolFontComparisonIcon,
  "font-subsetter": ToolFontSubsetterIcon,
  "font-converter": ToolFontConverterIcon,
  "font-pair-previewer": ToolFontPairIcon,
  "device-info": ToolDeviceInfoIcon,
  "ip-info": ToolIpInfoIcon,
  "user-agent-parser": ToolUserAgentIcon,
  "compare-pdf": ToolComparePdfIcon,
  "ai-sentiment-analyzer": ToolAiSentimentIcon,
  "ai-text-summarizer": ToolAiSummarizerIcon,
  "image-resizer": ToolImageResizerIcon,
  "photo-editor": ToolPhotoEditorIcon,
  "image-watermark": ToolWatermarkIcon,
  "photo-collage": ToolCollageIcon,
  "image-splitter": ToolSplitterIcon,
  "passport-photo": ToolPassportIcon,
  "image-rotator": ToolImageConverterIcon,
  "image-to-gif": ToolImageCompressorIcon,
  "logo-generator": ToolColorPaletteIcon,
  "pixel-art-creator": ToolGridWidthIcon,
  "golden-ratio-calculator": ToolAspectRatioIcon,
  "pdf-merger": ToolHtmlPdfIcon,
  "pdf-splitter": ToolHtmlPdfIcon,
  "compound-interest-calculator": CatCalculatorIcon,
  "savings-goal-calculator": CatCalculatorIcon,
  "tip-bill-splitter": CatCalculatorIcon,
  "countdown-timer": ToolPomodoroIcon,
  "invoice-generator": ToolHtmlPdfIcon,
  "text-to-speech": ToolReadingTimeIcon,
  "spin-the-wheel": ToolRot13Icon,
  "dice-coin-roller": ToolGridWidthIcon,
  metronome: ToolTimeConverterIcon,
  "guitar-tuner": ToolMorseIcon,
  "fourier-transform-visualizer": ToolLineHeightIcon,
  "game-of-life": ToolGridWidthIcon,
  "readability-score": ToolReadingTimeIcon,
  "keyword-density": ToolSeoCheckerIcon,
  "headline-analyzer": ToolSeoCheckerIcon,
  "passive-voice-detector": ToolParaCounterIcon,
  "plain-language-checker": ToolWhitespaceIcon,
  "repetitive-word-detector": ToolLineSortIcon,
  "sentence-variety-analyzer": ToolParaCounterIcon,
  "typo-grammar-checker": ToolTextCaseIcon,
  "text-accessibility-checker": ToolAltTextIcon,
  "text-stylometry-analyzer": ToolAiSentimentIcon,
  "image-color-palette": ToolColorPaletteIcon,
  "image-inspector": ToolImageExtractorIcon,
  "image-sharpness-noise-analyzer": ToolImageCompressorIcon,
  "image-redactor": ToolImageExtractorIcon,
  "pdf-inspector": ToolComparePdfIcon,
  "totp-generator": ToolTotpIcon,
  "x509-certificate-decoder": ToolX509Icon,
  "key-pair-generator": ToolKeyPairIcon,
  "iban-validator": ToolIbanIcon,
  "json-to-schema-code": ToolJsonSchemaIcon,
  "toml-converter": ToolTomlIcon,
  "docker-run-to-compose": ToolDockerComposeIcon,
  "json-diff-path": ToolJsonDiffIcon,
  "robots-txt-generator": ToolRobotsIcon,
  "sitemap-generator": ToolSitemapIcon,
  "wifi-qr-generator": ToolWifiQrIcon,
  "env-converter": ToolEnvIcon,
  "cubic-bezier-editor": ToolBezierIcon,
  "math-percentage-calculator": ToolMathCalcIcon,
  "markdown-table-generator": ToolMdTableIcon,
  "roman-numeral-converter": ToolRomanIcon,
  "bitwise-float-inspector": ToolBitsIcon,
  "checksum-calculator": ToolChecksumIcon,
  "barcode-generator": ToolBarcodeIcon,
  "unicode-inspector": ToolUnicodeIcon,
  "punycode-converter": ToolPunycodeIcon,
  "security-headers-analyzer": ToolSecHeadersIcon,
  "csp-builder": ToolCspIcon,
  "spf-dmarc-builder": ToolSpfDmarcIcon,
  "email-header-analyzer": ToolEmailHeaderIcon,
  "gitignore-generator": ToolGitignoreIcon,
  "sql-insert-generator": ToolSqlGenIcon,
  "mime-type-lookup": ToolMimeIcon,
  "timezone-converter": ToolTimezoneIcon,
  "date-calculator": ToolDateCalcIcon,
  "loan-calculator": ToolLoanIcon,
  "clip-path-generator": ToolClipPathIcon,
  "curl-converter": ToolCurlIcon,
  "subnet-calculator": ToolSubnetIcon,
  "har-viewer": ToolHarIcon,
  "source-map-decoder": ToolSourceMapIcon,
  "json-repair": ToolJsonRepairIcon,
  "json-schema-validator": ToolSchemaCheckIcon,
  "table-converter": ToolTableConvertIcon,
  "zip-explorer": ToolZipIcon,
  "images-to-pdf": ToolImagesPdfIcon,
  "pdf-to-images": ToolPdfImagesIcon,
  "redirect-generator": ToolRedirectIcon,
  "calendar-event-generator": ToolCalendarEventIcon,
}

export const CATEGORY_ICON_MAP: Record<string, DevKitIcon> = {
  "Developer Tools": CatDeveloperIcon,
  "Text Tools": CatTextIcon,
  "Color Tools": CatColorIcon,
  "Image Tools": CatImageIcon,
  "Security Tools": CatSecurityIcon,
  "Code Formatters": CatFormatterIcon,
  "CSS Tools": CatCssIcon,
  "Input Validators": CatValidatorIcon,
  "Data Converters": CatConverterIcon,
  "File Tools": CatFileIcon,
  "String Encoders": CatEncoderIcon,
  "SEO Tools": CatSeoIcon,
  "Design Tools": CatDesignIcon,
  "Font Tools": CatFontIcon,
  "Video Tools": CatVideoIcon,
  "UI Calculators": CatCalculatorIcon,
  "Code Optimizers": CatOptimizerIcon,
  "Data Viewers": CatViewerIcon,
  "Debug Tools": CatDebugIcon,
  "PDF Tools": CatPdfIcon,
  "Productivity Tools": CatProductivityIcon,
  "AI Client-side Tools": CatAiIcon,
  "Math Tools": CatMathIcon,
}
