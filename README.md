# Sugat Bhattarai | Portfolio

**Five flagship projects and five archive builds, with collapsed case studies and measured outcomes. Hand-built HTML, CSS and JavaScript.**

[![Stack: HTML, CSS and JavaScript](https://img.shields.io/badge/stack-HTML%20%C2%B7%20CSS%20%C2%B7%20JS-0e0d0b)](https://developer.mozilla.org/docs/Web)
[![No build step](https://img.shields.io/badge/build%20step-none-0e0d0b)](#run-it)
[![Hosted on GitHub Pages](https://img.shields.io/badge/hosted%20on-GitHub%20Pages-0e0d0b?logo=githubpages&logoColor=f4efe3)](https://parrot-tries.github.io/)

[Live site](https://parrot-tries.github.io/) · [Résumé](https://parrot-tries.github.io/resume.html) · [Work](https://parrot-tries.github.io/#work) · [Guestbook](https://parrot-tries.github.io/#guestbook)

One static page, a monochrome poster in black, white and cream, plus a
printable résumé page. No framework, no build step. Plain HTML, CSS and
JavaScript, with a Worker for the guestbook. Neither version has a map, globe
or province section.

![Portfolio share card: black poster with cream Fraunces type](og.png)

## Status and links

- **Live:** <https://parrot-tries.github.io/> (GitHub Pages)
- **Custom domains:** `sugat.is-a.dev` (is-a-dev/register PR #66077) and `sugat.is-a.bot` (free-domains/is-a.bot PR #1076) are both merged and their CNAME records point at `parrot-tries.github.io`. The GitHub Pages custom-domain binding and `CNAME` file are not attached yet, so both domains return 404 until that step is done.
- **Short links:** <https://is.gd/sugatbhattarai> lands on the portfolio. <https://is.gd/sugat> still targets the older Freebuff deployment.

GitHub Pages serves the files at `https://parrot-tries.github.io/`; canonical,
Open Graph, JSON-LD and `sitemap.xml` all point there until a custom domain is
attached. The guestbook API runs on the Freebuff Worker, and the Pages
client calls it cross-origin (`guestbook.js`), so `worker.js` allows
`https://sugat.is-a.dev`, `https://sugat.is-a.bot`,
`https://parrot-tries.github.io` and its own host, and answers `OPTIONS`.

## Stack

- **Markup and styling:** hand-written HTML and CSS, one design-system stylesheet (`styles.css`) with colour tokens and theme flips, plus `page.css` for the résumé, legal and utility pages. No preprocessor, no utility framework, no build step.
- **Typography:** self-hosted Fraunces variable font (normal and italic) for display, numerals, clocks and the wordmark; system sans and mono for body copy and labels. No third-party font requests.
- **Interaction:** plain JavaScript modules. `app.js` handles the NPT clocks, the live performance readout, copy buttons and the full-screen mobile menu. `guestbook.js` is the guestbook client. `velokit-updater.js` reads the public GitHub Releases API for the VeloKit repository, compares the latest release with the installed build and falls back to the bundled release record when GitHub is unreachable.
- **Aether:** local-first codebase intelligence for senior engineers and consultants, in Rust with SQLite, FTS5 and tree-sitter extractors for Rust, TypeScript/TSX and Python. Phase 1 ships `config`, `index`, `search` and `status` with human and JSON output, incremental indexing and one transaction per repository, with no network code in the core. Free and open source under Apache-2.0.
- **VeloKit:** an open-source drum-learning rhythm game and practice studio for the browser and Windows desktop, in Rust, WebAssembly, TypeScript, ONNX and Electron. The app opens on a beginner Start here page with four Pick a groove cards, plays in Strum view (one timestamped lane, named chord blocks, a Coach bar that names the next move, one Space key that starts and strums), ships a bundled recorded acoustic drum kit and a timestamped per-part Song map with per-drum step grids, folds secondary controls behind More controls, and starts fresh playback with a four-beat count-in. Auto-chart runs the Dettato drum-kit ONNX model locally over the full song through ONNX Runtime Web (50 fps raw timing, kick / snare / hats / toms / crash / ride) with per-window resampling and up to 4 WASM threads on desktop so 4–5 minute songs finish reliably, writes the estimated tempo and downbeat grid origin into imported charts so Play's bar lines, count-in and metronome line up with the recording, with the Rust core's spectral-flux detector and a TypeScript mirror as fallbacks; saved flux charts are rebuilt from cached audio, and the desktop server keeps a stable localhost port so saved charts and audio survive restarts. Its Rust domain core (`crates/velokit-core`) owns the Chart v1 contract, timing and judging math, song map, storage migrations, MIDI import and the auto-chart pipeline, pinned to the TypeScript parity oracle by generated fixtures in `tools/parity/`; `crates/velokit-dsp` is the WASM boundary, and the auto-chart worker and `/play` MIDI import prefer it with TypeScript fallbacks. The Work card links the Windows installer, source, release notes and the updater ledger; the landing page lives in the `velokit/` project folder.
- **Guestbook API:** `worker.js` serves the static files, answers `/api/guestbook`, runs moderation calls, adds security headers and stores notes in a D1 database (binding `DB`).
- **Discoverability:** JSON-LD (`WebSite`, `ProfilePage`, `Person`, `OfferCatalog`, `ItemList`), Open Graph and Twitter cards, `sitemap.xml`, `robots.txt` and an IndexNow ping script.
- **Desktop shell:** AmbientVellum pairs a Tauri v2 core in Rust with a React and TypeScript front end in WebView2 across eight typed IPC commands and two events.
- **Hosting:** GitHub Pages serves the static files as-is (`.nojekyll`); the Worker API runs on its own host and allows the Pages origin plus both custom domains.

## Contents

- [Stack](#stack) · [Projects](#projects) · [Design rules](#design-rules) · [Accessibility](#accessibility) · [Files](#files) · [Change the content](#change-the-content) · [Run it](#run-it) · [Checks](#checks)
- [Search engines and IndexNow](#search-engines-and-indexnow) · [Guestbook and database](#guestbook-and-database) · [Headers](#headers) · [The page](#the-page) · [Demo pages](#demo-pages) · [Old links](#old-links)

## Projects

The Work section promotes five flagship projects, each with a collapsed case study and a measured outcome. The other five sit in a compact collapsible Archive / More work grid with title, one-line summary, year, primary tag and links:

| # | Project | Source | Live / case study |
| --- | --- | --- | --- |
| 01 | VeloKit | [Parrot-tries/velokit](https://github.com/Parrot-tries/velokit) | [Download](https://github.com/Parrot-tries/velokit/releases/latest/download/VeloKit-Setup.exe) ? [Release notes](https://github.com/Parrot-tries/velokit/releases/tag/v1.7.0) ? [Case study](https://parrot-tries.github.io/#project-velokit) |
| 02 | Aether | [Parrot-tries/aether](https://github.com/Parrot-tries/aether) | [Site](https://parrot-tries.github.io/aether/) ? [Case study](https://parrot-tries.github.io/#project-aether) |
| 03 | Scriptguard | [Parrot-tries/scriptguard](https://github.com/Parrot-tries/scriptguard) | [Case study](https://parrot-tries.github.io/#project-scriptguard) |
| 04 | Echo Forge | [Parrot-tries/echoforge](https://github.com/Parrot-tries/echoforge) | [Site](https://parrot-tries.github.io/echoforge/) ? [Case study](https://parrot-tries.github.io/#project-echoforge) |
| 05 | Trace Zero | [Parrot-tries/tracezero](https://github.com/Parrot-tries/tracezero) | [Site](https://parrot-tries.github.io/tracezero/) ? [Case study](https://parrot-tries.github.io/#project-tracezero) |
| A1 | Ghostcheck (archive) | [Parrot-tries/ghostcheck](https://github.com/Parrot-tries/ghostcheck) | [Site](https://parrot-tries.github.io/ghostcheck/) |
| A2 | Lore (archive) | [Parrot-tries/lore](https://github.com/Parrot-tries/lore) | [Site](https://parrot-tries.github.io/lore/) |
| A3 | AmbientVellum (archive) | [Parrot-tries/ambientvellum](https://github.com/Parrot-tries/ambientvellum) | [Site](https://github.com/Parrot-tries/ambientvellum) |
| A4 | Signal (archive) | [Parrot-tries/signal-internet-discovery](https://github.com/Parrot-tries/signal-internet-discovery) | [Site](https://parrot-tries.github.io/signal-internet-discovery/) |
| A5 | Round log (archive) | [demos/game-stats.html](demos/game-stats.html) | [Demo](https://parrot-tries.github.io/demos/game-stats.html) |

### Measured outcomes

Every Work card ends with a "Measured" strip. Each figure is a shipped count or test result taken from the project's own repository:

| Project | Measured outcome |
| --- | --- |
| Echo Forge | 91 tests · 5 crates · 2 migrations · 0 telemetry |
| Trace Zero | 84 tests in 11 files · 15 actions · 5 + 2 journeys · 2 / 2 workflows |
| Signal | 24 signals · 6 territories · 5 classes · 29 QA checks |
| Ghostcheck | 10 rules · 4 severities · 52 tests in 8 files · 0 model calls |
| Scriptguard | 9 checks · 270 tests · Devanagari shaping · 0 OCR |
| Lore | 254 tests · 88% coverage · 5 mechanics · 0 network code |
| Round log | 28 KB · 20 rounds · 3 metrics · 0 chart libraries |
| AmbientVellum | 9 Rust tests · 8 IPC commands · 3 windows · 4.4 MiB release binary |
| VeloKit | 57 Rust tests · 121 TypeScript tests · 7 desktop tests · 20 Playwright checks · 0 uploads |
| Aether | 3 crates · 71 tests · 3 languages · 0 network code |

## Design rules

- Flat tones only. No colour ramps or blends, no colour hues.
- Monochrome palette: cream `#f4efe3`, near-white card `#fbf8f1`, cream shades
  `#e9e2d3` and `#ded6c4`, black `#0e0d0b`, white `#ffffff`, warm stone
  `#6e685d` and `#b9b1a0`, body ink `#3b3833`, muted `#625e57`, faint `#8a857b`.
  Every other tone is black or cream at reduced opacity.
- Project covers are WebP captures displayed in grayscale (`filter: grayscale(1)
  contrast(1.04)`), so the Work mosaic stays inside the monochrome palette.
- Colour-blocked sections flip a token set instead of adding new rules:
  `.theme-night` (black, used on the hero), `.theme-ink` (black, used on the
  readout, updater, contact and footer) and `.band` (white hire band). The
  readout band sits on the black hero with a cream top rule.
- Poster typography: self-hosted Fraunces (variable, weight 600 to 900, normal
  and italic) for headings, numerals, clocks and the wordmark; system sans for
  body copy; system mono for labels. Headings balance their lines and paragraphs
  use `text-wrap: pretty` where the browser supports it.
- Section kickers are plain words with an accent square. A tick-marked ruler
  (SVG mask, solid colour) sits under every section head.
- No pill shapes. Buttons, chips and cards use a 2px radius.
- No emoji icons. Weather and UI glyphs are inline SVG; the hero emblem is an
  inline SVG roundel with a cream sun, black peaks and cream snow caps.
- No fake reviews, fake metrics or customer counters. The hero readout is
  measured in the visitor's own browser from the Performance API, and every
  project outcome is a shipped count or size.
- No scroll-jacking, parallax or cursor effects.
- Motion is limited to short colour and border transitions on hover and focus,
  plus a 1.025 cover zoom on project hover. All of it is switched off under
  `prefers-reduced-motion`.
- No third-party font requests, no analytics, no cookies, no localStorage on
  the public pages.
- No em dashes in copy.

## Accessibility

- A skip link jumps to `<main>`. Navigation landmarks are labelled, and every section is tied to its heading with `aria-labelledby`.
- Native controls throughout: `<button>` and `aria-expanded` / `aria-controls` / `role="region"` for the five case-study toggles and the archive disclosure, `<details>` / `<summary>` for the mobile menu, and labelled inputs on the guestbook form. A `<noscript>` rule leaves every case study and the archive visible when JavaScript is off. The full-screen menu locks page scroll, closes on Escape and returns focus to its summary.
- `:focus-visible` outlines on links, buttons and fields; decorative separators, rulers and the emblem are `aria-hidden`.
- Motion is limited to short colour, border and 1.025 cover transitions; all of it is disabled under `prefers-reduced-motion`.
- `resume.html` ships its own print styles so the résumé prints cleanly from the browser.

## Files

```
index.html            the page: black hero + readout band, Work (five
                      flagship cards with collapsed case studies, the
                      collapsible archive and the VeloKit updater ledger),
                      Services, About, Now, white hire band, Stack,
                      Guestbook, black Contact, footer
resume.html           printable résumé built on page.css, with print styles
styles.css            the design system: tokens, colour themes, layout
page.css              shared shell for the résumé, legal and utility pages
config.js             runtime values for the scripts: person (name, email,
                      time zone, pitch), guestbook limits and the VeloKit
                      release channel (repo, API URL, installed version,
                      bundled fallback release)
app.js                NPT clocks, page readout, copy buttons, full-screen
                      mobile menu (scroll lock, Escape, outside click),
                      footer year
velokit-updater.js    VeloKit release ledger: fetches the public GitHub
                      Releases API, compares versions, renders up to three
                      releases and falls back to the bundled record offline
guestbook.js          guestbook form and wall
worker.js             serves files, runs /api/guestbook, adds headers
moderate.html         private page to hide, restore or delete notes
privacy.html          privacy policy
terms.html            terms of use
thank-you.html        post-message page (?from=guestbook|email|hire)
404.html              not-found page with old-link redirects
scripts/ping-indexnow.mjs  submits every sitemap URL to IndexNow after deploy
8527bf7b0f33c38e67b03a29bf13d091.txt  IndexNow key file (served from site root)
favicon.svg           SB serif mark, vector
favicon-32.png        32px fallback
favicon.ico           16px + 32px icon
apple-touch-icon.png  180px touch icon
og.png                1200x630 share card (black poster, cream type, Fraunces)
site.webmanifest      name, colours and icons
.nojekyll             tells GitHub Pages to serve the files as-is
robots.txt
sitemap.xml
images/               WebP captures (1280x800) of the live project pages, including
                      Aether, AmbientVellum and VeloKit, used as work covers
                      (lazy loaded, shown in grayscale)
fonts/                Fraunces variable woff2 faces (normal and italic), plus
                      the older Instrument Serif faces used by demos/
demos/weather.html    live weather demo (Open-Meteo)
demos/air.html        live CAMS air-quality page
demos/game-stats.html sample round log demo
vibe-coded/           earlier version of the portfolio: loader with hold-to-open
                      burst, star field, scroll-driven work reel, music player
                      (Reflections excerpt from "We were too close to the stars"
                      into Side Street) and its own copies of the old pages,
                      audio, fonts, images and demos. Linked as "Vibe-coded
                      version" from the hero button, header, mobile menu and
                      footer.
```

There is no `public/` folder and no `site-manifest.json`. Run the site from this
folder.

## Change the content

All readable page copy lives directly in `index.html` (and `resume.html`) so
search engines can index it without running JavaScript. Edit the markup there.

`config.js` only holds the values the scripts need:

- `person`: name, email, time zone and pitch.
- `guestbook`: heading, hint and length limits.
- `velokit`: repository, releases API URL, installed build version, the
  setup and portable download URLs and the bundled fallback release. When
  VeloKit publishes a new GitHub release, update `installedVersion` and
  `latestFallback`, the static updater values in `index.html` and the VeloKit
  card links so the no-JavaScript view matches.

When you change `styles.css`, `page.css` or a script, bump the `?v=YYYY-MM-DDx`
query on its `<link>` / `<script>` tags so browsers fetch the new file.
`index.html` also carries JSON-LD (`WebSite`, `ProfilePage`, `Person`,
`OfferCatalog`, `ItemList`) and Open Graph / Twitter tags in the head. Keep the
`dateModified` values current when you publish changes.

## Run it

Any static server works. From this folder:

```
python -m http.server 8000
```

Open http://localhost:8000. The guestbook shows an offline message because
there is no Worker on a plain static server; on the live site it talks to the
Worker API. The demo pages open from `demos/`, and the résumé is at
`/resume.html`.

With Wrangler, `wrangler pages dev .` serves the Worker and assets together.

## Checks

There is no build step and no test runner in the repository. Before pushing a change:

- Run `node --check` on each script: `config.js`, `app.js`, `velokit-updater.js`, `guestbook.js`, `worker.js`, and `vibe-coded/config.js`, `vibe-coded/app.js`.
- Open the page at 360, 768 and 1440 px: no horizontal scroll, no console errors, the mobile menu opens and closes with Escape, and every local link and `#anchor` resolves.
- Check the VeloKit updater twice: once online (GitHub API answers, status reads "Up to date" or "Update available") and once with `api.github.com` blocked (status reads "GitHub unreachable" and the bundled record stays visible).
- On a plain static server, confirm the guestbook shows its offline message; on the live site, confirm notes still load and save.
- Bump the `?v=` query on changed CSS or JS, keep the `dateModified` values in the JSON-LD current, and leave the copy free of em dashes.

## Search engines and IndexNow

`robots.txt` allows crawling and blocks `/api/`, `/moderate.html` and
`/moderate`. `sitemap.xml` lists the home page, the résumé, the three demos and
the legal pages.

After a deploy, tell Bing and the other IndexNow engines which URLs changed:

```
node scripts/ping-indexnow.mjs
```

Google does not take part in IndexNow; use Search Console for Google. The key
file `8527bf7b0f33c38e67b03a29bf13d091.txt` sits in the site root and must stay
deployed for the ping to be accepted.

## Guestbook and database

Notes live in a D1 database (binding `DB`). A new note is saved with
`approved = 1` and shows on the wall right away; the wall never sits empty
waiting for a key. `ensureSchema` creates the tables on the first request.

1. Add `MODERATE_KEY` as a secret (a long random value) to turn on the private page.
2. Add `IP_SALT` as a secret (any long random value). IP hashes are salted with it.
3. Open `/moderate`, paste the key, and load the notes.
4. Hide (with Undo), restore, or delete (confirmed, permanent).

Limits in the Worker: name up to 40 characters, note up to 140, five notes per
IP per hour (tracked with a salted SHA-256 hash of the IP), a hidden field for
bots, moderation calls capped at 30 per IP per hour, and all text is cleaned
before storage and escaped again before display.

## Headers

`worker.js` adds CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy` and `Permissions-Policy` to every response. The CSP is
self-only for scripts, styles, images and connections, with one connection
exception: `connect-src` also allows `https://api.github.com` so the VeloKit
updater can read the public release list. GitHub Pages itself does not send
this header; it applies only where the Worker serves the site.

## The page

The page scrolls natively, with no snap points and no wheel interception. It is
built as a stack of solid tone blocks: black hero, black contact and footer,
white hire band, and warm cream sections between them. Neither this page nor
`vibe-coded/` has a Map, globe or province section.

- Header: black bar with a cream SB monogram, sentence-case links (Work,
  Services, About, Stack, Résumé, Vibe-coded version) and a cream Contact
  button. Guestbook stays linked from the footer. Below 980px the header
  collapses to a `<details>` button that opens a full-screen black overlay menu
  with numbered Fraunces links (01 Work to 07 Contact). `app.js` locks page
  scroll while it is open and closes it on Escape (refocusing the summary), on
  outside click and on link click.
- Hero (`.theme-night`): mono strip with place and coordinates, the roundel
  emblem, a three-line Fraunces lockup: the name "Sugat Bhattarai" alone on
  its masthead line (`.h1-name`, cream, weight 800, 0.92 leading), the claim
  "builds fast web apps and" below at subtitle scale (weight 700) and
  "local-first tools." in italic white; then the product-and-systems lede,
  four buttons (cream See the work, Get in touch, R?sum?, and the italic serif
  Vibe-coded version button with a four-point star that opens `vibe-coded/`)
  and a mono discipline line. Availability names freelance product builds,
  remote internships and full-stack or software engineering roles.
- Readout: full-width black band under the hero with a 4px cream top rule, a
  five-cell grid (Transferred KB, Requests, DOM nodes, Third-party, Kathmandu
  NPT clock) read from the browser's own Performance entries, plus availability
  and the note that nothing is sent anywhere.
- Work: five flagship cards in a 2-column grid with generous row spacing.
  VeloKit leads as a full-width horizontal feature with its cover on the left;
  Aether and Scriptguard pair on the first row, Echo Forge and Trace Zero on
  the second. Each card carries a grayscale WebP cover, a middle-dot meta row,
  title, a summary under 35 words, a "Measured" strip with a black left bar,
  tags, action links and a "Read case study +" button (`aria-expanded`,
  `aria-controls`, collapsed panel with `hidden`). The VeloKit case study is
  all bullet points. Below the cards sits the Archive / More work disclosure:
  a single Show archive button reveals five compact cards (Ghostcheck, Lore,
  AmbientVellum, Signal, Round log) with title, one-line summary, year, primary
  tag and links.
- VeloKit updater: a full-width black ledger under the work grid (inside the
  Work section) with the installed build, latest GitHub release, publish date,
  channel, up to three recent releases, a Release notes link and a "Check for
  updates" button. `velokit-updater.js` fetches the releases on load and on
  click, sorts by version and writes the status line: up to date, update
  available, installed build ahead, or GitHub unreachable with the bundled
  record. Release text is inserted with `textContent`, never `innerHTML`.
  The "Download Windows installer" button always points at the latest
  `VeloKit-Setup.exe` asset on GitHub Releases.
- Services: three tone-block cards (black with cream text, white with black
  text, cream shade with black text), each with a Fraunces numeral, title,
  summary and a square-bullet deliverables list pinned to the bottom. On desktop
  the cards use `grid-template-rows: subgrid`, so headings, summaries and lists
  share their rows and line up across all three columns.
- About: Fraunces lead, short bio, numbered working method, a "View résumé"
  button and a black "Quick facts" panel with a white top bar.
- Now: a black clock card with cream Fraunces digits beside five rows
  (Building, Learning, Improving, Reading, Open to).
- Hire band: white band with black copy, a warm stone italic accent word, Email
  and Copy short bio buttons, Résumé, and a 2x2 grid of cream role cells with
  mono 01 to 04 counters.
- Stack: three equal-height static side-by-side panels (Front-end 5, Back-end
  & data 4, Languages & systems 4) with black, warm stone and light stone top
  bars. All rows are always visible; there are no tabs and nothing is hidden.
- Guestbook: near-white form card with a black top bar and square inputs,
  beside the wall under a 2px black rule, backed by the Worker API.
- Contact (`.theme-ink`): black block with no card, cream Fraunces email link,
  Copy button, a two-column deliverables list with cream squares, a résumé
  link, and two side blocks: "Studio & hours" facts and "Elsewhere" profiles,
  both with cream titles.
- Footer (`.theme-ink`): a four-segment strip (cream, white, light stone, warm
  stone), a large Fraunces wordmark with a white dot, section and more columns,
  and a mono base line.

## Demo pages

Each demo is a single self-contained HTML file with inline CSS and JavaScript,
and a shared footer linking to Privacy, Terms and the portfolio.

- `demos/weather.html` reads live Open-Meteo data for four places. When a place
  fails it is cleared and named; when every place fails the cards are emptied,
  not left stale. `today` is computed in `Asia/Kathmandu`.
- `demos/air.html` reads CAMS PM2.5, PM10 and US AQI from Open-Meteo's
  air-quality host. Every value is left blank if the feed fails.
- `demos/game-stats.html` is a design demo with sample rounds and sample
  weapons. The chart, table, stat cards, insights and weapon split all read the
  same list, so the 5 / 10 / all filters change all of them together.

## Old links

`/about`, `/projects`, `/contact`, `/project`, `/work` and `/index.html` are
mapped in `404.html` and redirect to the matching part of the one page.
`worker.js` also redirects unknown paths on its own host to the Pages origin.

## Vibe-coded version

`vibe-coded/` is the earlier build of the site, kept next to the static one and
served at `/vibe-coded/`. It is the last commit before the lean rebuild and
still has the star field, grain, custom cursor, scroll-driven work reel and
project deck, the hold-to-open loader with its burst, the music player
(Reflections excerpt opening on "We were too close to the stars" at 41.77 s,
then the Side Street track) and the cookie banner. The old Map section, the
canvas globe, the seven province cards, `globe.js`, `globe-worker.js`,
`data/countries.json` and the globe styles and scripts were removed, and the
sections after Stack were renumbered to 05 Guestbook and 06 Contact. Its Stack
section heading reads "Stack" instead of the old "Tools, honestly".

The Work reel there carries eleven projects: the original eight plus Aether,
AmbientVellum and VeloKit, with matching covers in `vibe-coded/images/`
(aether.jpg, ambientvellum.jpg, velokit.jpg), and the hero showreel now cycles
those three covers too. The old page's own pages, audio, fonts, images and
demos live inside the folder, and the local links were switched to relative
paths so it works from the subfolder. The old top bar carries a "New version"
link back to `/`. The current portfolio links to it as "Vibe-coded version"
from the hero button, the header, the mobile menu and the footer's More column.
