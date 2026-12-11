import * as React from "react"
import { Config } from "@/config"

import { ComingSoon } from "@/components/common/coming-soon"
import { AiSentimentAnalyzer } from "@/components/tools/ai-sentiment-analyzer"
import { AiTextSummarizer } from "@/components/tools/ai-text-summarizer"
import { ComparePdf } from "@/components/tools/compare-pdf"
import { DeviceInfo } from "@/components/tools/device-info"
import { IpInfo } from "@/components/tools/ip-info"
import { UserAgentParser } from "@/components/tools/user-agent-parser"
import { FontComparisonTool } from "@/components/tools/font-comparison-tool"
import { FontConverter } from "@/components/tools/font-converter"
import { FontFallbackTester } from "@/components/tools/font-fallback-tester"
import { FontGlyphViewer } from "@/components/tools/font-glyph-viewer"
import { FontLigatureTester } from "@/components/tools/font-ligature-tester"
import { FontLineHeightTester } from "@/components/tools/font-line-height-tester"
import { FontMetadataViewer } from "@/components/tools/font-metadata-viewer"
import { FontPairPreviewer } from "@/components/tools/font-pair-previewer"
import { FontPreviewer } from "@/components/tools/font-previewer"
import { FontSubsetter } from "@/components/tools/font-subsetter"
import { Base64ImageConverter } from "@/components/tools/base64-image-converter"
import { Base64ImageOptimizer } from "@/components/tools/base64-image-optimizer"
import { FaviconGenerator } from "@/components/tools/favicon-generator"
import { IconMaker } from "@/components/tools/icon-maker"
import { ImageBase64Optimizer } from "@/components/tools/image-base64-optimizer"
import { ImageCompressor } from "@/components/tools/image-compressor"
import { ImageExtractor } from "@/components/tools/image-extractor"
import { SvgExtractor } from "@/components/tools/svg-extractor"
import { SvgOptimizer } from "@/components/tools/svg-optimizer"
import { TextToSvgConverter } from "@/components/tools/text-to-svg-converter"
import { DataUrlGenerator } from "@/components/tools/data-url-generator"
import { HtmlJsxConverter } from "@/components/tools/html-jsx-converter"
import { HtmlPreviewer } from "@/components/tools/html-previewer"
import { PhpSerializeUnserialize } from "@/components/tools/php-serialize-unserialize"
import { ResponsiveFontChecker } from "@/components/tools/responsive-font-checker"
import { ScssFormatter } from "@/components/tools/scss-formatter"
import { SemverCalculator } from "@/components/tools/semver-calculator"
import { UidUlidDecoder } from "@/components/tools/uid-ulid-decoder"
import { UrlParser } from "@/components/tools/url-parser"
import { ChmodCalculator } from "@/components/tools/chmod-calculator"
import { CodeLineCounter } from "@/components/tools/code-line-counter"
import { CssSpecificityChecker } from "@/components/tools/css-specificity-checker"
import { FakerDataGenerator } from "@/components/tools/faker-data-generator"
import { KeyboardInfoViewer } from "@/components/tools/keyboard-info-viewer"
import { QueryStringJsonConverter } from "@/components/tools/query-string-json-converter"
import { SlugGenerator } from "@/components/tools/slug-generator"
import { SvgToReactComponent } from "@/components/tools/svg-to-react-component"
import { UlidGenerator } from "@/components/tools/ulid-generator"
import { BasicAuthGenerator } from "@/components/tools/basic-auth-generator"
import { BcryptGenerator } from "@/components/tools/bcrypt-generator"
import { Bip39Passphrase } from "@/components/tools/bip39-passphrase"
import { DataEncryptDecrypt } from "@/components/tools/data-encrypt-decrypt"
import { HmacGenerator } from "@/components/tools/hmac-generator"
import { PasswordStrengthChecker } from "@/components/tools/password-strength-checker"
import { PgpKeyGenerator } from "@/components/tools/pgp-key-generator"
import { CssFormatter } from "@/components/tools/css-formatter"
import { CssToScssSassConverter } from "@/components/tools/css-to-scss-sass-converter"
import { ErbFormatter } from "@/components/tools/erb-formatter"
import { GraphqlFormatter } from "@/components/tools/graphql-formatter"
import { HamlHtmlConverter } from "@/components/tools/haml-html-converter"
import { HtmlFormatter } from "@/components/tools/html-formatter"
import { JavascriptFormatter } from "@/components/tools/javascript-formatter"
import { XmlFormatter } from "@/components/tools/xml-formatter"
import { AltTextChecker } from "@/components/tools/alt-text-checker"
import { AngleConverter } from "@/components/tools/angle-converter"
import { BrokenLinkChecker } from "@/components/tools/broken-link-checker"
import { CreditCardValidator } from "@/components/tools/credit-card-validator"
import { EmailValidator } from "@/components/tools/email-validator"
import { FaviconChecker } from "@/components/tools/favicon-checker"
import { HtmlTagCounter } from "@/components/tools/html-tag-counter"
import { HtmlValidator } from "@/components/tools/html-validator"
import { JsonValidator } from "@/components/tools/json-validator"
import { SocialShareLinkGenerator } from "@/components/tools/social-share-link-generator"
import { UrlValidator } from "@/components/tools/url-validator"
import { XmlValidator } from "@/components/tools/xml-validator"
import { AsciiArtTextGenerator } from "@/components/tools/ascii-art-text-generator"
import { EscapeUnescape } from "@/components/tools/escape-unescape"
import { LineSortDedupe } from "@/components/tools/line-sort-dedupe"
import { ParagraphSentenceCounter } from "@/components/tools/paragraph-sentence-counter"
import { ReadingTimeEstimator } from "@/components/tools/reading-time-estimator"
import { Rot13EncoderDecoder } from "@/components/tools/rot13-encoder-decoder"
import { TextCaseConverter } from "@/components/tools/text-case-converter"
import { TextCompressor } from "@/components/tools/text-compressor"
import { TextDelimiter } from "@/components/tools/text-delimiter"
import { WhitespaceCleaner } from "@/components/tools/whitespace-cleaner"
import { AspectRatioCalculator } from "@/components/tools/aspect-ratio-calculator"
import { Base58EncoderDecoder } from "@/components/tools/base58-encoder-decoder"
import { Base64Tool } from "@/components/tools/base64"
import { CssClampCalculator } from "@/components/tools/css-clamp-calculator"
import { CssUnitConverter } from "@/components/tools/css-unit-converter"
import { CssValidator } from "@/components/tools/css-validator"
import { GridColumnWidthCalculator } from "@/components/tools/grid-column-width-calculator"
import { LessFormatter } from "@/components/tools/less-formatter"
import { LineHeightCalculator } from "@/components/tools/line-height-calculator"
import { PixelToRemCalculator } from "@/components/tools/pixel-to-rem-calculator"
import { ZIndexConflictChecker } from "@/components/tools/z-index-conflict-checker"
import { ByteCounter } from "@/components/tools/byte-counter"
import { HtmlEntitiesEncoderDecoder } from "@/components/tools/html-entities-encoder-decoder"
import { LineSpaceCounter } from "@/components/tools/line-space-counter"
import { PomodoroTimer } from "@/components/tools/pomodoro-timer"
import { TemperatureConverter } from "@/components/tools/temperature-converter"
import { TimeConverter } from "@/components/tools/time-converter"
import { UnitConverter } from "@/components/tools/unit-converter"
import { WeightConverter } from "@/components/tools/weight-converter"
import { WordCharacterCounter } from "@/components/tools/word-character-counter"
import { CodeBeautifier } from "@/components/tools/code-beautifier"
import { CodePreviewMaker } from "@/components/tools/code-preview-maker"
import { Css3dTextGenerator } from "@/components/tools/css-3d-text-generator"
import { CssTriangleGenerator } from "@/components/tools/css-triangle-generator"
import { GlassmorphismCssGenerator } from "@/components/tools/glassmorphism-css-generator"
import { BinaryToDecimalConverter } from "@/components/tools/binary-to-decimal-converter"
import { GzipConverter } from "@/components/tools/gzip-converter"
import { HexAsciiConverter } from "@/components/tools/hex-ascii-converter"
import { HtmlMinifier } from "@/components/tools/html-minifier"
import { JsonKeyCounter } from "@/components/tools/json-key-counter"
import { JsonSizeExplorer } from "@/components/tools/json-size-explorer"
import { JsonToTableViewer } from "@/components/tools/json-to-table-viewer"
import { MarkdownHtmlPlaintextConverter } from "@/components/tools/markdown-html-plaintext-converter"
import { MarkdownToHtmlPreviewer } from "@/components/tools/markdown-to-html-previewer"
import { PhpJsonConverter } from "@/components/tools/php-json-converter"
import { SideBySideDiffViewer } from "@/components/tools/side-by-side-diff-viewer"
import { YamlJsonConverter } from "@/components/tools/yaml-json-converter"
import { JsonMinifier } from "@/components/tools/json-minifier"
import { MinifyCss } from "@/components/tools/minify-css"
import { MinifyJavascript } from "@/components/tools/minify-javascript"
import { SvgCssConverter } from "@/components/tools/svg-css-converter"
import { ColorBlindnessSimulator } from "@/components/tools/color-blindness-simulator"
import { ColorCodeValidator } from "@/components/tools/color-code-validator"
import { ColorContrastChecker } from "@/components/tools/color-contrast-checker"
import { ColorConverter } from "@/components/tools/color-converter"
import { ColorGradientGenerator } from "@/components/tools/color-gradient-generator"
import { ColorMeaningTool } from "@/components/tools/color-meaning-tool"
import { ColorPickerPaletteGenerator } from "@/components/tools/color-picker-palette-generator"
import { ColorRelationshipGenerator } from "@/components/tools/color-relationship-generator"
import { HexToRgbConverter } from "@/components/tools/hex-to-rgb-converter"
import { RgbToHexConverter } from "@/components/tools/rgb-to-hex-converter"
import { CopyrightGenerator } from "@/components/tools/copyright-code-generator"
import { CronCalculator } from "@/components/tools/cron-calculator"
import { CSSAnimationGenerator } from "@/components/tools/css-animation-generator"
import { CSSBoxShadowGenerator } from "@/components/tools/css-box-shadow-generator"
import { CSSCursorViewer } from "@/components/tools/css-cursor-viewer"
import { CSSLayoutGenerator } from "@/components/tools/css-layout-generator"
import { CsvJsonConverter } from "@/components/tools/csv-json-converter"
import { FontPairingSuggestions } from "@/components/tools/font-pairing-suggestions"
import { GitCommandGenerator } from "@/components/tools/git-command-generator"
import { HashGenerator } from "@/components/tools/hash-generator"
import { HtmlPdfConverter } from "@/components/tools/html-pdf-converter"
import { HTTPStatusLookup } from "@/components/tools/http-status-lookup"
import { ImageBackgroundRemover } from "@/components/tools/image-background-remover"
import { ImageConverter } from "@/components/tools/image-converter"
import { JsonFormatter } from "@/components/tools/json-formatter"
import { JsonToTypescript } from "@/components/tools/json-to-typescript"
import { JwtDecoder } from "@/components/tools/jwt-decoder"
import { LoremGenerator } from "@/components/tools/lorem-generator"
import { MarkdownTool } from "@/components/tools/markdown"
import { MetaTagGenerator } from "@/components/tools/meta-tag-generator"
import { MorseCodeTranslator } from "@/components/tools/morse-code-translator"
import { NumberBaseConverter } from "@/components/tools/number-base-converter"
import { PasswordGenerator } from "@/components/tools/password-generator"
import { Playground } from "@/components/tools/playground"
import { PromptFiller } from "@/components/tools/prompt-filler"
import { QRGenerator } from "@/components/tools/qr-generator"
import { RegexTesterAdvanced } from "@/components/tools/regex-tester"
import { ResponsiveTestingTool } from "@/components/tools/responsive-testing"
import { ScreenRecorder } from "@/components/tools/screen-recorder"
import { SEOChecker } from "@/components/tools/seo-checker"
import { SqlFormatterTool } from "@/components/tools/sql-formatter"
import { TextUtilities } from "@/components/tools/text-utilities"
import { TimestampConverter } from "@/components/tools/timestamp-converter"
import { URLEncoder } from "@/components/tools/url-encoder"
import { UUIDGenerator } from "@/components/tools/uuid-generator"

