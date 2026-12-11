import {
  createIcon,
  dot,
  Duo,
  DuoCircle,
  soft,
  squircle,
  type DevKitIcon,
} from "./primitives"

// ──────────────────────────────────────────────────────────────────────────────
// Bespoke per-tool duotone SVG icons (38 implemented utilities)
// ──────────────────────────────────────────────────────────────────────────────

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
    <path d="M14 14h2.5v2.5M19.8 14v.8M14 19.8h2.2M19.8 19.8v-2.4h-2.2" {...s} />
  </>
))

export const ToolJsonToTsIcon = createIcon("tool-json-to-ts", (s) => (
  <>
    <Duo d={squircle(3, 4.5, 18, 15, 3.5)} s={s} />
    <path d="M8.5 8.5a1.5 1.5 0 0 0-1.5 1.5v1a1.2 1.2 0 0 1-1 1 1.2 1.2 0 0 1 1 1v1a1.5 1.5 0 0 0 1.5 1.5" {...s} />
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
    <path d="M18 9V6.8A2.8 2.8 0 0 0 15.2 4H5.8A2.8 2.8 0 0 0 3 6.8v7.4A2.8 2.8 0 0 0 5.8 17H11M7.5 20H11" {...s} />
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
    <path d="M6.5 15V9.2l2.6 3.1 2.6-3.1V15M16.2 9.2V15M14.2 13l2 2 2-2" {...s} />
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

export const ToolImageConverterIcon = createIcon("tool-image-converter", (s) => (
  <>
    <Duo d={squircle(3.5, 4, 17, 16, 3.8)} s={s} />
    <circle cx={8.8} cy={9.2} r={1.5} {...dot} />
    <path d="m5.2 18 4.8-4.8 3 2.8 3.2-3.5 2.8 3.2" {...s} />
  </>
))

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

export const ToolCodeBeautifierIcon = createIcon("tool-code-beautifier", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.5)} s={s} />
    <path d="m8.2 9.5-2.6 2.5 2.6 2.5M15.8 9.5l2.6 2.5-2.6 2.5M13 8.5l-2 7" {...s} />
  </>
))

export const ToolSqlIcon = createIcon("tool-sql", (s) => (
  <>
    <Duo d="M5 6.8c0-1.6 3.1-2.8 7-2.8s7 1.2 7 2.8v10.4c0 1.6-3.1 2.8-7 2.8s-7-1.2-7-2.8z" s={s} />
    <path d="M5 6.8c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8M5 12c0 1.6 3.1 2.8 7 2.8s7-1.2 7-2.8" {...s} />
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
    <path d={squircle(7.5, 7.5, 12.5, 12.5, 3)} {...s} strokeDasharray="2.5 2.5" />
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
    <path d="M14.5 5.2 16.5 4v7.5M14.5 11.5h4M5.5 13.7 7.5 12.5V20M5.5 20h4" {...s} />
  </>
))

export const ToolBase64Icon = createIcon("tool-base64", (s) => (
  <>
    <Duo d={squircle(3.5, 4.5, 17, 15, 3.5)} s={s} />
    <path d="M7.5 9.5h3.5a1.3 1.3 0 0 1 0 2.5H7.5v2.5h3.8a1.3 1.3 0 0 0 0-2.5M7.5 9.5v5M14.5 9.5v5M14.5 12.2h3.2M17.2 9.5v5" {...s} />
  </>
))

export const ToolUrlEncoderIcon = createIcon("tool-url-encoder", (s) => (
  <>
    <path d="M10 13.5a4.5 4.5 0 0 0 6.4 0l2.4-2.4a4.5 4.5 0 0 0-6.4-6.4L11 6.1" {...s} />
    <path d="M14 10.5a4.5 4.5 0 0 0-6.4 0l-2.4 2.4a4.5 4.5 0 0 0 6.4 6.4L13 17.9" {...s} />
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
    <Duo d="M14 3.5H8a3 3 0 0 0-3 3v11a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8.5z" s={s} />
    <path d="M14 3.5v3a2 2 0 0 0 2 2h3M9 13.5h6M13 11.5l2 2-2 2M11 15.5l-2-2" {...s} />
  </>
))

export const ToolScreenRecorderIcon = createIcon("tool-screen-recorder", (s) => (
  <>
    <Duo d={squircle(3, 5.5, 13.5, 13, 3.2)} s={s} />
    <path d="m16.5 10 4.5-2.5v9L16.5 14" {...s} />
    <circle cx={8.2} cy={10.5} r={1.4} {...dot} />
  </>
))

// ──────────────────────────────────────────────────────────────────────────────
// Bespoke category icons (23 categories)
// ──────────────────────────────────────────────────────────────────────────────

export const CatDeveloperIcon = ToolPlaygroundIcon
export const CatTextIcon = ToolLoremIcon
export const CatColorIcon = ToolColorIcon
export const CatImageIcon = ToolImageConverterIcon
export const CatSecurityIcon = ToolPasswordIcon
export const CatFormatterIcon = ToolCodeBeautifierIcon
export const CatCssIcon = ToolCssLayoutIcon
export const CatValidatorIcon = createIcon("cat-validator", (s) => (
  <>
    <Duo d="M12 3.2 5 5.8v5.6c0 4.4 2.9 7.8 7 9.4 4.1-1.6 7-5 7-9.4V5.8z" s={s} />
    <path d="m9 12.2 2.2 2.2 4-4.2" {...s} />
  </>
))
export const CatConverterIcon = createIcon("cat-converter", (s) => (
  <>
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
  "font-pair-previewer-design": ToolFontPairingIcon,
  "seo-checker": ToolSeoCheckerIcon,
  "html-pdf-converter": ToolHtmlPdfIcon,
  "screen-recorder": ToolScreenRecorderIcon,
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
