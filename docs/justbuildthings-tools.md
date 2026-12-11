# Easy-to-Build Client-Side Tools from justbuildthings.com

Catalog of tools discovered across all **1,303 URLs** in [justbuildthings.com/sitemap.xml](https://justbuildthings.com/sitemap.xml), cross-checked against DevKit's existing tools and filtered for high-priority, deterministic **100% client-side** utilities (excluding browser games, music tools, low-priority quizzes/novelty tools, and cloud LLM/diffusion/multimodal AI wrappers).

---

## Breakdown of All 1,303 URLs on justbuildthings.com

| Category / Bucket | Sitemap URLs | Buildability & Action |
| --- | ---: | --- |
| Cloud LLM character chatbots (`/ai-chat/*`) | 266 | Requires cloud LLM API |
| Blog posts, FAQs, AI News & `/tag/*` pages | 186 | Content/navigation pages, not tools |
| Cloud diffusion presets (`/ai-image-generator/*`) | 148 | Requires cloud image-gen models |
| AI video generation & analysis (`/ai-video-*`) | 119 | Requires cloud multimodal video AI |
| Cloud LLM copywriting templates (`/ai-writer/*`) | 95 | Requires generative LLM API |
| AI image analysis (`/ai-image-analysis/*`) | 127 | Mostly cloud vision AI; **4 deterministic Canvas/binary tools extracted (Batch 5)** |
| AI audio & music analyzers (`/ai-audio-analysis/*`) | 84 | Cloud audio AI / excluded music tools |
| Music generators & trainers (excl. built tuner/metronome) | 72 | Excluded per music filter |
| Standalone non-game/non-music top-level tools | 48 | **25 already in DevKit + 20 in Batches 1–3** (`speech-to-text` Chromium/Safari only) |
| Personality & self-assessment quizzes (`/online-tests/*`) | 45 | Excluded (low priority) |
| Text analysis & NLP tools (`/ai-text-analysis/*`) | 43 | **3 already in DevKit + 10 deterministic NLP/SEO/proofreading tools (Batch 4)** |
| Non-tool hubs, marketing & legal | 29 | Navigation/legal pages |
| PDF analysis tools (`/ai-pdf-analysis/*`) | 29 | Mostly cloud LLM prompts; **1 deterministic PDF/entity inspector (Batch 5)** |
| Browser mini-games (`/2048`, `/tetris`, `/minesweeper`, etc.) | 9 | Excluded per games filter |
| Top-level cloud LLM apps (`vibe-coder`, flashcard/quiz gen) | 3 | Requires cloud LLM API |
| **Total** | **1,303** | **35 new client-side tools total (20 done + 15 in Batches 4–5)** |

---

## Already Implemented in DevKit (No Duplicate Needed)

| justbuildthings.com Route | Existing DevKit Tool (`id`) |
| --- | --- |
| `/base64-encoder-decoder` | `base64` |
| `/code-beautifier` | `code-beautifier` |
| `/code-minifier` | `code-beautifier`, `minify-css`, `minify-javascript`, `html-minifier`, `json-minifier` |
| `/color-contrast-checker` | `color-contrast-checker` |
| `/color-palette-generator` | `color-picker-palette-generator` |
| `/convert-to-jpg` | `image-converter` |
| `/cryptography-tool` | `data-encrypt-decrypt`, `hash-generator`, `hmac-generator`, `bcrypt-generator`, `pgp-key-generator` |
| `/epoch-timestamp` | `timestamp-converter` |
| `/font-pairing-generator` | `font-pairing-suggestions`, `font-pair-previewer` |
| `/image-compressor` | `image-compressor` |
| `/json-formatter-validator` | `json-formatter`, `json-validator` |
| `/lorem-ipsum-generator` | `lorem-generator` |
| `/markdown-editor-preview` | `markdown`, `markdown-to-html-previewer` |
| `/password-generator` | `password-generator` |
| `/pomodoro-timer` | `pomodoro-timer` |
| `/qr-code-generator` | `qr-generator` |
| `/responsive-testing-tool` | `responsive-testing` |
| `/rgb-to-hex-converter` | `rgb-to-hex-converter`, `hex-to-rgb-converter` |
| `/seo-checker` | `seo-checker` |
| `/svg-converter` | `svg-css-converter`, `svg-to-react-component`, `text-to-svg-converter` |
| `/text-case-converter` | `text-case-converter` |
| `/unit-converter` | `unit-converter` |
| `/url-encoder-decoder` | `url-encoder`, `url-parser` |
| `/uuid-generator` | `uuid-generator` |
| `/word-count-tool` | `word-character-counter` |
| `/ai-text-analysis/reading-time` | `reading-time-estimator` |
| `/ai-text-analysis/sentiment-analysis` | `ai-sentiment-analyzer` |
| `/ai-text-analysis/text-summarizer` | `ai-text-summarizer` |

---

## Implemented High-Priority Client-Side Tools (Batches 1–3)

### Batch 1 — Image & Design Tools
- [x] `image-resizer` — **Image Resizer** (`/image-resizer`, Image Tools): Resize images by exact px or percentage with aspect-ratio lock, social/device presets, and PNG/JPEG/WebP download.
- [x] `image-rotator` — **Image Rotator & Flipper** (`/image-rotator`, Image Tools): Rotate images by 90°/180°/270° or custom angle, flip horizontally/vertically, and download.
- [x] `image-to-gif` — **Image to GIF Converter** (`/image-to-gif`, Image Tools): Pure-TS GIF89a LZW encoder combining multiple uploaded images into an animated GIF with FPS and loop controls.
- [x] `logo-generator` — **Logo & SVG Badge Maker** (`/logo-generator`, Design Tools): Customizable geometric SVG logo/mark builder with shapes, gradients, typography, and SVG/PNG download.
- [x] `pixel-art-creator` — **Pixel Art Creator** (`/pixel-art-creator`, Design Tools): Interactive pixel canvas (8×8 / 16×16 / 32×32) with draw, erase, flood-fill, eyedropper, mirror mode, and PNG/SVG export.

### Batch 2 — UI Calculators, PDF & Finance Calculators
- [x] `golden-ratio-calculator` — **Golden Ratio Calculator** (`/golden-ratio-calculator`, UI Calculators): φ (`1.618`) proportion calculator, modular typography & spacing scale, and CSS custom property export.
- [x] `pdf-merger` — **PDF Merger** (`/pdf-merger`, PDF Tools): Upload and reorder multiple PDFs and merge pages locally via `pdfjs-dist` + `jspdf`.
- [x] `pdf-splitter` — **PDF Splitter** (`/pdf-splitter`, PDF Tools): Inspect uploaded PDF pages and extract/download custom page ranges or individual pages locally.
- [x] `compound-interest-calculator` — **Compound Interest Calculator** (`/compound-interest-calculator`, Math Tools): Principal, recurring contributions, interest rate, compounding frequency, SVG growth curve, and annual schedule.
- [x] `savings-goal-calculator` — **Savings Goal Calculator** (`/savings-goal-calculator`, Math Tools): Calculate required monthly savings or time-to-target with interest breakdown.
- [x] `tip-bill-splitter` — **Tip & Bill Splitter** (`/tip-calculator` + `/bill-splitter`, Math Tools): Tip presets, tax calculation, per-person split, and rounding options.

### Batch 3 — Productivity, Randomizers & Math
- [x] `countdown-timer` — **Countdown Timer & Stopwatch** (`/countdown-timer`, Productivity Tools): Preset/custom countdown timer with Web Audio chime plus lap-tracking stopwatch.
- [x] `invoice-generator` — **Invoice Generator** (`/invoice-generator`, Productivity Tools): Line-item invoice builder with tax/discount math, multi-currency formatting, live preview, and PDF export via `jspdf`.
- [x] `text-to-speech` — **Text to Speech** (`/text-to-speech`, Productivity Tools): Browser `speechSynthesis` reader with voice selection, rate, pitch, and volume controls.
- [x] `spin-the-wheel` — **Spin the Wheel** (`/spin-the-wheel`, Productivity Tools): CSPRNG (`crypto.getRandomValues`) SVG decision wheel with custom entries and winner log.
- [x] `dice-coin-roller` — **Dice & Coin Roller** (`/dice-roller` + `/coin-flip-simulator`, Productivity Tools): CSPRNG polyhedral dice (`d4`–`d100`) and coin-flip simulator with summary stats.
- [x] `metronome` — **Metronome** (`/metronome`, Productivity Tools): Web Audio lookahead scheduler (`30–280` BPM), tap tempo, time signatures, and accented downbeat.
- [x] `guitar-tuner` — **Guitar & Instrument Tuner** (`/guitar-tuner`, Productivity Tools): Web Audio reference strings plus optional microphone autocorrelation pitch detection.
- [x] `fourier-transform-visualizer` — **Fourier Transform Visualizer** (`/fourier-transform-visualizer`, Math Tools): Multi-harmonic waveform synthesizer and real-time DFT magnitude spectrum SVG graph.
- [x] `game-of-life` — **Game of Life Simulator** (`/game-of-life-simulator`, Math Tools): Conway's Game of Life grid with Glider/Pulsar/Blinker/Gosper Gun presets, toroidal wrap toggle, and play/step controls.

---

## Wave 2 Queue — Deterministic NLP, SEO, Image & PDF Analyzers (Batches 4–5)

### Batch 4 — Text, Readability, SEO & Proofreading Analyzers (10 tools)
- [x] `readability-score` — **Readability & Complexity Analyzer** (`/ai-text-analysis/readability-score`, `/text-complexity`, `/esl-complexity`, Text Tools): Flesch Reading Ease, Flesch-Kincaid Grade, Gunning Fog, SMOG, Coleman-Liau, ARI, CEFR band, Type-Token Ratio, and difficult-sentence highlights.
- [x] `keyword-density` — **Keyword Density & N-Gram Analyzer** (`/ai-text-analysis/keyword-density`, SEO Tools): 1-gram, 2-gram, and 3-gram frequency & TF% tables with stopword filtering, target keyword check, and CSV/JSON export.
- [x] `headline-analyzer` — **Headline & SERP Title Analyzer** (`/ai-text-analysis/headline-analyzer`, SEO Tools): Word count, Google 600px SERP truncation preview, power/emotional/urgency/number/question signals, and readability score.
- [x] `passive-voice-detector` — **Passive Voice Detector** (`/ai-text-analysis/passive-voice-detector`, Text Tools): Auxiliary + irregular/regular past participle matcher with highlighted sentences, passive ratio %, and active rewrite guidance.
- [x] `plain-language-checker` — **Plain Language & Buzzword Checker** (`/ai-text-analysis/plain-language`, `/buzzword-detector`, `/redundancy-detector`, `/filler-word-detector`, `/weak-word-replacer`, Text Tools): Detects jargon/buzzwords, pleonasms, filler hedges, and nominalizations with one-click plain-English swaps.
- [x] `repetitive-word-detector` — **Repetitive Word & Echo Detector** (`/ai-text-analysis/repetitive-word-detector`, Text Tools): Flags immediate doubles, proximity word echoes within a configurable word window, and consecutive sentence-opener repeats.
- [x] `sentence-variety-analyzer` — **Sentence Variety & Flow Analyzer** (`/ai-text-analysis/sentence-variety-analyzer`, `/transition-flow-analyzer`, Text Tools): Sentence length rhythm SVG bar chart, std-dev cadence metrics, opener diversity, and discourse transition coverage.
- [x] `typo-grammar-checker` — **Typo & Consistency Proofreader** (`/ai-text-analysis/typo-grammar-checker`, `/grammar-style-checker`, Text Tools): Detects doubled words, common misspellings, `a`/`an` mismatches, mixed US/UK spellings, spacing/bracket issues, and offers one-click fixes.
- [x] `text-accessibility-checker` — **Text Accessibility Checker** (`/ai-text-analysis/accessibility-checker`, Text Tools): Audits WCAG AAA reading level target, ALL-CAPS blocks, ambiguous link phrases, unexpanded acronyms, screen-reader emoji runs, and inclusive language hints.
- [x] `text-stylometry-analyzer` — **Tone & Stylometry Analyzer** (`/ai-text-analysis/ai-human-detector`, `/tone-detector`, AI Client-side Tools): Transparent statistical stylometry metrics (burstiness, Type-Token Ratio, hapax legomena %, formality/assertiveness/hedging tone axes, cliché density).

### Batch 5 — Deterministic Image & PDF Diagnostics (5 tools)
- [x] `image-color-palette` — **Image Color Palette Extractor** (`/ai-image-analysis/color-palette`, `/color-harmony`, Image Tools): Canvas pixel quantization extracting dominant swatches with pixel %, HEX/RGB/HSL, WCAG contrast matrix, and CSS/JSON export.
- [x] `image-inspector` — **Image Metadata & EXIF Inspector** (`/ai-image-analysis/technical-details`, `/resolution-analysis`, Image Tools): Parses JPEG APP1 EXIF/TIFF IFD tags & PNG chunks (`IHDR`, `pHYs`, `tEXt`, `iCCP`), dimensions, alpha flag, RGB luminance histogram SVG, and DPI print sizes.
- [x] `image-sharpness-noise-analyzer` — **Image Blur & Exposure Analyzer** (`/ai-image-analysis/blur-detection`, `/noise-analysis`, Image Tools): Discrete Laplacian sharpness score, residual noise estimate, shadow/highlight clipping telemetry, and edge-intensity heatmap Canvas.
- [x] `image-redactor` — **Image Redactor & EXIF Stripper** (`/ai-image-analysis/image-anonymization`, Image Tools): Draw blur, pixelate, or blackout redaction regions onto screenshots/photos and export clean metadata-free PNG/JPEG/WebP.
- [x] `pdf-inspector` — **PDF Document & Metadata Inspector** (`/ai-pdf-analysis/document-analyzer`, `/key-terminology-extractor`, `/invoice-data-extractor`, PDF Tools): Extracts PDF metadata, per-page text, emails, URLs, dates, currency amounts, and top TF-IDF terms locally via `pdfjs-dist`.