export interface Tool {
  id: string
  title: string
  description: string
  icon: string
  category: string
  path: string
  featured: boolean
  component: React.ComponentType
}

export const TOOL_CATEGORIES = [
  "Developer Tools",
  "Text Tools",
  "Color Tools",
  "Image Tools",
  "Security Tools",
  "Code Formatters",
  "CSS Tools",
  "Input Validators",
  "Data Converters",
  "File Tools",
  "String Encoders",
  "SEO Tools",
  "Design Tools",
  "Font Tools",
  "Video Tools",
  "UI Calculators",
  "Code Optimizers",
  "Data Viewers",
  "Debug Tools",
  "PDF Tools",
  "Productivity Tools",
  "AI Client-side Tools",
  "Math Tools",
] as const

export type ToolCategory = (typeof TOOL_CATEGORIES)[number]

export const TOOLS: Tool[] = [
  // Developer Tools
  {
    id: "uuid-generator",
    title: "UUID Generator",
    description: "Unique ID creator",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/uuid-generator",
    featured: true,
    component: UUIDGenerator,
  },
  {
    id: "regex-tester",
    title: "Regex Tester",
    description: "Test regular expressions with live highlighting",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/regex-tester",
    featured: true,
    component: RegexTesterAdvanced,
  },
  {
    id: "jwt-decoder",
    title: "JWT Debugger & Generator",
    description: "Decode, verify, and create JWTs",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/jwt-decoder",
    featured: true,
    component: JwtDecoder,
  },
  {
    id: "hash-generator",
    title: "Hash Generator",
    description: "Generate MD5, SHA, SHA3, HMAC hashes",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/hash-generator",
    featured: false,
    component: HashGenerator,
  },
  {
    id: "qr-generator",
    title: "QR Code Generator",
    description: "QR image encoder",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/qr-generator",
    featured: true,
    component: QRGenerator,
  },
  {
    id: "json-to-typescript",
    title: "JSON → Code",
    description: "Generate types & validators from JSON",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/json-to-typescript",
    featured: false,
    component: JsonToTypescript,
  },
  {
    id: "cron-calculator",
    title: "Cron Calculator",
    description: "Build and validate cron expressions with visualization",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/cron-calculator",
    featured: false,
    component: CronCalculator,
  },
  {
    id: "http-status-lookup",
    title: "HTTP Status Lookup",
    description:
      "Searchable database of HTTP status codes with troubleshooting tips",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/http-status-lookup",
    featured: false,
    component: HTTPStatusLookup,
  },
  {
    id: "git-command-generator",
    title: "Git Command Generator",
    description: "Interactive Git command builder with common workflows",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/git-command-generator",
    featured: false,
    component: GitCommandGenerator,
  },
  {
    id: "responsive-testing",
    title: "Responsive Testing Tool",
    description:
      "Preview websites at different screen sizes and test responsive design",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/responsive-testing",
    featured: true,
    component: ResponsiveTestingTool,
  },
  {
    id: "playground",
    title: "Playground",
    description:
      "Experiment with JavaScript/TypeScript snippets with live preview",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/playground",
    featured: false,
    component: Playground,
  },
  {
    id: "meta-tag-generator",
    title: "Meta Tag Generator",
    description: "Generate SEO meta tags, Open Graph, and Twitter Card tags",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/meta-tag-generator",
    featured: false,
    component: MetaTagGenerator,
  },

  // Text Tools
  {
    id: "lorem-generator",
    title: "Lorem Ipsum Generator",
    description: "Dummy text generator",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/lorem-generator",
    featured: true,
    component: LoremGenerator,
  },
  {
    id: "text-utilities",
    title: "Text Utilities",
    description: "Word count, case conversion, text comparison and more",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/text-utilities",
    featured: true,
    component: TextUtilities,
  },
  {
    id: "prompt-filler",
    title: "Prompt Filler",
    description:
      "Create and fill prompt templates with variables for AI prompts",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/prompt-filler",
    featured: true,
    component: PromptFiller,
  },
  {
    id: "markdown",
    title: "Markdown",
    description: "Write and preview Markdown with syntax highlighting",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/markdown",
    featured: false,
    component: MarkdownTool,
  },

  // Color Tools
  {
    id: "color-converter",
    title: "Color Converter",
    description:
      "Convert colors between HEX, RGB, HSL formats with palette generator",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-converter",
    featured: true,
    component: ColorConverter,
  },

  // Image Tools
  {
    id: "image-converter",
    title: "Image Format Converter",
    description:
      "Convert images between PNG, JPG, WebP, SVG formats with compression",
    icon: "tool",
    category: "Image Tools",
    path: "/tools/image-converter",
    featured: true,
    component: ImageConverter,
  },

  // Security Tools
  {
    id: "password-generator",
    title: "Random Password Generator",
    description: "Secure key generator with customizable options",
    icon: "tool",
    category: "Security Tools",
    path: "/tools/password-generator",
    featured: true,
    component: PasswordGenerator,
  },

  // Code Formatters
  {
    id: "json-formatter",
    title: "JSON Formatter",
    description: "Prettify and visualize JSON data",
    icon: "tool",
    category: "Code Formatters",
    path: "/tools/json-formatter",
    featured: true,
    component: JsonFormatter,
  },
  {
    id: "code-beautifier",
    title: "Code Beautifier & Minifier",
    description: "Beautify or minify JavaScript, CSS, and HTML code",
    icon: "tool",
    category: "Code Formatters",
    path: "/tools/code-beautifier",
    featured: true,
    component: CodeBeautifier,
  },
  {
    id: "sql-formatter",
    title: "SQL Formatter",
    description: "Format and beautify SQL queries with syntax highlighting",
    icon: "tool",
    category: "Code Formatters",
    path: "/tools/sql-formatter",
    featured: false,
    component: SqlFormatterTool,
  },

  // CSS Tools
  {
    id: "css-layout-generator",
    title: "CSS Layout Generator",
    description: "Visual CSS Grid and Flexbox builder with live preview",
    icon: "tool",
    category: "CSS Tools",
    path: "/tools/css-layout-generator",
    featured: true,
    component: CSSLayoutGenerator,
  },
  {
    id: "css-animation-generator",
    title: "CSS Animation Generator",
    description: "Create smooth CSS animations with keyframes and transitions",
    icon: "tool",
    category: "CSS Tools",
    path: "/tools/css-animation-generator",
    featured: false,
    component: CSSAnimationGenerator,
  },
  {
    id: "css-box-shadow-generator",
    title: "CSS Box Shadow Generator",
    description: "Create custom shadows with live preview",
    icon: "tool",
    category: "CSS Tools",
    path: "/tools/css-box-shadow-generator",
    featured: false,
    component: CSSBoxShadowGenerator,
  },

  // Data Converters
  {
    id: "timestamp-converter",
    title: "Unix Timestamp Converter",
    description: "Date/time format converter",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/timestamp-converter",
    featured: true,
    component: TimestampConverter,
  },
  {
    id: "csv-json-converter",
    title: "JSON ⇄ CSV Converter",
    description: "Convert between CSV and JSON with header support",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/csv-json-converter",
    featured: false,
    component: CsvJsonConverter,
  },
  {
    id: "number-base-converter",
    title: "Base Converter",
    description:
      "Convert numbers between binary, octal, decimal, hex, and custom bases",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/number-base-converter",
    featured: false,
    component: NumberBaseConverter,
  },

  // String Encoders
  {
    id: "base64",
    title: "Base64 Encoder/Decoder",
    description: "Text to base64 encoding and decoding",
    icon: "tool",
    category: "String Encoders",
    path: "/tools/base64",
    featured: true,
    component: Base64Tool,
  },
  {
    id: "url-encoder",
    title: "URL Encoder/Decoder",
    description: "Link-safe format encoding and decoding",
    icon: "tool",
    category: "String Encoders",
    path: "/tools/url-encoder",
    featured: false,
    component: URLEncoder,
  },

  // Design Tools
  {
    id: "css-triangle-generator",
    title: "CSS Triangle Generator",
    description: "Create border-based or clip-path triangles",
    icon: "tool",
    category: "Design Tools",
    path: "/tools/css-triangle-generator",
    featured: false,
    component: CssTriangleGenerator,
  },
  {
    id: "glassmorphism-css-generator",
    title: "Glassmorphism CSS Generator",
    description: "Create frosted-glass UI with live preview",
    icon: "tool",
    category: "Design Tools",
    path: "/tools/glassmorphism-css-generator",
    featured: false,
    component: GlassmorphismCssGenerator,
  },
  {
    id: "css-3d-text-generator",
    title: "CSS 3D Text Generator",
    description: "Design layered 3D text shadows with CSS",
    icon: "tool",
    category: "Design Tools",
    path: "/tools/css-3d-text-generator",
    featured: false,
    component: Css3dTextGenerator,
  },
  {
    id: "font-pairing-suggestions",
    title: "Font Pair Previewer",
    description: "Preview Google Font pairs for headings and body text",
    icon: "tool",
    category: "Design Tools",
    path: "/tools/font-pairing-suggestions",
    featured: false,
    component: FontPairingSuggestions,
  },
  {
    id: "code-preview-maker",
    title: "Code Preview Maker",
    description: "Beautiful code screenshots",
    icon: "tool",
    category: "Design Tools",
    path: "/tools/code-preview-maker",
    featured: false,
    component: CodePreviewMaker,
  },
  {
    id: "svg-css-converter",
    title: "SVG ⇄ CSS",
    description: "SVG ↔ CSS data URI & mask",
    icon: "tool",
    category: "Design Tools",
    path: "/tools/svg-css-converter",
    featured: false,
    component: SvgCssConverter,
  },
  {
    id: "seo-checker",
    title: "Meta Tag Checker",
    description: "Audit SEO meta tags",
    icon: "tool",
    category: "SEO Tools",
    path: "/tools/seo-checker",
    featured: false,
    component: SEOChecker,
  },
  {
    id: "social-share-link-generator",
    title: "Social Share Link Generator",
    description: "Social link builder",
    icon: "tool",
    category: "SEO Tools",
    path: "/tools/social-share-link-generator",
    featured: false,
    component: SocialShareLinkGenerator,
  },
  {
    id: "alt-text-checker",
    title: "Alt Text Checker",
    description: "Check images for alt text",
    icon: "tool",
    category: "SEO Tools",
    path: "/tools/alt-text-checker",
    featured: false,
    component: AltTextChecker,
  },
  {
    id: "broken-link-checker",
    title: "Broken Link Checker",
    description: "Check for dead links",
    icon: "tool",
    category: "SEO Tools",
    path: "/tools/broken-link-checker",
    featured: false,
    component: BrokenLinkChecker,
  },
  {
    id: "html-tag-counter",
    title: "HTML Tag Counter",
    description: "Tag usage stats",
    icon: "tool",
    category: "SEO Tools",
    path: "/tools/html-tag-counter",
    featured: false,
    component: HtmlTagCounter,
  },

  // Additional Developer Tools from JSON
  {
    id: "ulid-generator",
    title: "ULID Generator",
    description: "Sortable unique ID generator",
    icon: "ulid-generator",
    category: "Developer Tools",
    path: "/tools/ulid-generator",
    featured: false,
    component: UlidGenerator,
  },
  {
    id: "query-string-json-converter",
    title: "Query String ↔ JSON Converter",
    description: "Convert URL parameters to JSON and vice versa",
    icon: "query-string-json-converter",
    category: "Developer Tools",
    path: "/tools/query-string-json-converter",
    featured: false,
    component: QueryStringJsonConverter,
  },
  {
    id: "faker-data-generator",
    title: "Faker / Dummy Data Generator",
    description: "Generate fake JSON or CSV data",
    icon: "faker-data-generator",
    category: "Developer Tools",
    path: "/tools/faker-data-generator",
    featured: false,
    component: FakerDataGenerator,
  },
  {
    id: "chmod-calculator",
    title: "Chmod Calculator",
    description: "Convert file permissions to rwx, numeric & binary",
    icon: "chmod-calculator",
    category: "Developer Tools",
    path: "/tools/chmod-calculator",
    featured: false,
    component: ChmodCalculator,
  },
  {
    id: "code-line-counter",
    title: "Code Line Counter",
    description: "Code length tool",
    icon: "code-line-counter",
    category: "Developer Tools",
    path: "/tools/code-line-counter",
    featured: false,
    component: CodeLineCounter,
  },
  {
    id: "keyboard-info-viewer",
    title: "Keyboard Info Viewer",
    description: "Inspect keyCode, code, and visualize keyboard layout",
    icon: "keyboard-info-viewer",
    category: "Developer Tools",
    path: "/tools/keyboard-info-viewer",
    featured: false,
    component: KeyboardInfoViewer,
  },
  {
    id: "slug-generator",
    title: "Slug Generator",
    description: "Convert text into SEO-friendly slugs",
    icon: "slug-generator",
    category: "Developer Tools",
    path: "/tools/slug-generator",
    featured: false,
    component: SlugGenerator,
  },
  {
    id: "svg-to-react-component",
    title: "SVG to React Component",
    description: "Convert SVGs into reusable React components",
    icon: "svg-to-react-component",
    category: "Developer Tools",
    path: "/tools/svg-to-react-component",
    featured: false,
    component: SvgToReactComponent,
  },
  {
    id: "css-specificity-checker",
    title: "CSS Specificity Checker",
    description: "Calculate selector specificity",
    icon: "css-specificity-checker",
    category: "Developer Tools",
    path: "/tools/css-specificity-checker",
    featured: false,
    component: CssSpecificityChecker,
  },
  {
    id: "responsive-font-checker",
    title: "Responsive Font Checker",
    description: "Test font scaling on screens",
    icon: "responsive-font-checker",
    category: "Developer Tools",
    path: "/tools/responsive-font-checker",
    featured: false,
    component: ResponsiveFontChecker,
  },
  {
    id: "copyright-code-generator",
    title: "Copyright Code Generator",
    description: "Legal footer & license snippet generator",
    icon: "tool",
    category: "Developer Tools",
    path: "/tools/copyright-code-generator",
    featured: false,
    component: CopyrightGenerator,
  },
  {
    id: "css-cursor-viewer",
    title: "CSS Cursor Viewer",
    description: "Live preview & copy tool for CSS cursor types",
    icon: "tool",
    category: "CSS Tools",
    path: "/tools/css-cursor-viewer",
    featured: false,
    component: CSSCursorViewer,
  },
  {
    id: "morse-code-translator",
    title: "Morse Code Translator",
    description: "Encode & decode text to Morse code instantly",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/morse-code-translator",
    featured: false,
    component: MorseCodeTranslator,
  },
  {
    id: "data-url-generator",
    title: "Data URL Generator",
    description: "Encode/decode data: URIs locally",
    icon: "data-url-generator",
    category: "Developer Tools",
    path: "/tools/data-url-generator",
    featured: false,
    component: DataUrlGenerator,
  },
  {
    id: "html-jsx-converter",
    title: "HTML ⇄ JSX Converter",
    description: "HTML ↔ JSX with correct attrs & styles",
    icon: "html-jsx-converter",
    category: "Developer Tools",
    path: "/tools/html-jsx-converter",
    featured: false,
    component: HtmlJsxConverter,
  },
  {
    id: "html-previewer",
    title: "HTML Previewer",
    description: "Sandboxed live HTML preview",
    icon: "html-previewer",
    category: "Developer Tools",
    path: "/tools/html-previewer",
    featured: false,
    component: HtmlPreviewer,
  },
  {
    id: "php-serialize-unserialize",
    title: "PHP Serialize ⇄ Unserialize",
    description: "PHP serialize() ↔ JSON (safe)",
    icon: "php-serialize-unserialize",
    category: "Developer Tools",
    path: "/tools/php-serialize-unserialize",
    featured: false,
    component: PhpSerializeUnserialize,
  },
  {
    id: "scss-formatter",
    title: "SCSS Formatter",
    description: "Beautify & minify SCSS",
    icon: "scss-formatter",
    category: "Developer Tools",
    path: "/tools/scss-formatter",
    featured: false,
    component: ScssFormatter,
  },
  {
    id: "semver-calculator",
    title: "Semver Calculator",
    description: "Parse, compare & bump SemVer",
    icon: "semver-calculator",
    category: "Developer Tools",
    path: "/tools/semver-calculator",
    featured: false,
    component: SemverCalculator,
  },
  {
    id: "uid-ulid-decoder",
    title: "UID / ULID Decoder",
    description: "Decode ULID/UUID/ObjectId",
    icon: "uid-ulid-decoder",
    category: "Developer Tools",
    path: "/tools/uid-ulid-decoder",
    featured: false,
    component: UidUlidDecoder,
  },
  {
    id: "url-parser",
    title: "URL Parser",
    description: "Inspect, clean & rebuild URLs",
    icon: "url-parser",
    category: "Developer Tools",
    path: "/tools/url-parser",
    featured: false,
    component: UrlParser,
  },

  // Additional Text Tools from JSON
  {
    id: "ascii-art-text-generator",
    title: "ASCII Art Text Generator",
    description: "Convert text into ASCII banner art",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/ascii-art-text-generator",
    featured: false,
    component: AsciiArtTextGenerator,
  },
  {
    id: "text-case-converter",
    title: "Text Case Converter",
    description: "Upper/lower converter",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/text-case-converter",
    featured: false,
    component: TextCaseConverter,
  },
  {
    id: "rot13-encoder-decoder",
    title: "ROT13 Encoder / Decoder",
    description: "Reversible Caesar cipher tool",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/rot13-encoder-decoder",
    featured: false,
    component: Rot13EncoderDecoder,
  },
  {
    id: "whitespace-cleaner",
    title: "Whitespace Cleaner",
    description: "Remove extra spaces and lines",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/whitespace-cleaner",
    featured: false,
    component: WhitespaceCleaner,
  },
  {
    id: "text-compressor",
    title: "Text Compressor",
    description: "Compress using RLE and Base64",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/text-compressor",
    featured: false,
    component: TextCompressor,
  },
  {
    id: "reading-time-estimator",
    title: "Reading & Speaking Time Estimator",
    description: "Estimate reading time",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/reading-time-estimator",
    featured: false,
    component: ReadingTimeEstimator,
  },
  {
    id: "paragraph-sentence-counter",
    title: "Paragraph & Sentence Counter",
    description: "Count text blocks",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/paragraph-sentence-counter",
    featured: false,
    component: ParagraphSentenceCounter,
  },
  {
    id: "escape-unescape",
    title: "Escape / Unescape",
    description: "Backslash utilities for JS/JSON/Regex",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/escape-unescape",
    featured: false,
    component: EscapeUnescape,
  },
  {
    id: "line-sort-dedupe",
    title: "Line Sort & Dedupe",
    description: "Sort, dedupe, count & filter lines",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/line-sort-dedupe",
    featured: false,
    component: LineSortDedupe,
  },
  {
    id: "text-delimiter",
    title: "Text Delimiter",
    description: "Split/join text with regex & CSV-aware",
    icon: "tool",
    category: "Text Tools",
    path: "/tools/text-delimiter",
    featured: false,
    component: TextDelimiter,
  },

  // Additional Color Tools from JSON
  {
    id: "color-picker-palette-generator",
    title: "Color Picker & Palette Generator",
    description: "Advanced color selection with palette export and favorites",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-picker-palette-generator",
    featured: false,
    component: ColorPickerPaletteGenerator,
  },
  {
    id: "rgb-to-hex-converter",
    title: "RGB to HEX Converter",
    description: "Color format converter",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/rgb-to-hex-converter",
    featured: false,
    component: RgbToHexConverter,
  },
  {
    id: "hex-to-rgb-converter",
    title: "HEX to RGB Converter",
    description: "HEX to RGB",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/hex-to-rgb-converter",
    featured: false,
    component: HexToRgbConverter,
  },
  {
    id: "color-gradient-generator",
    title: "Color Gradient Generator",
    description: "CSS gradient maker",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-gradient-generator",
    featured: false,
    component: ColorGradientGenerator,
  },
  {
    id: "color-contrast-checker",
    title: "Color Contrast Checker",
    description: "Check WCAG contrast ratio",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-contrast-checker",
    featured: false,
    component: ColorContrastChecker,
  },
  {
    id: "color-relationship-generator",
    title: "Color Relationship Generator",
    description: "Explore complementary, triadic, and analogous palettes",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-relationship-generator",
    featured: false,
    component: ColorRelationshipGenerator,
  },
  {
    id: "color-blindness-simulator",
    title: "Color Blindness Simulator",
    description: "Simulate color perception",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-blindness-simulator",
    featured: false,
    component: ColorBlindnessSimulator,
  },
  {
    id: "color-meaning-tool",
    title: "Color Meaning Tool",
    description: "Understand color psychology, symbolism & contrast",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-meaning-tool",
    featured: false,
    component: ColorMeaningTool,
  },
  {
    id: "color-code-validator",
    title: "Color Code Validator",
    description: "Validate HEX, RGB, and HSL values",
    icon: "tool",
    category: "Color Tools",
    path: "/tools/color-code-validator",
    featured: false,
    component: ColorCodeValidator,
  },

  // Additional Image Tools from JSON
  {
    id: "image-compressor",
    title: "Image Compressor",
    description: "Compress images",
    icon: "image-compressor",
    category: "Image Tools",
    path: "/tools/image-compressor",
    featured: false,
    component: ImageCompressor,
  },
  {
    id: "svg-optimizer",
    title: "SVG Optimizer",
    description: "Clean and minify SVG code",
    icon: "svg-optimizer",
    category: "Image Tools",
    path: "/tools/svg-optimizer",
    featured: false,
    component: SvgOptimizer,
  },
  {
    id: "favicon-generator",
    title: "Favicon Generator",
    description: "Favicon from text or image",
    icon: "favicon-generator",
    category: "Image Tools",
    path: "/tools/favicon-generator",
    featured: false,
    component: FaviconGenerator,
  },
  {
    id: "base64-image-optimizer",
    title: "Base64 Image Optimizer",
    description: "Compress base64 image size",
    icon: "base64-image-optimizer",
    category: "Image Tools",
    path: "/tools/base64-image-optimizer",
    featured: false,
    component: Base64ImageOptimizer,
  },
  {
    id: "image-base64-optimizer",
    title: "Image Base64 Optimizer",
    description: "Compress, resize, and optimize Base64 images in your browser",
    icon: "image-base64-optimizer",
    category: "Image Tools",
    path: "/tools/image-base64-optimizer",
    featured: false,
    component: ImageBase64Optimizer,
  },
  {
    id: "base64-image-converter",
    title: "Base64 Image Converter",
    description:
      "Encode images to Base64 and decode Base64 to images — offline",
    icon: "base64-image-converter",
    category: "Image Tools",
    path: "/tools/base64-image-converter",
    featured: false,
    component: Base64ImageConverter,
  },
  {
    id: "icon-maker",
    title: "Icon Maker (ICO/ICNS & Favicon)",
    description: "Generate ICO, ICNS & favicon packs",
    icon: "icon-maker",
    category: "Image Tools",
    path: "/tools/icon-maker",
    featured: false,
    component: IconMaker,
  },
  {
    id: "image-background-remover",
    title: "Image Background Remover",
    description: "AI cutout with transparent PNG",
    icon: "tool",
    category: "Image Tools",
    path: "/tools/image-background-remover",
    featured: false,
    component:
      Config.env.nodeEnv === "development"
        ? ImageBackgroundRemover
        : ComingSoon,
  },
  {
    id: "image-extractor",
    title: "Image Extractor",
    description: "Extract images from URL/HTML/ZIP",
    icon: "image-extractor",
    category: "Image Tools",
    path: "/tools/image-extractor",
    featured: false,
    component: ImageExtractor,
  },
  {
    id: "svg-extractor",
    title: "SVG Extractor",
    description: "Extract, dedupe & optimize SVGs",
    icon: "svg-extractor",
    category: "Image Tools",
    path: "/tools/svg-extractor",
    featured: false,
    component: SvgExtractor,
  },
  {
    id: "text-to-svg-converter",
    title: "Text to SVG Converter",
    description: "Text → SVG with custom fonts",
    icon: "text-to-svg-converter",
    category: "Image Tools",
    path: "/tools/text-to-svg-converter",
    featured: false,
    component: TextToSvgConverter,
  },

  // Additional Security Tools from JSON
  {
    id: "hmac-generator",
    title: "HMAC Generator",
    description: "Generate HMAC with SHA-1, SHA-256, SHA-512",
    icon: "hmac-generator",
    category: "Security Tools",
    path: "/tools/hmac-generator",
    featured: false,
    component: HmacGenerator,
  },
  {
    id: "basic-auth-generator",
    title: "Basic Auth Generator",
    description: "Encode credentials into Base64 Authorization",
    icon: "basic-auth-generator",
    category: "Security Tools",
    path: "/tools/basic-auth-generator",
    featured: false,
    component: BasicAuthGenerator,
  },
  {
    id: "bcrypt-generator",
    title: "Bcrypt Generator",
    description: "Secure bcrypt hashing and verifier",
    icon: "bcrypt-generator",
    category: "Security Tools",
    path: "/tools/bcrypt-generator",
    featured: false,
    component: BcryptGenerator,
  },
  {
    id: "password-strength-checker",
    title: "Password Strength Checker",
    description: "Evaluate password security",
    icon: "password-strength-checker",
    category: "Security Tools",
    path: "/tools/password-strength-checker",
    featured: false,
    component: PasswordStrengthChecker,
  },
  {
    id: "bip39-passphrase",
    title: "BIP39 Passphrase",
    description:
      "Generate or inspect BIP39 passphrases locally with entropy & safety tools",
    icon: "bip39-passphrase",
    category: "Security Tools",
    path: "/tools/bip39-passphrase",
    featured: false,
    component: Bip39Passphrase,
  },
  {
    id: "data-encrypt-decrypt",
    title: "Data Encrypt · Decrypt",
    description: "AES-256 + PBKDF2 + HMAC, in-browser",
    icon: "data-encrypt-decrypt",
    category: "Security Tools",
    path: "/tools/data-encrypt-decrypt",
    featured: false,
    component: DataEncryptDecrypt,
  },
  {
    id: "pgp-key-generator",
    title: "PGP Key Generator",
    description: "Generate RSA/ECC OpenPGP keys in-browser",
    icon: "pgp-key-generator",
    category: "Security Tools",
    path: "/tools/pgp-key-generator",
    featured: false,
    component: PgpKeyGenerator,
  },

  // Additional Code Formatters from JSON
  {
    id: "html-formatter",
    title: "HTML Formatter",
    description: "Format and preview HTML code",
    icon: "html-formatter",
    category: "Code Formatters",
    path: "/tools/html-formatter",
    featured: false,
    component: HtmlFormatter,
  },
  {
    id: "css-formatter",
    title: "CSS Formatter",
    description: "Format and organize CSS code",
    icon: "css-formatter",
    category: "Code Formatters",
    path: "/tools/css-formatter",
    featured: false,
    component: CssFormatter,
  },
  {
    id: "javascript-formatter",
    title: "JavaScript Formatter",
    description: "Beautify JavaScript code",
    icon: "javascript-formatter",
    category: "Code Formatters",
    path: "/tools/javascript-formatter",
    featured: false,
    component: JavascriptFormatter,
  },
  {
    id: "xml-formatter",
    title: "XML Formatter",
    description: "Format and beautify XML",
    icon: "xml-formatter",
    category: "Code Formatters",
    path: "/tools/xml-formatter",
    featured: false,
    component: XmlFormatter,
  },
  {
    id: "graphql-formatter",
    title: "GraphQL Formatter",
    description: "Format, validate, and export GraphQL queries",
    icon: "graphql-formatter",
    category: "Code Formatters",
    path: "/tools/graphql-formatter",
    featured: false,
    component: GraphqlFormatter,
  },
  {
    id: "css-to-scss-sass-converter",
    title: "CSS to SCSS/SASS Converter",
    description: "Convert CSS to SCSS or SASS with nesting",
    icon: "css-to-scss-sass-converter",
    category: "Code Formatters",
    path: "/tools/css-to-scss-sass-converter",
    featured: false,
    component: CssToScssSassConverter,
  },
  {
    id: "erb-formatter",
    title: "ERB Formatter",
    description: "Beautify & minify ERB safely",
    icon: "erb-formatter",
    category: "Code Formatters",
    path: "/tools/erb-formatter",
    featured: false,
    component: ErbFormatter,
  },
  {
    id: "haml-html-converter",
    title: "HAML ⇄ HTML Converter",
    description: "Bidirectional HAML ↔ HTML conversion",
    icon: "haml-html-converter",
    category: "Code Formatters",
    path: "/tools/haml-html-converter",
    featured: false,
    component: HamlHtmlConverter,
  },
  {
    id: "css-validator",
    title: "CSS Validator",
    description: "Validate CSS syntax and rules",
    icon: "tool",
    category: "CSS Tools",
    path: "/tools/css-validator",
    featured: false,
    component: CssValidator,
  },
  {
    id: "less-formatter",
    title: "LESS Formatter",
    description: "Beautify & minify LESS",
    icon: "tool",
    category: "CSS Tools",
    path: "/tools/less-formatter",
    featured: false,
    component: LessFormatter,
  },

  // Input Validators from JSON
  {
    id: "html-validator",
    title: "HTML Validator",
    description: "Validate HTML structure",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/html-validator",
    featured: false,
    component: HtmlValidator,
  },
  {
    id: "json-validator",
    title: "JSON Validator",
    description: "Check if JSON is valid and well-formed",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/json-validator",
    featured: false,
    component: JsonValidator,
  },
  {
    id: "xml-validator",
    title: "XML Validator",
    description: "Validate XML syntax and structure",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/xml-validator",
    featured: false,
    component: XmlValidator,
  },
  {
    id: "email-validator",
    title: "Email Validator",
    description: "Check if email format is valid",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/email-validator",
    featured: false,
    component: EmailValidator,
  },
  {
    id: "url-validator",
    title: "URL Validator",
    description: "Validate web URLs with regex",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/url-validator",
    featured: false,
    component: UrlValidator,
  },
  {
    id: "credit-card-validator",
    title: "Credit Card Validator",
    description: "Validate card number using Luhn's algorithm",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/credit-card-validator",
    featured: false,
    component: CreditCardValidator,
  },
  {
    id: "favicon-checker",
    title: "Favicon Checker",
    description: "Verify favicon presence",
    icon: "tool",
    category: "Input Validators",
    path: "/tools/favicon-checker",
    featured: false,
    component: FaviconChecker,
  },
  {
    id: "yaml-json-converter",
    title: "YAML to JSON Converter",
    description: "Convert YAML and JSON",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/yaml-json-converter",
    featured: false,
    component: YamlJsonConverter,
  },
  {
    id: "markdown-html-plaintext-converter",
    title: "Markdown ↔ HTML ↔ Plaintext",
    description: "Convert Markdown to HTML, HTML to Markdown, or plain text",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/markdown-html-plaintext-converter",
    featured: false,
    component: MarkdownHtmlPlaintextConverter,
  },
  {
    id: "binary-to-decimal-converter",
    title: "Binary to Decimal Converter",
    description: "Binary number conversion",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/binary-to-decimal-converter",
    featured: false,
    component: BinaryToDecimalConverter,
  },
  {
    id: "hex-ascii-converter",
    title: "Hex ⇄ ASCII Converter",
    description: "Hex ↔ ASCII with hexdump & hashes",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/hex-ascii-converter",
    featured: false,
    component: HexAsciiConverter,
  },
  {
    id: "php-json-converter",
    title: "PHP ⇄ JSON Converter",
    description: "PHP array/object ↔ JSON (safe)",
    icon: "tool",
    category: "Data Converters",
    path: "/tools/php-json-converter",
    featured: false,
    component: PhpJsonConverter,
  },

  // File Tools from JSON
  {
    id: "gzip-converter",
    title: "GZip Converter",
    description: "Compress & decompress text/files",
    icon: "tool",
    category: "File Tools",
    path: "/tools/gzip-converter",
    featured: false,
    component: GzipConverter,
  },
  {
    id: "base58-encoder-decoder",
    title: "Base58 Encoder / Decoder",
    description: "Convert text to/from Base58",
    icon: "tool",
    category: "String Encoders",
    path: "/tools/base58-encoder-decoder",
    featured: false,
    component: Base58EncoderDecoder,
  },
  {
    id: "html-entities-encoder-decoder",
    title: "HTML Entities Encoder/Decoder",
    description: "Escape/unescape HTML",
    icon: "tool",
    category: "String Encoders",
    path: "/tools/html-entities-encoder-decoder",
    featured: false,
    component: HtmlEntitiesEncoderDecoder,
  },

  // Font Tools from JSON
  {
    id: "font-previewer",
    title: "Font Previewer",
    description: "Test and preview custom fonts live",
    icon: "font-previewer",
    category: "Font Tools",
    path: "/tools/font-previewer",
    featured: false,
    component: FontPreviewer,
  },
  {
    id: "font-ligature-tester",
    title: "Font Ligature Tester",
    description: "Preview ligatures and OpenType features in fonts",
    icon: "font-ligature-tester",
    category: "Font Tools",
    path: "/tools/font-ligature-tester",
    featured: false,
    component: FontLigatureTester,
  },
  {
    id: "font-fallback-tester",
    title: "Font Fallback Tester",
    description: "Preview how fallback fonts render when primary fonts fail",
    icon: "font-fallback-tester",
    category: "Font Tools",
    path: "/tools/font-fallback-tester",
    featured: false,
    component: FontFallbackTester,
  },
  {
    id: "font-line-height-tester",
    title: "Font Line Height Tester",
    description:
      "Visualize and generate line-height styles for better readability",
    icon: "font-line-height-tester",
    category: "Font Tools",
    path: "/tools/font-line-height-tester",
    featured: false,
    component: FontLineHeightTester,
  },
  {
    id: "font-metadata-viewer",
    title: "Font Metadata Viewer",
    description: "Inspect font name, glyphs, features, and coverage",
    icon: "font-metadata-viewer",
    category: "Font Tools",
    path: "/tools/font-metadata-viewer",
    featured: false,
    component: FontMetadataViewer,
  },
  {
    id: "font-glyph-viewer",
    title: "Font Glyph Viewer",
    description: "Explore full character map of any font",
    icon: "font-glyph-viewer",
    category: "Font Tools",
    path: "/tools/font-glyph-viewer",
    featured: false,
    component: FontGlyphViewer,
  },
  {
    id: "font-comparison-tool",
    title: "Font Comparison Tool",
    description: "Compare multiple fonts side-by-side",
    icon: "font-comparison-tool",
    category: "Font Tools",
    path: "/tools/font-comparison-tool",
    featured: false,
    component: FontComparisonTool,
  },
  {
    id: "font-subsetter",
    title: "Font Subsetter",
    description: "Remove unused glyphs from fonts",
    icon: "font-subsetter",
    category: "Font Tools",
    path: "/tools/font-subsetter",
    featured: false,
    component: FontSubsetter,
  },
  {
    id: "font-converter",
    title: "Font Converter",
    description: "Convert TTF, OTF, and WOFF font formats",
    icon: "font-converter",
    category: "Font Tools",
    path: "/tools/font-converter",
    featured: false,
    component: FontConverter,
  },
  {
    id: "font-pair-previewer",
    title: "Font Pair Previewer",
    description: "Preview Google Font pairs for headings and body text",
    icon: "font-pair-previewer",
    category: "Font Tools",
    path: "/tools/font-pair-previewer",
    featured: false,
    component: FontPairPreviewer,
  },

  // Video Tools from JSON
  {
    id: "screen-recorder",
    title: "Screen Recorder",
    description: "Record screen, crop video, and export in MP4, AVI, MOV",
    icon: "tool",
    category: "Video Tools",
    path: "/tools/screen-recorder",
    featured: false,
    component: ScreenRecorder,
  },
  {
    id: "aspect-ratio-calculator",
    title: "Aspect Ratio Calculator",
    description: "Resize with correct proportions",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/aspect-ratio-calculator",
    featured: false,
    component: AspectRatioCalculator,
  },
  {
    id: "pixel-to-rem-calculator",
    title: "Pixel to REM Calculator",
    description: "Convert px to rem and vice versa",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/pixel-to-rem-calculator",
    featured: false,
    component: PixelToRemCalculator,
  },
  {
    id: "css-clamp-calculator",
    title: "CSS Clamp Calculator",
    description: "Generate responsive font sizes",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/css-clamp-calculator",
    featured: false,
    component: CssClampCalculator,
  },
  {
    id: "line-height-calculator",
    title: "Line Height Calculator",
    description: "Calculate optimal text spacing",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/line-height-calculator",
    featured: false,
    component: LineHeightCalculator,
  },
  {
    id: "grid-column-width-calculator",
    title: "Grid Column Width Calculator",
    description: "Visualize column spans in CSS Grid",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/grid-column-width-calculator",
    featured: false,
    component: GridColumnWidthCalculator,
  },
  {
    id: "css-unit-converter",
    title: "CSS Unit Converter",
    description: "Convert px, rem, em, %, vw, vh",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/css-unit-converter",
    featured: false,
    component: CssUnitConverter,
  },
  {
    id: "z-index-conflict-checker",
    title: "Z-Index Conflict Checker",
    description: "Visualize layer stacking order",
    icon: "tool",
    category: "UI Calculators",
    path: "/tools/z-index-conflict-checker",
    featured: false,
    component: ZIndexConflictChecker,
  },

  // Code Optimizers from JSON
  {
    id: "minify-css",
    title: "Minify CSS",
    description: "Remove whitespace and comments",
    icon: "tool",
    category: "Code Optimizers",
    path: "/tools/minify-css",
    featured: false,
    component: MinifyCss,
  },
  {
    id: "minify-javascript",
    title: "Minify JavaScript",
    description: "Strip comments, compress, and mangle",
    icon: "tool",
    category: "Code Optimizers",
    path: "/tools/minify-javascript",
    featured: false,
    component: MinifyJavascript,
  },
  {
    id: "json-minifier",
    title: "JSON Minifier",
    description: "Compact and validate JSON",
    icon: "tool",
    category: "Code Optimizers",
    path: "/tools/json-minifier",
    featured: false,
    component: JsonMinifier,
  },
  {
    id: "html-minifier",
    title: "HTML Minifier",
    description: "Compress HTML and encode entities",
    icon: "tool",
    category: "Code Optimizers",
    path: "/tools/html-minifier",
    featured: false,
    component: HtmlMinifier,
  },

  // Data Viewers from JSON
  {
    id: "json-to-table-viewer",
    title: "JSON to Table Viewer",
    description: "Convert JSON into a visual table",
    icon: "tool",
    category: "Data Viewers",
    path: "/tools/json-to-table-viewer",
    featured: false,
    component: JsonToTableViewer,
  },
  {
    id: "json-size-explorer",
    title: "JSON Size Explorer",
    description: "Measure size of each key in a JSON object",
    icon: "tool",
    category: "Data Viewers",
    path: "/tools/json-size-explorer",
    featured: false,
    component: JsonSizeExplorer,
  },
  {
    id: "side-by-side-diff-viewer",
    title: "Side-by-Side Diff Viewer",
    description: "Compare text/code side-by-side",
    icon: "tool",
    category: "Data Viewers",
    path: "/tools/side-by-side-diff-viewer",
    featured: false,
    component: SideBySideDiffViewer,
  },
  {
    id: "json-key-counter",
    title: "JSON Key Counter",
    description: "Count JSON fields",
    icon: "tool",
    category: "Data Viewers",
    path: "/tools/json-key-counter",
    featured: false,
    component: JsonKeyCounter,
  },
  {
    id: "markdown-to-html-previewer",
    title: "Markdown to HTML Previewer",
    description: "Live Markdown to HTML",
    icon: "tool",
    category: "Data Viewers",
    path: "/tools/markdown-to-html-previewer",
    featured: false,
    component: MarkdownToHtmlPreviewer,
  },

  // Debug Tools from JSON
  {
    id: "device-info",
    title: "Device Info",
    description: "Browser/OS/hardware snapshot & tests",
    icon: "device-info",
    category: "Debug Tools",
    path: "/tools/device-info",
    featured: false,
    component: DeviceInfo,
  },
  {
    id: "ip-info",
    title: "IP Info",
    description: "Device & network snapshot + public IP",
    icon: "ip-info",
    category: "Debug Tools",
    path: "/tools/ip-info",
    featured: false,
    component: IpInfo,
  },
  {
    id: "user-agent-parser",
    title: "User-Agent Parser",
    description: "Parse UA strings & Client Hints",
    icon: "user-agent-parser",
    category: "Debug Tools",
    path: "/tools/user-agent-parser",
    featured: false,
    component: UserAgentParser,
  },

  // PDF Tools from JSON
  {
    id: "compare-pdf",
    title: "Compare PDF",
    description: "Visual & text diff for PDFs",
    icon: "compare-pdf",
    category: "PDF Tools",
    path: "/tools/compare-pdf",
    featured: false,
    component: ComparePdf,
  },
  {
    id: "html-pdf-converter",
    title: "HTML ↔ PDF Converter",
    description: "HTML → PDF & PDF → HTML, locally",
    icon: "tool",
    category: "PDF Tools",
    path: "/tools/html-pdf-converter",
    featured: true,
    component:
      Config.env.nodeEnv === "development" ? HtmlPdfConverter : ComingSoon,
  },

  // Productivity Tools from JSON
  {
    id: "pomodoro-timer",
    title: "Pomodoro Timer",
    description: "Custom focus & break timer for deep work",
    icon: "tool",
    category: "Productivity Tools",
    path: "/tools/pomodoro-timer",
    featured: false,
    component: PomodoroTimer,
  },
  {
    id: "word-character-counter",
    title: "Word & Character Counter",
    description: "Text length tool",
    icon: "tool",
    category: "Productivity Tools",
    path: "/tools/word-character-counter",
    featured: false,
    component: WordCharacterCounter,
  },
  {
    id: "line-space-counter",
    title: "Line & Space Counter",
    description: "Count text lines",
    icon: "tool",
    category: "Productivity Tools",
    path: "/tools/line-space-counter",
    featured: false,
    component: LineSpaceCounter,
  },
  {
    id: "byte-counter",
    title: "Byte Counter",
    description: "File size checker",
    icon: "tool",
    category: "Productivity Tools",
    path: "/tools/byte-counter",
    featured: false,
    component: ByteCounter,
  },

  // AI Client-side Tools from JSON
  {
    id: "ai-sentiment-analyzer",
    title: "AI Sentiment Analyzer",
    description: "Analyze text sentiment instantly, directly in your browser",
    icon: "ai-sentiment-analyzer",
    category: "AI Client-side Tools",
    path: "/tools/ai-sentiment-analyzer",
    featured: false,
    component: AiSentimentAnalyzer,
  },
  {
    id: "ai-text-summarizer",
    title: "AI Text Summarizer",
    description: "Summarize long text into clear, concise output",
    icon: "ai-text-summarizer",
    category: "AI Client-side Tools",
    path: "/tools/ai-text-summarizer",
    featured: false,
    component: AiTextSummarizer,
  },

  // Math Tools from JSON
  {
    id: "unit-converter",
    title: "Unit Converter",
    description: "Metric ↔ imperial length units",
    icon: "tool",
    category: "Math Tools",
    path: "/tools/unit-converter",
    featured: false,
    component: UnitConverter,
  },
  {
    id: "angle-converter",
    title: "Angle Converter",
    description: "Degrees ↔ radians ↔ arc & more",
    icon: "tool",
    category: "Math Tools",
    path: "/tools/angle-converter",
    featured: false,
    component: AngleConverter,
  },
  {
    id: "temperature-converter",
    title: "Temperature Converter",
    description: "Celsius ↔ Fahrenheit ↔ Kelvin",
    icon: "tool",
    category: "Math Tools",
    path: "/tools/temperature-converter",
    featured: false,
    component: TemperatureConverter,
  },
  {
    id: "weight-converter",
    title: "Weight Converter",
    description: "Metric ↔ imperial weight units",
    icon: "tool",
    category: "Math Tools",
    path: "/tools/weight-converter",
    featured: false,
    component: WeightConverter,
  },
  {
    id: "time-converter",
    title: "Time Converter",
    description: "Convert between common time units",
    icon: "tool",
    category: "Math Tools",
    path: "/tools/time-converter",
    featured: false,
    component: TimeConverter,
  },
]

