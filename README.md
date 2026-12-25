<div align="center">

<img src="./src/app/icon.svg" alt="" width="96" height="96">

# DevKit

251 small tools for code, data, images and PDFs that run in your browser.<br>
Paste something in and copy the result out. You do not need an account.

[Open DevKit](https://devkit.kiron.dev) · [All tools](https://devkit.kiron.dev/tools) · [Report a bug](https://github.com/kiron0/devkit/issues)

<a href="https://devkit.kiron.dev/tools"><img src="./docs/workbench.webp" alt="The DevKit workbench with a search box, 23 categories and the first developer tools" width="800"></a>

</div>

## Find a tool by typing

Press `⌘K` on macOS or `Ctrl+K` on Windows and Linux, on any page. Type what you need and press Enter.

<img src="./docs/search.webp" alt="Searching for photo lists five tools, such as Photo Editor and Passport Photo Maker" width="800">

## Make photos smaller, not worse

Drop your images into the Image Compressor. It compares each one with its original and keeps the smallest file that still looks the same. Drag a slider to see the difference.

<img src="./docs/compress.webp" alt="Three images compressed, with the space saved for each one" width="800">

## Turn a cURL command into code

Copy a request as cURL from your browser's DevTools and paste it. You get the same request as fetch, Axios, Python, Go, PHP or raw HTTP, ready to copy or download.

<img src="./docs/curl.webp" alt="A cURL command on the left and the same request as JavaScript fetch on the right" width="800">

## And the rest

| | |
| --- | --- |
| **Code** | Format JSON, JavaScript, HTML, CSS, XML and SQL, minify code, and compare two versions side by side |
| **Data** | Repair broken JSON, convert JSON to and from YAML, TOML and CSV, and turn it into TypeScript, Zod, Go or Python |
| **Debugging** | Test a regular expression, read a JWT, a HAR file, a source map or an email header, and plan a subnet |
| **Security** | Hashes, HMAC, bcrypt, one-time codes, key pairs, PGP keys, certificates, CSP and SPF records |
| **Text** | Change case, sort lines, edit Markdown, check readability and inspect Unicode |
| **Color and CSS** | Palettes, contrast checks, gradients, shadows, layouts, easing curves and `clip-path` shapes |
| **Images** | Convert 15 formats, such as HEIC, WebP, AVIF, SVG and PSD, at full quality. Resize, crop, edit, watermark, split and join photos, or make passport photos |
| **Icons and fonts** | Make favicons, app icons and GIFs, and inspect, compare or subset fonts |
| **PDF and files** | Merge, split, compare and inspect PDFs, turn pages into images and back, and open ZIP files |
| **SEO** | Meta tags, `robots.txt`, sitemaps, redirects, headlines and alt text |
| **Everyday** | Convert units and time zones, calculate loans, and make invoices, QR codes, barcodes and calendar events |

DevKit follows your light or dark theme, and you can switch it yourself.

## What leaves your browser

The tools work on your device. The text and files you add stay there until you share them yourself, for example with a Google Calendar link. Two tools are different:

- **Meta Tag Checker** sends the address you enter to the DevKit server, which reads that page for you.
- **Text to Speech** uses the voices of your browser, and some browsers create those online.

The website counts visits with Vercel Web Analytics.

## Work on it

You need [Bun](https://bun.sh) and [Node.js](https://nodejs.org) 24.15 or newer.

```bash
git clone https://github.com/kiron0/devkit.git
cd devkit
bun install
bun dev
```

Then open `http://localhost:3000`. There is nothing to configure.

| Command | What it does |
| --- | --- |
| `bun run test` | Runs the tests. Plain `bun test` starts a different test runner and fails |
| `bun run typecheck` | Checks types |
| `bun run lint` | Checks the code with ESLint |
| `bun run format` | Formats the code with Prettier |
| `bun run build` | Builds the site |
| `bun run icons` | Draws the favicons and app icons again from `src/app/icon.svg` |

### Add a tool

Create the component in `src/components/tools/<id>/index.tsx` and keep its logic in `src/lib/tools`. Then add the same `<id>` to three files:

| File | What to add |
| --- | --- |
| `src/utils/tools.ts` | Title, description, category and path |
| `src/utils/tool-components.tsx` | The import that loads the component |
| `src/components/icons/tool-icons.tsx` | An icon. Without one, the tool shows the icon of its category |

[MIT license](LICENSE)
