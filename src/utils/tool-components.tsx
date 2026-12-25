"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { notFound } from "next/navigation"

import { LoadingSpinner } from "@/components/common/loading-spinner"

function ToolLoadingFallback() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  )
}

const TOOL_LOADERS: Record<
  string,
  () => Promise<{ default: React.ComponentType }>
> = {
  "uuid-generator": () =>
    import("@/components/tools/uuid-generator").then((m) => ({
      default: m.UUIDGenerator,
    })),
  "regex-tester": () =>
    import("@/components/tools/regex-tester").then((m) => ({
      default: m.RegexTesterAdvanced,
    })),
  "jwt-decoder": () =>
    import("@/components/tools/jwt-decoder").then((m) => ({
      default: m.JwtDecoder,
    })),
  "hash-generator": () =>
    import("@/components/tools/hash-generator").then((m) => ({
      default: m.HashGenerator,
    })),
  "qr-generator": () =>
    import("@/components/tools/qr-generator").then((m) => ({
      default: m.QRGenerator,
    })),
  "http-status-lookup": () =>
    import("@/components/tools/http-status-lookup").then((m) => ({
      default: m.HTTPStatusLookup,
    })),
  "cron-calculator": () =>
    import("@/components/tools/cron-calculator").then((m) => ({
      default: m.CronCalculator,
    })),
  "git-command-generator": () =>
    import("@/components/tools/git-command-generator").then((m) => ({
      default: m.GitCommandGenerator,
    })),
  "copyright-code-generator": () =>
    import("@/components/tools/copyright-code-generator").then((m) => ({
      default: m.CopyrightGenerator,
    })),
  playground: () =>
    import("@/components/tools/playground").then((m) => ({
      default: m.Playground,
    })),
  "json-formatter": () =>
    import("@/components/tools/json-formatter").then((m) => ({
      default: m.JsonFormatter,
    })),
  "json-to-typescript": () =>
    import("@/components/tools/json-to-typescript").then((m) => ({
      default: m.JsonToTypescript,
    })),
  markdown: () =>
    import("@/components/tools/markdown").then((m) => ({
      default: m.MarkdownTool,
    })),
  "code-beautifier": () =>
    import("@/components/tools/code-beautifier").then((m) => ({
      default: m.CodeBeautifier,
    })),
  base64: () =>
    import("@/components/tools/base64").then((m) => ({
      default: m.Base64Tool,
    })),
  "url-encoder": () =>
    import("@/components/tools/url-encoder").then((m) => ({
      default: m.URLEncoder,
    })),
  "timestamp-converter": () =>
    import("@/components/tools/timestamp-converter").then((m) => ({
      default: m.TimestampConverter,
    })),
  "morse-code-translator": () =>
    import("@/components/tools/morse-code-translator").then((m) => ({
      default: m.MorseCodeTranslator,
    })),
  "color-converter": () =>
    import("@/components/tools/color-converter").then((m) => ({
      default: m.ColorConverter,
    })),
  "password-generator": () =>
    import("@/components/tools/password-generator").then((m) => ({
      default: m.PasswordGenerator,
    })),
  "lorem-generator": () =>
    import("@/components/tools/lorem-generator").then((m) => ({
      default: m.LoremGenerator,
    })),
  "css-animation-generator": () =>
    import("@/components/tools/css-animation-generator").then((m) => ({
      default: m.CSSAnimationGenerator,
    })),
  "css-box-shadow-generator": () =>
    import("@/components/tools/css-box-shadow-generator").then((m) => ({
      default: m.CSSBoxShadowGenerator,
    })),
  "css-layout-generator": () =>
    import("@/components/tools/css-layout-generator").then((m) => ({
      default: m.CSSLayoutGenerator,
    })),
  "css-cursor-viewer": () =>
    import("@/components/tools/css-cursor-viewer").then((m) => ({
      default: m.CSSCursorViewer,
    })),
  "responsive-testing": () =>
    import("@/components/tools/responsive-testing").then((m) => ({
      default: m.ResponsiveTestingTool,
    })),
  "meta-tag-generator": () =>
    import("@/components/tools/meta-tag-generator").then((m) => ({
      default: m.MetaTagGenerator,
    })),
  "seo-checker": () =>
    import("@/components/tools/seo-checker").then((m) => ({
      default: m.SEOChecker,
    })),
  "sql-formatter": () =>
    import("@/components/tools/sql-formatter").then((m) => ({
      default: m.SqlFormatterTool,
    })),
  "csv-json-converter": () =>
    import("@/components/tools/csv-json-converter").then((m) => ({
      default: m.CsvJsonConverter,
    })),
  "font-pairing-suggestions": () =>
    import("@/components/tools/font-pairing-suggestions").then((m) => ({
      default: m.FontPairingSuggestions,
    })),
  "code-preview-maker": () =>
    import("@/components/tools/code-preview-maker").then((m) => ({
      default: m.CodePreviewMaker,
    })),
  "image-converter": () =>
    import("@/components/tools/image-converter").then((m) => ({
      default: m.ImageConverter,
    })),
  "image-background-remover": () =>
    import("@/components/tools/image-background-remover").then((m) => ({
      default: m.ImageBackgroundRemover,
    })),
  "screen-recorder": () =>
    import("@/components/tools/screen-recorder").then((m) => ({
      default: m.ScreenRecorder,
    })),
  "html-pdf-converter": () =>
    import("@/components/tools/html-pdf-converter").then((m) => ({
      default: m.HtmlPdfConverter,
    })),
  "pomodoro-timer": () =>
    import("@/components/tools/pomodoro-timer").then((m) => ({
      default: m.PomodoroTimer,
    })),
  "prompt-filler": () =>
    import("@/components/tools/prompt-filler").then((m) => ({
      default: m.PromptFiller,
    })),
  "json-validator": () =>
    import("@/components/tools/json-validator").then((m) => ({
      default: m.JsonValidator,
    })),
  "xml-validator": () =>
    import("@/components/tools/xml-validator").then((m) => ({
      default: m.XmlValidator,
    })),
  "html-validator": () =>
    import("@/components/tools/html-validator").then((m) => ({
      default: m.HtmlValidator,
    })),
  "css-validator": () =>
    import("@/components/tools/css-validator").then((m) => ({
      default: m.CssValidator,
    })),
  "email-validator": () =>
    import("@/components/tools/email-validator").then((m) => ({
      default: m.EmailValidator,
    })),
  "url-validator": () =>
    import("@/components/tools/url-validator").then((m) => ({
      default: m.UrlValidator,
    })),
  "credit-card-validator": () =>
    import("@/components/tools/credit-card-validator").then((m) => ({
      default: m.CreditCardValidator,
    })),
  "color-code-validator": () =>
    import("@/components/tools/color-code-validator").then((m) => ({
      default: m.ColorCodeValidator,
    })),
  "yaml-json-converter": () =>
    import("@/components/tools/yaml-json-converter").then((m) => ({
      default: m.YamlJsonConverter,
    })),
  "php-json-converter": () =>
    import("@/components/tools/php-json-converter").then((m) => ({
      default: m.PhpJsonConverter,
    })),
  "number-base-converter": () =>
    import("@/components/tools/number-base-converter").then((m) => ({
      default: m.NumberBaseConverter,
    })),
  "binary-to-decimal-converter": () =>
    import("@/components/tools/binary-to-decimal-converter").then((m) => ({
      default: m.BinaryToDecimalConverter,
    })),
  "hex-ascii-converter": () =>
    import("@/components/tools/hex-ascii-converter").then((m) => ({
      default: m.HexAsciiConverter,
    })),
  "text-case-converter": () =>
    import("@/components/tools/text-case-converter").then((m) => ({
      default: m.TextCaseConverter,
    })),
  "markdown-html-plaintext-converter": () =>
    import("@/components/tools/markdown-html-plaintext-converter").then(
      (m) => ({ default: m.MarkdownHtmlPlaintextConverter })
    ),
  "unit-converter": () =>
    import("@/components/tools/unit-converter").then((m) => ({
      default: m.UnitConverter,
    })),
  "temperature-converter": () =>
    import("@/components/tools/temperature-converter").then((m) => ({
      default: m.TemperatureConverter,
    })),
  "weight-converter": () =>
    import("@/components/tools/weight-converter").then((m) => ({
      default: m.WeightConverter,
    })),
  "time-converter": () =>
    import("@/components/tools/time-converter").then((m) => ({
      default: m.TimeConverter,
    })),
  "angle-converter": () =>
    import("@/components/tools/angle-converter").then((m) => ({
      default: m.AngleConverter,
    })),
  "gzip-converter": () =>
    import("@/components/tools/gzip-converter").then((m) => ({
      default: m.GzipConverter,
    })),
  "slug-generator": () =>
    import("@/components/tools/slug-generator").then((m) => ({
      default: m.SlugGenerator,
    })),
  "chmod-calculator": () =>
    import("@/components/tools/chmod-calculator").then((m) => ({
      default: m.ChmodCalculator,
    })),
  "query-string-json-converter": () =>
    import("@/components/tools/query-string-json-converter").then((m) => ({
      default: m.QueryStringJsonConverter,
    })),
  "svg-to-react-component": () =>
    import("@/components/tools/svg-to-react-component").then((m) => ({
      default: m.SvgToReactComponent,
    })),
  "code-line-counter": () =>
    import("@/components/tools/code-line-counter").then((m) => ({
      default: m.CodeLineCounter,
    })),
  "css-specificity-checker": () =>
    import("@/components/tools/css-specificity-checker").then((m) => ({
      default: m.CssSpecificityChecker,
    })),
  "ulid-generator": () =>
    import("@/components/tools/ulid-generator").then((m) => ({
      default: m.UlidGenerator,
    })),
  "faker-data-generator": () =>
    import("@/components/tools/faker-data-generator").then((m) => ({
      default: m.FakerDataGenerator,
    })),
  "keyboard-info-viewer": () =>
    import("@/components/tools/keyboard-info-viewer").then((m) => ({
      default: m.KeyboardInfoViewer,
    })),
  "semver-calculator": () =>
    import("@/components/tools/semver-calculator").then((m) => ({
      default: m.SemverCalculator,
    })),
  "url-parser": () =>
    import("@/components/tools/url-parser").then((m) => ({
      default: m.UrlParser,
    })),
  "html-previewer": () =>
    import("@/components/tools/html-previewer").then((m) => ({
      default: m.HtmlPreviewer,
    })),
  "data-url-generator": () =>
    import("@/components/tools/data-url-generator").then((m) => ({
      default: m.DataUrlGenerator,
    })),
  "html-jsx-converter": () =>
    import("@/components/tools/html-jsx-converter").then((m) => ({
      default: m.HtmlJsxConverter,
    })),
  "scss-formatter": () =>
    import("@/components/tools/scss-formatter").then((m) => ({
      default: m.ScssFormatter,
    })),
  "responsive-font-checker": () =>
    import("@/components/tools/responsive-font-checker").then((m) => ({
      default: m.ResponsiveFontChecker,
    })),
  "php-serialize-unserialize": () =>
    import("@/components/tools/php-serialize-unserialize").then((m) => ({
      default: m.PhpSerializeUnserialize,
    })),
  "uid-ulid-decoder": () =>
    import("@/components/tools/uid-ulid-decoder").then((m) => ({
      default: m.UidUlidDecoder,
    })),
  "word-character-counter": () =>
    import("@/components/tools/word-character-counter").then((m) => ({
      default: m.WordCharacterCounter,
    })),
  "paragraph-sentence-counter": () =>
    import("@/components/tools/paragraph-sentence-counter").then((m) => ({
      default: m.ParagraphSentenceCounter,
    })),
  "reading-time-estimator": () =>
    import("@/components/tools/reading-time-estimator").then((m) => ({
      default: m.ReadingTimeEstimator,
    })),
  "line-space-counter": () =>
    import("@/components/tools/line-space-counter").then((m) => ({
      default: m.LineSpaceCounter,
    })),
  "whitespace-cleaner": () =>
    import("@/components/tools/whitespace-cleaner").then((m) => ({
      default: m.WhitespaceCleaner,
    })),
  "line-sort-dedupe": () =>
    import("@/components/tools/line-sort-dedupe").then((m) => ({
      default: m.LineSortDedupe,
    })),
  "text-delimiter": () =>
    import("@/components/tools/text-delimiter").then((m) => ({
      default: m.TextDelimiter,
    })),
  "text-utilities": () =>
    import("@/components/tools/text-utilities").then((m) => ({
      default: m.TextUtilities,
    })),
  "side-by-side-diff-viewer": () =>
    import("@/components/tools/side-by-side-diff-viewer").then((m) => ({
      default: m.SideBySideDiffViewer,
    })),
  "text-compressor": () =>
    import("@/components/tools/text-compressor").then((m) => ({
      default: m.TextCompressor,
    })),
  "ascii-art-text-generator": () =>
    import("@/components/tools/ascii-art-text-generator").then((m) => ({
      default: m.AsciiArtTextGenerator,
    })),
  "markdown-to-html-previewer": () =>
    import("@/components/tools/markdown-to-html-previewer").then((m) => ({
      default: m.MarkdownToHtmlPreviewer,
    })),
  "html-entities-encoder-decoder": () =>
    import("@/components/tools/html-entities-encoder-decoder").then((m) => ({
      default: m.HtmlEntitiesEncoderDecoder,
    })),
  "rot13-encoder-decoder": () =>
    import("@/components/tools/rot13-encoder-decoder").then((m) => ({
      default: m.Rot13EncoderDecoder,
    })),
  "base58-encoder-decoder": () =>
    import("@/components/tools/base58-encoder-decoder").then((m) => ({
      default: m.Base58EncoderDecoder,
    })),
  "escape-unescape": () =>
    import("@/components/tools/escape-unescape").then((m) => ({
      default: m.EscapeUnescape,
    })),
  "hex-to-rgb-converter": () =>
    import("@/components/tools/hex-to-rgb-converter").then((m) => ({
      default: m.HexToRgbConverter,
    })),
  "rgb-to-hex-converter": () =>
    import("@/components/tools/rgb-to-hex-converter").then((m) => ({
      default: m.RgbToHexConverter,
    })),
  "color-contrast-checker": () =>
    import("@/components/tools/color-contrast-checker").then((m) => ({
      default: m.ColorContrastChecker,
    })),
  "color-blindness-simulator": () =>
    import("@/components/tools/color-blindness-simulator").then((m) => ({
      default: m.ColorBlindnessSimulator,
    })),
  "color-picker-palette-generator": () =>
    import("@/components/tools/color-picker-palette-generator").then((m) => ({
      default: m.ColorPickerPaletteGenerator,
    })),
  "color-gradient-generator": () =>
    import("@/components/tools/color-gradient-generator").then((m) => ({
      default: m.ColorGradientGenerator,
    })),
  "color-relationship-generator": () =>
    import("@/components/tools/color-relationship-generator").then((m) => ({
      default: m.ColorRelationshipGenerator,
    })),
  "color-meaning-tool": () =>
    import("@/components/tools/color-meaning-tool").then((m) => ({
      default: m.ColorMeaningTool,
    })),
  "password-strength-checker": () =>
    import("@/components/tools/password-strength-checker").then((m) => ({
      default: m.PasswordStrengthChecker,
    })),
  "hmac-generator": () =>
    import("@/components/tools/hmac-generator").then((m) => ({
      default: m.HmacGenerator,
    })),
  "bcrypt-generator": () =>
    import("@/components/tools/bcrypt-generator").then((m) => ({
      default: m.BcryptGenerator,
    })),
  "pgp-key-generator": () =>
    import("@/components/tools/pgp-key-generator").then((m) => ({
      default: m.PgpKeyGenerator,
    })),
  "basic-auth-generator": () =>
    import("@/components/tools/basic-auth-generator").then((m) => ({
      default: m.BasicAuthGenerator,
    })),
  "bip39-passphrase": () =>
    import("@/components/tools/bip39-passphrase").then((m) => ({
      default: m.Bip39Passphrase,
    })),
  "data-encrypt-decrypt": () =>
    import("@/components/tools/data-encrypt-decrypt").then((m) => ({
      default: m.DataEncryptDecrypt,
    })),
  "html-formatter": () =>
    import("@/components/tools/html-formatter").then((m) => ({
      default: m.HtmlFormatter,
    })),
  "css-formatter": () =>
    import("@/components/tools/css-formatter").then((m) => ({
      default: m.CssFormatter,
    })),
  "javascript-formatter": () =>
    import("@/components/tools/javascript-formatter").then((m) => ({
      default: m.JavascriptFormatter,
    })),
  "xml-formatter": () =>
    import("@/components/tools/xml-formatter").then((m) => ({
      default: m.XmlFormatter,
    })),
  "graphql-formatter": () =>
    import("@/components/tools/graphql-formatter").then((m) => ({
      default: m.GraphqlFormatter,
    })),
  "less-formatter": () =>
    import("@/components/tools/less-formatter").then((m) => ({
      default: m.LessFormatter,
    })),
  "erb-formatter": () =>
    import("@/components/tools/erb-formatter").then((m) => ({
      default: m.ErbFormatter,
    })),
  "haml-html-converter": () =>
    import("@/components/tools/haml-html-converter").then((m) => ({
      default: m.HamlHtmlConverter,
    })),
  "css-to-scss-sass-converter": () =>
    import("@/components/tools/css-to-scss-sass-converter").then((m) => ({
      default: m.CssToScssSassConverter,
    })),
  "css-triangle-generator": () =>
    import("@/components/tools/css-triangle-generator").then((m) => ({
      default: m.CssTriangleGenerator,
    })),
  "glassmorphism-css-generator": () =>
    import("@/components/tools/glassmorphism-css-generator").then((m) => ({
      default: m.GlassmorphismCssGenerator,
    })),
  "svg-css-converter": () =>
    import("@/components/tools/svg-css-converter").then((m) => ({
      default: m.SvgCssConverter,
    })),
  "css-clamp-calculator": () =>
    import("@/components/tools/css-clamp-calculator").then((m) => ({
      default: m.CssClampCalculator,
    })),
  "pixel-to-rem-calculator": () =>
    import("@/components/tools/pixel-to-rem-calculator").then((m) => ({
      default: m.PixelToRemCalculator,
    })),
  "line-height-calculator": () =>
    import("@/components/tools/line-height-calculator").then((m) => ({
      default: m.LineHeightCalculator,
    })),
  "aspect-ratio-calculator": () =>
    import("@/components/tools/aspect-ratio-calculator").then((m) => ({
      default: m.AspectRatioCalculator,
    })),
  "grid-column-width-calculator": () =>
    import("@/components/tools/grid-column-width-calculator").then((m) => ({
      default: m.GridColumnWidthCalculator,
    })),
  "css-unit-converter": () =>
    import("@/components/tools/css-unit-converter").then((m) => ({
      default: m.CssUnitConverter,
    })),
  "minify-css": () =>
    import("@/components/tools/minify-css").then((m) => ({
      default: m.MinifyCss,
    })),
  "minify-javascript": () =>
    import("@/components/tools/minify-javascript").then((m) => ({
      default: m.MinifyJavascript,
    })),
  "html-minifier": () =>
    import("@/components/tools/html-minifier").then((m) => ({
      default: m.HtmlMinifier,
    })),
  "json-minifier": () =>
    import("@/components/tools/json-minifier").then((m) => ({
      default: m.JsonMinifier,
    })),
  "svg-optimizer": () =>
    import("@/components/tools/svg-optimizer").then((m) => ({
      default: m.SvgOptimizer,
    })),
  "image-base64-optimizer": () =>
    import("@/components/tools/image-base64-optimizer").then((m) => ({
      default: m.ImageBase64Optimizer,
    })),
  "base64-image-converter": () =>
    import("@/components/tools/base64-image-converter").then((m) => ({
      default: m.Base64ImageConverter,
    })),
  "base64-image-optimizer": () =>
    import("@/components/tools/base64-image-optimizer").then((m) => ({
      default: m.Base64ImageOptimizer,
    })),
  "image-compressor": () =>
    import("@/components/tools/image-compressor").then((m) => ({
      default: m.ImageCompressor,
    })),
  "svg-extractor": () =>
    import("@/components/tools/svg-extractor").then((m) => ({
      default: m.SvgExtractor,
    })),
  "image-extractor": () =>
    import("@/components/tools/image-extractor").then((m) => ({
      default: m.ImageExtractor,
    })),
  "favicon-generator": () =>
    import("@/components/tools/favicon-generator").then((m) => ({
      default: m.FaviconGenerator,
    })),
  "icon-maker": () =>
    import("@/components/tools/icon-maker").then((m) => ({
      default: m.IconMaker,
    })),
  "text-to-svg-converter": () =>
    import("@/components/tools/text-to-svg-converter").then((m) => ({
      default: m.TextToSvgConverter,
    })),
  "css-3d-text-generator": () =>
    import("@/components/tools/css-3d-text-generator").then((m) => ({
      default: m.Css3dTextGenerator,
    })),
  "broken-link-checker": () =>
    import("@/components/tools/broken-link-checker").then((m) => ({
      default: m.BrokenLinkChecker,
    })),
  "alt-text-checker": () =>
    import("@/components/tools/alt-text-checker").then((m) => ({
      default: m.AltTextChecker,
    })),
  "favicon-checker": () =>
    import("@/components/tools/favicon-checker").then((m) => ({
      default: m.FaviconChecker,
    })),
  "social-share-link-generator": () =>
    import("@/components/tools/social-share-link-generator").then((m) => ({
      default: m.SocialShareLinkGenerator,
    })),
  "font-previewer": () =>
    import("@/components/tools/font-previewer").then((m) => ({
      default: m.FontPreviewer,
    })),
  "font-pair-previewer": () =>
    import("@/components/tools/font-pair-previewer").then((m) => ({
      default: m.FontPairPreviewer,
    })),
  "font-converter": () =>
    import("@/components/tools/font-converter").then((m) => ({
      default: m.FontConverter,
    })),
  "font-glyph-viewer": () =>
    import("@/components/tools/font-glyph-viewer").then((m) => ({
      default: m.FontGlyphViewer,
    })),
  "font-metadata-viewer": () =>
    import("@/components/tools/font-metadata-viewer").then((m) => ({
      default: m.FontMetadataViewer,
    })),
  "font-subsetter": () =>
    import("@/components/tools/font-subsetter").then((m) => ({
      default: m.FontSubsetter,
    })),
  "font-line-height-tester": () =>
    import("@/components/tools/font-line-height-tester").then((m) => ({
      default: m.FontLineHeightTester,
    })),
  "font-fallback-tester": () =>
    import("@/components/tools/font-fallback-tester").then((m) => ({
      default: m.FontFallbackTester,
    })),
  "font-ligature-tester": () =>
    import("@/components/tools/font-ligature-tester").then((m) => ({
      default: m.FontLigatureTester,
    })),
  "font-comparison-tool": () =>
    import("@/components/tools/font-comparison-tool").then((m) => ({
      default: m.FontComparisonTool,
    })),
  "json-to-table-viewer": () =>
    import("@/components/tools/json-to-table-viewer").then((m) => ({
      default: m.JsonToTableViewer,
    })),
  "json-size-explorer": () =>
    import("@/components/tools/json-size-explorer").then((m) => ({
      default: m.JsonSizeExplorer,
    })),
  "json-key-counter": () =>
    import("@/components/tools/json-key-counter").then((m) => ({
      default: m.JsonKeyCounter,
    })),
  "html-tag-counter": () =>
    import("@/components/tools/html-tag-counter").then((m) => ({
      default: m.HtmlTagCounter,
    })),
  "byte-counter": () =>
    import("@/components/tools/byte-counter").then((m) => ({
      default: m.ByteCounter,
    })),
  "z-index-conflict-checker": () =>
    import("@/components/tools/z-index-conflict-checker").then((m) => ({
      default: m.ZIndexConflictChecker,
    })),
  "user-agent-parser": () =>
    import("@/components/tools/user-agent-parser").then((m) => ({
      default: m.UserAgentParser,
    })),
  "device-info": () =>
    import("@/components/tools/device-info").then((m) => ({
      default: m.DeviceInfo,
    })),
  "ip-info": () =>
    import("@/components/tools/ip-info").then((m) => ({ default: m.IpInfo })),
  "compare-pdf": () =>
    import("@/components/tools/compare-pdf").then((m) => ({
      default: m.ComparePdf,
    })),
  "ai-text-summarizer": () =>
    import("@/components/tools/ai-text-summarizer").then((m) => ({
      default: m.AiTextSummarizer,
    })),
  "ai-sentiment-analyzer": () =>
    import("@/components/tools/ai-sentiment-analyzer").then((m) => ({
      default: m.AiSentimentAnalyzer,
    })),
  "image-resizer": () =>
    import("@/components/tools/image-resizer").then((m) => ({
      default: m.ImageResizer,
    })),
  "image-rotator": () =>
    import("@/components/tools/image-rotator").then((m) => ({
      default: m.ImageRotator,
    })),
  "image-to-gif": () =>
    import("@/components/tools/image-to-gif").then((m) => ({
      default: m.ImageToGif,
    })),
  "logo-generator": () =>
    import("@/components/tools/logo-generator").then((m) => ({
      default: m.LogoGenerator,
    })),
  "pixel-art-creator": () =>
    import("@/components/tools/pixel-art-creator").then((m) => ({
      default: m.PixelArtCreator,
    })),
  "golden-ratio-calculator": () =>
    import("@/components/tools/golden-ratio-calculator").then((m) => ({
      default: m.GoldenRatioCalculator,
    })),
  "pdf-merger": () =>
    import("@/components/tools/pdf-merger").then((m) => ({
      default: m.PdfMerger,
    })),
  "pdf-splitter": () =>
    import("@/components/tools/pdf-splitter").then((m) => ({
      default: m.PdfSplitter,
    })),
  "compound-interest-calculator": () =>
    import("@/components/tools/compound-interest-calculator").then((m) => ({
      default: m.CompoundInterestCalculator,
    })),
  "savings-goal-calculator": () =>
    import("@/components/tools/savings-goal-calculator").then((m) => ({
      default: m.SavingsGoalCalculator,
    })),
  "tip-bill-splitter": () =>
    import("@/components/tools/tip-bill-splitter").then((m) => ({
      default: m.TipBillSplitter,
    })),
  "countdown-timer": () =>
    import("@/components/tools/countdown-timer").then((m) => ({
      default: m.CountdownTimer,
    })),
  "invoice-generator": () =>
    import("@/components/tools/invoice-generator").then((m) => ({
      default: m.InvoiceGenerator,
    })),
  "text-to-speech": () =>
    import("@/components/tools/text-to-speech").then((m) => ({
      default: m.TextToSpeech,
    })),
  "spin-the-wheel": () =>
    import("@/components/tools/spin-the-wheel").then((m) => ({
      default: m.SpinTheWheel,
    })),
  "dice-coin-roller": () =>
    import("@/components/tools/dice-coin-roller").then((m) => ({
      default: m.DiceCoinRoller,
    })),
  metronome: () =>
    import("@/components/tools/metronome").then((m) => ({
      default: m.Metronome,
    })),
  "guitar-tuner": () =>
    import("@/components/tools/guitar-tuner").then((m) => ({
      default: m.GuitarTuner,
    })),
  "fourier-transform-visualizer": () =>
    import("@/components/tools/fourier-transform-visualizer").then((m) => ({
      default: m.FourierTransformVisualizer,
    })),
  "game-of-life": () =>
    import("@/components/tools/game-of-life").then((m) => ({
      default: m.GameOfLife,
    })),
  "readability-score": () =>
    import("@/components/tools/readability-score").then((m) => ({
      default: m.ReadabilityScore,
    })),
  "keyword-density": () =>
    import("@/components/tools/keyword-density").then((m) => ({
      default: m.KeywordDensity,
    })),
  "headline-analyzer": () =>
    import("@/components/tools/headline-analyzer").then((m) => ({
      default: m.HeadlineAnalyzer,
    })),
  "passive-voice-detector": () =>
    import("@/components/tools/passive-voice-detector").then((m) => ({
      default: m.PassiveVoiceDetector,
    })),
  "plain-language-checker": () =>
    import("@/components/tools/plain-language-checker").then((m) => ({
      default: m.PlainLanguageChecker,
    })),
  "repetitive-word-detector": () =>
    import("@/components/tools/repetitive-word-detector").then((m) => ({
      default: m.RepetitiveWordDetector,
    })),
  "sentence-variety-analyzer": () =>
    import("@/components/tools/sentence-variety-analyzer").then((m) => ({
      default: m.SentenceVarietyAnalyzer,
    })),
  "typo-grammar-checker": () =>
    import("@/components/tools/typo-grammar-checker").then((m) => ({
      default: m.TypoGrammarChecker,
    })),
  "text-accessibility-checker": () =>
    import("@/components/tools/text-accessibility-checker").then((m) => ({
      default: m.TextAccessibilityChecker,
    })),
  "text-stylometry-analyzer": () =>
    import("@/components/tools/text-stylometry-analyzer").then((m) => ({
      default: m.TextStylometryAnalyzer,
    })),
  "image-color-palette": () =>
    import("@/components/tools/image-color-palette").then((m) => ({
      default: m.ImageColorPalette,
    })),
  "image-inspector": () =>
    import("@/components/tools/image-inspector").then((m) => ({
      default: m.ImageInspector,
    })),
  "image-sharpness-noise-analyzer": () =>
    import("@/components/tools/image-sharpness-noise-analyzer").then((m) => ({
      default: m.ImageSharpnessNoiseAnalyzer,
    })),
  "image-redactor": () =>
    import("@/components/tools/image-redactor").then((m) => ({
      default: m.ImageRedactor,
    })),
  "pdf-inspector": () =>
    import("@/components/tools/pdf-inspector").then((m) => ({
      default: m.PdfInspector,
    })),
  "totp-generator": () =>
    import("@/components/tools/totp-generator").then((m) => ({
      default: m.TotpGenerator,
    })),
  "x509-certificate-decoder": () =>
    import("@/components/tools/x509-certificate-decoder").then((m) => ({
      default: m.X509CertificateDecoder,
    })),
  "key-pair-generator": () =>
    import("@/components/tools/key-pair-generator").then((m) => ({
      default: m.KeyPairGenerator,
    })),
  "iban-validator": () =>
    import("@/components/tools/iban-validator").then((m) => ({
      default: m.IbanValidator,
    })),
  "json-to-schema-code": () =>
    import("@/components/tools/json-to-schema-code").then((m) => ({
      default: m.JsonToSchemaCode,
    })),
  "toml-converter": () =>
    import("@/components/tools/toml-converter").then((m) => ({
      default: m.TomlConverter,
    })),
  "docker-run-to-compose": () =>
    import("@/components/tools/docker-run-to-compose").then((m) => ({
      default: m.DockerRunToCompose,
    })),
  "json-diff-path": () =>
    import("@/components/tools/json-diff-path").then((m) => ({
      default: m.JsonDiffPath,
    })),
  "robots-txt-generator": () =>
    import("@/components/tools/robots-txt-generator").then((m) => ({
      default: m.RobotsTxtGenerator,
    })),
  "sitemap-generator": () =>
    import("@/components/tools/sitemap-generator").then((m) => ({
      default: m.SitemapGenerator,
    })),
  "wifi-qr-generator": () =>
    import("@/components/tools/wifi-qr-generator").then((m) => ({
      default: m.WifiQrGenerator,
    })),
  "env-converter": () =>
    import("@/components/tools/env-converter").then((m) => ({
      default: m.EnvConverter,
    })),
  "cubic-bezier-editor": () =>
    import("@/components/tools/cubic-bezier-editor").then((m) => ({
      default: m.CubicBezierEditor,
    })),
  "math-percentage-calculator": () =>
    import("@/components/tools/math-percentage-calculator").then((m) => ({
      default: m.MathPercentageCalculator,
    })),
  "markdown-table-generator": () =>
    import("@/components/tools/markdown-table-generator").then((m) => ({
      default: m.MarkdownTableGenerator,
    })),
  "roman-numeral-converter": () =>
    import("@/components/tools/roman-numeral-converter").then((m) => ({
      default: m.RomanNumeralConverter,
    })),
  "bitwise-float-inspector": () =>
    import("@/components/tools/bitwise-float-inspector").then((m) => ({
      default: m.BitwiseFloatInspector,
    })),
  "checksum-calculator": () =>
    import("@/components/tools/checksum-calculator").then((m) => ({
      default: m.ChecksumCalculator,
    })),
  "barcode-generator": () =>
    import("@/components/tools/barcode-generator").then((m) => ({
      default: m.BarcodeGenerator,
    })),
  "unicode-inspector": () =>
    import("@/components/tools/unicode-inspector").then((m) => ({
      default: m.UnicodeInspector,
    })),
  "punycode-converter": () =>
    import("@/components/tools/punycode-converter").then((m) => ({
      default: m.PunycodeConverter,
    })),
  "security-headers-analyzer": () =>
    import("@/components/tools/security-headers-analyzer").then((m) => ({
      default: m.SecurityHeadersAnalyzer,
    })),
  "csp-builder": () =>
    import("@/components/tools/csp-builder").then((m) => ({
      default: m.CspBuilder,
    })),
  "spf-dmarc-builder": () =>
    import("@/components/tools/spf-dmarc-builder").then((m) => ({
      default: m.SpfDmarcBuilder,
    })),
  "email-header-analyzer": () =>
    import("@/components/tools/email-header-analyzer").then((m) => ({
      default: m.EmailHeaderAnalyzer,
    })),
  "gitignore-generator": () =>
    import("@/components/tools/gitignore-generator").then((m) => ({
      default: m.GitignoreGenerator,
    })),
  "sql-insert-generator": () =>
    import("@/components/tools/sql-insert-generator").then((m) => ({
      default: m.SqlInsertGenerator,
    })),
  "mime-type-lookup": () =>
    import("@/components/tools/mime-type-lookup").then((m) => ({
      default: m.MimeTypeLookup,
    })),
  "timezone-converter": () =>
    import("@/components/tools/timezone-converter").then((m) => ({
      default: m.TimezoneConverter,
    })),
  "date-calculator": () =>
    import("@/components/tools/date-calculator").then((m) => ({
      default: m.DateCalculator,
    })),
  "loan-calculator": () =>
    import("@/components/tools/loan-calculator").then((m) => ({
      default: m.LoanCalculator,
    })),
  "clip-path-generator": () =>
    import("@/components/tools/clip-path-generator").then((m) => ({
      default: m.ClipPathGenerator,
    })),
  "curl-converter": () =>
    import("@/components/tools/curl-converter").then((m) => ({
      default: m.CurlConverter,
    })),
  "subnet-calculator": () =>
    import("@/components/tools/subnet-calculator").then((m) => ({
      default: m.SubnetCalculator,
    })),
  "har-viewer": () =>
    import("@/components/tools/har-viewer").then((m) => ({
      default: m.HarViewer,
    })),
  "source-map-decoder": () =>
    import("@/components/tools/source-map-decoder").then((m) => ({
      default: m.SourceMapDecoder,
    })),
  "json-repair": () =>
    import("@/components/tools/json-repair").then((m) => ({
      default: m.JsonRepairTool,
    })),
  "json-schema-validator": () =>
    import("@/components/tools/json-schema-validator").then((m) => ({
      default: m.JsonSchemaValidator,
    })),
  "table-converter": () =>
    import("@/components/tools/table-converter").then((m) => ({
      default: m.TableConverter,
    })),
  "zip-explorer": () =>
    import("@/components/tools/zip-explorer").then((m) => ({
      default: m.ZipExplorer,
    })),
  "images-to-pdf": () =>
    import("@/components/tools/images-to-pdf").then((m) => ({
      default: m.ImagesToPdf,
    })),
  "pdf-to-images": () =>
    import("@/components/tools/pdf-to-images").then((m) => ({
      default: m.PdfToImages,
    })),
  "redirect-generator": () =>
    import("@/components/tools/redirect-generator").then((m) => ({
      default: m.RedirectGenerator,
    })),
  "calendar-event-generator": () =>
    import("@/components/tools/calendar-event-generator").then((m) => ({
      default: m.CalendarEventGenerator,
    })),
  "photo-editor": () =>
    import("@/components/tools/photo-editor").then((m) => ({
      default: m.PhotoEditor,
    })),
  "image-watermark": () =>
    import("@/components/tools/image-watermark").then((m) => ({
      default: m.ImageWatermark,
    })),
  "photo-collage": () =>
    import("@/components/tools/photo-collage").then((m) => ({
      default: m.PhotoCollage,
    })),
  "image-splitter": () =>
    import("@/components/tools/image-splitter").then((m) => ({
      default: m.ImageSplitter,
    })),
  "passport-photo": () =>
    import("@/components/tools/passport-photo").then((m) => ({
      default: m.PassportPhoto,
    })),
}

const TOOL_COMPONENTS: Record<string, React.ComponentType> = Object.fromEntries(
  Object.entries(TOOL_LOADERS).map(([id, loader]) => [
    id,
    dynamic(loader, { loading: ToolLoadingFallback }),
  ])
)

export function hasToolComponent(toolId: string): boolean {
  return Object.hasOwn(TOOL_COMPONENTS, toolId)
}

export function DynamicTool({ toolId }: { toolId: string }) {
  if (!hasToolComponent(toolId)) notFound()
  return React.createElement(TOOL_COMPONENTS[toolId])
}