export const getToolById = (id: string): Tool | undefined => {
  return TOOLS.find((tool) => tool.id === id)
}

export const getReadyTools = (): Tool[] => {
  return TOOLS.filter((tool) => isToolCompleted(tool))
}

export const getPlannedTools = (): Tool[] => {
  return TOOLS.filter((tool) => !isToolCompleted(tool))
}

export const getToolsByCategory = (category: ToolCategory): Tool[] => {
  return TOOLS.filter((tool) => tool.category === category).sort((a, b) =>
    a.title.localeCompare(b.title)
  )
}

export const getFeaturedTools = (): Tool[] => {
  return TOOLS.filter((tool) => tool.featured && isToolCompleted(tool)).sort(
    (a, b) => a.title.localeCompare(b.title)
  )
}

export const getToolsGroupedByCategory = (
  source: Tool[] = TOOLS
): Record<string, Tool[]> => {
  const grouped = source.reduce(
    (acc, tool) => {
      if (!acc[tool.category]) {
        acc[tool.category] = []
      }
      acc[tool.category].push(tool)
      return acc
    },
    {} as Record<string, Tool[]>
  )

  Object.keys(grouped).forEach((category) => {
    grouped[category].sort((a, b) => a.title.localeCompare(b.title))
  })

  return grouped
}

