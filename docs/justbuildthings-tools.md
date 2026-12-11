# Easy-to-Build Client-Side Tools from justbuildthings.com

Catalog of standalone, non-AI-API utilities discovered on [justbuildthings.com](https://justbuildthings.com/) (`sitemap.xml` + category pages), cross-checked against DevKit's existing 167 tools.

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

---

## Easy Client-Side Tools to Implement (Implementation Queue)

All tools below run **100% client-side** with zero backend dependencies using existing browser APIs (Canvas, SVG, Web Audio, Web Speech, Web Crypto) and already-installed packages (`pdfjs-dist`, `jspdf`).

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

### Batch 3 — Productivity, Audio, Randomizers & Interactive Math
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

## Remaining Reference Tools (Lower Priority / Games & Music Theory)

For future expansion if desired:
- **Browser Mini-Games**: `2048`, `brick-breaker`, `minesweeper`, `pong`, `rock-paper-scissors`, `snake-game`, `tetris`, `tic-tac-toe`, `magic-8-ball`
- **Music Theory Trainers & Radio**: `chord-progression-generator`, `drum-machine`, `interval-trainer`, `midi-generator`, `music-scale-practice-tool`, `perfect-pitch-trainer`, `radio`
- **Voice Dictation**: `speech-to-text` (browser `SpeechRecognition` API, Chromium/Safari dependent)
