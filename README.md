# DevKit

Browser-based developer workbench with **202 utilities across 23 categories**. Every tool executes locally in the browser using Web APIs (`crypto`, Canvas 2D, Web Audio, Web Speech, `FileReader`), TypeScript parsers, and client libraries—no accounts, telemetry, or remote file uploads required.

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-16a34a?style=flat-square)](https://github.com/kiron0/devkit/blob/main/LICENSE)

---

## Tool Coverage

| Domain | Highlights |
| --- | --- |
| **Developer & Debug** | UUID/ULID generators & decoders, JWT debugger, Regex tester, Cron calculator, Chmod calculator, Faker dataset builder, Git command builder, User-Agent/URL/Query parsers, Device/IP inspector |
| **Code & Data** | Formatters & minifiers (JSON, JS, TS, HTML, CSS, SCSS, LESS, XML, SQL, GraphQL, ERB, HAML), JSON→TypeScript, JSON/CSV/YAML/PHP converters, Table & size explorers, Diff viewer |
| **Text, Readability & SEO** | Readability & CEFR scoring (Flesch-Kincaid, SMOG, Fog, ARI), Keyword & N-gram density, SERP headline analyzer, Passive voice / plain-language / typo / accessibility checkers, Markdown editor, Meta/Alt/Broken-link/HTML-tag audits |
| **Color & Design** | Palette generator, Image palette extractor, Contrast (WCAG AA/AAA), Colorblindness simulator, Color harmonies, CSS Layout/Shadow/Animation/Triangle/Glassmorphism generators, Logo/SVG maker, Pixel art editor |
| **Image, Font & PDF** | Image compressor, resizer, rotator, animated GIF89a encoder, EXIF/PNG inspector, Laplacian sharpness analyzer, Canvas redactor, Font preview/subset/glyph tools, PDF merger, splitter, comparator, HTML↔PDF, PDF entity inspector |
| **Security & Encoding** | Bcrypt, HMAC, Hash suite, PGP key generator, BIP39 passphrase, Web Crypto AES-GCM encrypt/decrypt, Basic Auth, Base64/Base58/URL/HTML Entities/Morse/ROT13 |
| **Math & Productivity** | Unit/temperature/weight/angle/time/CSS calculators, Golden ratio, Compound interest, Savings goal, Tip splitter, Invoice PDF builder, Countdown timer, Metronome, Tuner, Text-to-Speech, DFT visualizer, Game of Life |

> One optional server route (`/api/seo-checker`) fetches external HTML `<head>` metadata for the Meta Tag Checker with private-IP/SSRF DNS blocking and protocol checks.

---

## Quick Start

```bash
git clone https://github.com/kiron0/devkit.git
cd devkit
bun install
bun dev
```

Open `http://localhost:3000` (or `http://localhost:3000/tools`).

---

## Scripts

| Command | Action |
| --- | --- |
| `bun dev` | Start Next.js development server |
| `bun run typecheck` | Run TypeScript compiler (`tsc --noEmit`) |
| `bun run lint` | Run ESLint across the repository (`eslint .`) |
| `bun run test` | Run Vitest unit and component suite (`vitest run`) |
| `bunx next build --webpack` | Build production static routes and server bundle |
| `bun run format` | Format source files with Prettier |

---

## Project Structure

```text
src/
├── app/                   Next.js App Router pages and /api/seo-checker route
├── components/
│   ├── common/            Shared ToolLayout, ToolControls, CommandMenu, CopyButton
│   ├── icons/             SVG tool and UI icon set
│   ├── tools/             202 dynamic client-side tool views
│   ├── tools-layout/      Sidebar workbench shell and breadcrumb navigation
│   └── ui/                shadcn/ui primitives (Button, Card, Input, Slider, ColorPicker, Select)
├── lib/tools/             Pure TypeScript engines (codecs, parsers, DSP, PDF, finance, NLP)
└── utils/
    ├── tools.ts           Tool metadata catalog (202 entries, 23 categories)
    └── tool-components.tsx Dynamic component registry mapped by tool id
tests/                     Vitest + Testing Library unit, component, and route specs
docs/                      justbuildthings.com parity matrix and implementation checklist
```

---

## Contributing

1. Fork the repository and create a topic branch from `main`.
2. Register new utilities cleanly across `src/utils/tools.ts`, `src/utils/tool-components.tsx`, `src/components/tools/<tool-id>/index.tsx`, and `tests/components/tools/<tool-id>.test.tsx`.
3. Keep tool logic deterministic and local-first where feasible, using shadcn/ui primitives from `src/components/ui/`.
4. Verify zero errors across `bun run typecheck`, `bun run lint`, and `bun run test` before opening a pull request.

---

## License

Released under the [MIT License](https://github.com/kiron0/devkit/blob/main/LICENSE).