export const getReadyToolsGroupedByCategory = (): Record<string, Tool[]> => {
  return getToolsGroupedByCategory(getReadyTools())
}

export const getPlannedToolsGroupedByCategory = (): Record<string, Tool[]> => {
  return getToolsGroupedByCategory(getPlannedTools())
}

export const searchTools = (query: string): Tool[] => {
  const lowercaseQuery = query.toLowerCase()
  return TOOLS.filter(
    (tool) =>
      tool.title.toLowerCase().includes(lowercaseQuery) ||
      tool.description.toLowerCase().includes(lowercaseQuery) ||
      tool.category.toLowerCase().includes(lowercaseQuery)
  )
}

export const getToolComponent = (
  toolId: string
): React.ComponentType | null => {
  const tool = getToolById(toolId)
  return tool?.component || null
}

export const getToolStats = () => {
  const readyTools = getReadyTools()
  const plannedTools = getPlannedTools()
  return {
    totalTools: TOOLS.length,
    readyTools: readyTools.length,
    plannedTools: plannedTools.length,
    totalCategories: TOOL_CATEGORIES.length,
    featuredTools: getFeaturedTools().length,
  }
}

export function getCategoryIcon(_category: string): string {
  return ""
}

export function isToolCompleted(tool: Tool): boolean {
  return tool.component !== ComingSoon
}
