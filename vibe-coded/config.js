/* ------------------------------------------------------------------
   ALL EDITABLE CONTENT LIVES HERE.

   Change a value in this file and the whole site follows. Nothing is
   invented: every fact below comes from Sugat's own information.
   Items marked TODO are placeholders that he can fill in.
------------------------------------------------------------------ */

const SITE_CONFIG = {
  meta: {
    title: "Sugat Bhattarai",
    description:
      "Sugat Bhattarai, 16, Kathmandu. Eleven projects: Echo Forge in Rust, Aether local-first codebase intelligence, VeloKit drum practice studio, AmbientVellum desktop engine, Trace Zero browser verification, Ghostcheck, Scriptguard, a curated web archive, 30 years of climate data, a solar clock and a sample game log.",
    url: "https://parrot-tries.github.io",
    themeColor: "#0a0a0c"
  },

  person: {
    name: "Sugat Bhattarai",
    first: "Sugat",
    last: "Bhattarai",
    role: "Web developer",
    age: 16,
    location: "Nepal",
    timeZone: "Asia/Kathmandu",
    email: "sugatbhattarai15@gmail.com",
    address: {
      street: "Dhumbarahi",
      city: "Kathmandu",
      postalCode: "44600",
      country: "Nepal",
      full: "Dhumbarahi, Kathmandu 44600, Nepal"
    },
    intro: "I build small, fast websites by hand. No framework, no build step, no bloat.",
    heroNote:
      "16, Kathmandu. I learned to code through games, browser tabs and a lot of broken pages. Now I ship small sites by hand: a live weather page, a round log with a real chart, and this one. The work is the receipt.",
    availability: {
      open: true,
      label: "Open to work · remote friendly"
    },
    pitch:
      "Sugat Bhattarai, a 16-year-old self-taught web developer in Kathmandu, Nepal. Builds small, fast sites by hand with HTML, CSS and JavaScript: no frameworks, no build step. Recent work: live weather for four places in Nepal, a 30-year Kathmandu climate ledger, a live air-quality page, a solar clock, and this portfolio with a Worker-backed guestbook. Open to freelance work, remote internships and junior front-end roles.",
    socials: [
      { label: "GitHub", handle: "parrot-tries", url: "https://github.com/parrot-tries" },
      { label: "Instagram", handle: "sugatbhattar.ai", url: "https://instagram.com/sugatbhattar.ai" },
      { label: "Discord", handle: "itzhermit_", copy: true },
      { label: "Email", handle: "sugatbhattarai15@gmail.com", url: "mailto:sugatbhattarai15@gmail.com" }
    ],
    /* The presence card reads live status from Lanyard once the numeric
       Discord user id is filled in. With id empty it stays a quiet copy
       card: handle, local time, no invented "online" claim. When Lanyard
       answers, the card renders the live status, custom status, Spotify
       (art, track, progress) and other rich activities, refreshed every
       30s while visible. The account must join the Lanyard Discord server
       (https://discord.gg/UrXF2cfJ7F) for the API to monitor it. `avatar`
       is the fallback face shown until Lanyard answers (and if it never
       does). */
    discord: {
      handle: "itzhermit_",
      display: "ItzHermit_",
      initials: "IH",
      id: "1536744353131929731",
      avatar:
        "https://cdn.discordapp.com/avatars/1536744353131929731/71b30926bd2e6ac8938e7c80863eac5d.png?size=128",
      note: "Kathmandu time · UTC+5:45"
    }
  },

  receipts: [
    { value: "11", label: "projects shipped" },
    { value: "0", label: "frameworks" },
    { value: "29 KB", label: "weather page" },
    { value: "16", label: "years old · Kathmandu" }
  ],

  about: {
    lead:
      "16. Kathmandu. Self-taught. I got into computers through games, then wanted a page that was actually mine — so I learned HTML, CSS and JavaScript one broken layout at a time.",
    paragraphs: [
      "No CS degree yet, no office badge. What I have is finished work: eleven projects that run, a live guestbook backed by a real database, and a bug list I keep for myself. I build the whole thing — the layout, the code, and the place where it lives.",
      "Everything here is plain HTML, CSS and JavaScript. It has to open on a slow phone with two bars of signal, or it does not count.",
      "I learn by building the thing badly first, then fixing it. I read the source of pages I like. I keep notes on what broke, so I do not break it twice. Most of what I know came from games, esports streams and a browser with the inspect panel open.",
      "Next, I want harder problems and real users: a live map, a form that saves, a page that survives a dropped connection. When I am not at the screen I am gaming or watching esports."
    ],
    method: [
      "Start with the smallest page that works.",
      "Check it on a phone, not only on a laptop.",
      "Measure before and after a change.",
      "Leave the code easy for the next person to read."
    ],
    facts: [
      { k: "Based in", v: "Nepal" },
      { k: "Age", v: "16" },
      { k: "Focus", v: "Small, fast websites" },
      { k: "Tools", v: "HTML · CSS · JavaScript" },
      { k: "State", v: "Self taught, still learning" }
    ]
  },

  now: {
    heading: "Right now",
    items: [
      { k: "Building", v: "Echo Forge, plus a climate ledger, an air-quality page and a solar clock for Kathmandu." },
      { k: "Learning", v: "Canvas, page speed, and my first TypeScript." },
      { k: "Fixing", v: "Bugs I find rereading my own code. There are always some." },
      { k: "Reading", v: "Other people's source code, one page at a time." },
      { k: "Open to", v: "Small sites, remote internships, anything with a deadline." }
    ]
  },

  work: {
    heading: "Work",
    intro:
      "Eleven builds I shipped and still look after. Each one names the problem, the hard part, and what I would change next.",
    /* acc is sampled from each demo's own stylesheet, so the reel takes
       on the colour the project already uses instead of a decorative one. */
    items: [
      {
        id: "echoforge",
        acc: "#2f6fbe",
        title: "Echo Forge",
        year: "2026",
        role: "Design and code",
        kind: "Workspace history",
        outcome: "91 tests · 5 crates · 2 migrations · 0 telemetry",
        lede:
          "A local-first Rust application for workspace history. It records explicitly authorized workspace metadata and filesystem events in local SQLite, with no network code and no telemetry.",
        problem:
          "A workspace changes file by file, and the next edit can hide what broke. I wanted a history tool that watches only roots you explicitly enroll, keeps every record on your machine, and never mistakes an incomplete scan for a deletion.",
        hard:
          "Consent had to hold while the observer was running. Enrollment refuses unsafe roots, pausing or forgetting a workspace stops its observer, ignore rules can be dry-run before saving, and queue overflows or incomplete scans become recorded gaps. Backups use a SQLite snapshot and verify the manifest, hashes, schema and row counts before being trusted.",
        did: [
          "Rust workspace with five crates: core, storage, observer, app and CLI",
          "Explicit enrollment with consent, lifecycle controls and ignore rules with dry-run",
          "Filesystem observer with a bounded queue, deduplication, checkpoints and gap records",
          "SQLite storage through SQLx with embedded migrations 0001 and 0002",
          "Consistent backup snapshots plus read-only verification of manifest, SHA-256 and integrity",
          "91 passing tests; timeline, search and the TUI are marked unavailable in this pre-release"
        ],
        stats: [
          { k: "Crates", v: "5" },
          { k: "Tests", v: "91" },
          { k: "Migrations", v: "2" },
          { k: "Telemetry", v: "0" }
        ],
        next:
          "Finish the planned timeline, snapshot comparison and search, then add the TUI while keeping the same local-first defaults.",
        tags: ["Rust", "SQLite", "SQLx", "Clap", "Notify"],
        live: "https://parrot-tries.github.io/echoforge/",
        repo: "https://github.com/Parrot-tries/echoforge",
        preview: "echoforge"
      },
      {
        id: "tracezero",
        acc: "#6ea8ff",
        title: "Trace Zero",
        year: "2026",
        role: "Design and code",
        kind: "Browser verification",
        outcome: "84 tests in 11 files · 15 actions · 5 + 2 journeys · 2 / 2 workflows",
        lede:
          "An evidence-first browser verification platform. You describe a user journey as versioned JSON, a real Node.js worker drives Chromium through it, and Trace Zero keeps the proof: step results, expected vs actual values, screenshots, console events, failed requests, pixel diffs and a printable report.",
        problem:
          "A passing unit test does not mean the checkout works. When a flow breaks, the screenshot, the console error and the failed request have to land in one place. I wanted that evidence to come from a real browser run, not a mock.",
        hard:
          "The hard part was making every step accountable. A worker claims a queued run, executes each action with bounded waits, captures evidence as it goes, and records a failure category instead of crashing. If the run reaches its global deadline it still reports the timeout, and a visual comparison passes only when the pixel diff stays inside the approved threshold.",
        did: [
          "TypeScript monorepo: Next.js 15 dashboard and API, separate Node.js worker, Prisma on SQLite, Zod-validated journey documents",
          "15 browser actions, from goto, click, fill, select and press to waits, assertions and screenshot capture",
          "84 automated tests in 11 files, a Playwright suite, and CI and browser verification workflows",
          "Seeded demo journeys plus intentional failing runs, all startable from the guided demo",
          "Evidence viewer with step timelines, screenshots, console and network logs, visual baselines and downloadable JSON or print-ready HTML reports",
          "Static landing page in plain HTML, CSS and JavaScript that holds down to 320px and opens every screenshot full screen with zoom"
        ],
        stats: [
          { k: "Tests", v: "84" },
          { k: "Actions", v: "15" },
          { k: "Journeys", v: "5 + 2" },
          { k: "Workflows", v: "2 / 2" }
        ],
        next:
          "Host the dashboard and worker so a journey can be queued from the browser, then add scheduled runs and shareable report links.",
        tags: ["TypeScript", "Next.js", "Playwright", "Prisma", "Zod"],
        live: "https://parrot-tries.github.io/tracezero/",
        repo: "https://github.com/Parrot-tries/tracezero",
        preview: "tracezero"
      },
      {
        id: "signal",
        acc: "#c8ff3d",
        title: "Signal",
        year: "2026",
        role: "Design and code",
        kind: "Curated archive",
        outcome: "24 signals · 6 territories · 5 classes · 29 QA checks",
        lede:
          "A curated archive for the corners of the internet that never make a feed. Twenty-four real sites, sorted by territory and by how lost they are.",
        problem:
          "Bookmarks rot and search rewards the same ten pages. A good small site is easy to find once and impossible to find again. I wanted an archive with an editor's taste, not a ranking: no infinite feed, no engagement score, no algorithm pretending to know what I like.",
        hard:
          "The archive is only as good as its entries, so every one is a real site checked before release, with an original note instead of copied copy. The explorer keeps its whole state in the URL, so a filtered view can be shared and reloaded. Saves and submissions stay local and are validated on every read, because a broken LocalStorage should never break the page.",
        did: [
          "Editorial home page: type-led hero, instant search, featured and latest signals",
          "Explorer with live search, category and classification filters, newest or A-Z sorting",
          "Detail pages with archive number, editorial note, save toggle and nearby signals",
          "Saved collection in LocalStorage, persistent and synced across tabs",
          "Submit a discovery with URL normalisation, scheme checks and duplicate detection",
          "29 browser checks against system Chrome, from routes to overflow at 360px"
        ],
        stats: [
          { k: "Signals", v: "24" },
          { k: "Territories", v: "6" },
          { k: "Classes", v: "5" },
          { k: "QA checks", v: "29" }
        ],
        next:
          "Add a small shared backend with accounts, so submissions can be moderated and a saved list can be sent as a link.",
        tags: ["React 19", "TypeScript", "Vite", "Tailwind", "Framer Motion"],
        live: "https://parrot-tries.github.io/signal-internet-discovery/",
        repo: "https://github.com/Parrot-tries/signal-internet-discovery",
        preview: "signal"
      },
      {
        id: "ghostcheck",
        acc: "#8b8cf6",
        title: "Ghostcheck",
        year: "2026",
        role: "Design and code",
        kind: "Developer tool",
        outcome: "10 rules · 4 severities · 52 tests in 8 files · 0 model calls",
        lede:
          "Repository intelligence for AI coding instructions. It compares AGENTS.md, CLAUDE.md and README files against what the repository actually contains: manifests, lockfiles, scripts, frameworks and Git history.",
        problem:
          "AI coding agents follow repository instructions for builds, tests and paths. When those instructions drift, the agent confidently does the wrong thing: the docs say pnpm while the lockfile says npm, a documented script was deleted three releases ago, the README asks for Node 20 while engines asks for Node 24.",
        hard:
          "The hard part was evidence. Every finding has to cite the instruction line, the repository fact and a confidence basis, with no guessing and no model in the loop. Ten deterministic rules cover paths, configs, commands, package managers, frameworks, duplicates and stale docs; review and patch export follow, and the scanned tree is never written to.",
        did: [
          "TypeScript monorepo: Next.js web and API, CLI, analyzer, core, shared",
          "Local path or ZIP scan; instruction discovery across eight convention files",
          "Ten deterministic consistency rules, each with file and line evidence",
          "Accept, reject or reset every finding; export a unified patch, never apply it",
          "Bounded Git history inspection for deleted or renamed components",
          "52 unit and integration tests across 8 files and 8 Playwright end-to-end tests on Windows"
        ],
        stats: [
          { k: "Rules", v: "10" },
          { k: "Severities", v: "4" },
          { k: "Tests", v: "52" },
          { k: "Model calls", v: "0" }
        ],
        next:
          "Add GitHub API ingestion so a repository can be scanned without cloning it, then share a read-only report for review.",
        tags: ["TypeScript", "Next.js", "SQLite", "Node", "Playwright"],
        live: "",
        repo: "https://github.com/Parrot-tries/ghostcheck",
        preview: "ghostcheck"
      },
      {
        id: "scriptguard",
        acc: "#b4763a",
        title: "Scriptguard",
        year: "2026",
        role: "Design and code",
        kind: "Document QA",
        outcome: "9 checks · 270 tests · Devanagari shaping · 0 OCR",
        lede:
          "A local-first integrity check for multilingual documents. It compares the text you authored against the text an exported PDF actually carries, then inspects Unicode, Devanagari shaping, embedded fonts and the rendered page.",
        problem:
          "A document can look correct and still be wrong. A PDF text layer drops a vowel sign, so copy and paste returns different words. A font lacks a conjunct glyph and the renderer substitutes .notdef. A Latin-only subset loses Devanagari coverage. Word processors show the rendered page, never the codepoints.",
        hard:
          "Shaping had to be real: HarfBuzz cluster shaping with bundled Devanagari-capable fonts, checking conjuncts, matras, viramas and ZWJ/ZWNJ against the font's cmap. Then exact codepoint and grapheme diffs between source and text layer, page rasterisation at a controlled DPI, and optional visual regression. Checks that cannot run report NOT TESTED, never a guess.",
        did: [
          "FastAPI pipeline plus a Next.js client over the same public HTTP API",
          "Nine checks: extraction, unicode, shaping, PDF structure, fonts, text, comparison, rendering, visual diff",
          "HarfBuzz cluster shaping on bundled Noto Devanagari fonts",
          "Exact codepoint and grapheme diffs, normalisation-aware",
          "Role and file-signature validation before a job is queued",
          "270 pytest tests and 12 Playwright end-to-end tests"
        ],
        stats: [
          { k: "Checks", v: "9" },
          { k: "Tests", v: "270" },
          { k: "Fonts", v: "Noto" },
          { k: "OCR", v: "None" }
        ],
        next:
          "Add an optional OCR adapter for scanned documents and full-document visual diffs beyond the first page.",
        tags: ["Python", "FastAPI", "Next.js", "HarfBuzz", "MuPDF"],
        live: "",
        repo: "https://github.com/Parrot-tries/scriptguard",
        preview: "scriptguard"
      },
      {
        id: "monsoon-ledger",
        acc: "#63b3ff",
        title: "Monsoon Ledger",
        year: "2026",
        role: "Design and code",
        kind: "Climate archive",
        outcome: "10,958 days · 360 months · 6 KB extract · 0 libraries",
        lede:
          "Thirty years of Kathmandu rain and heat in one month-by-month grid: 10,958 days pulled from the ERA5 archive and cut down to a 6 KB extract.",
        problem:
          "I wanted to see the monsoon as a shape, not a line in a forecast. One wet July can hide inside a yearly average; thirty Julys in a row make the pattern visible.",
        hard:
          "The data is a model grid, not a valley rain gauge, and the API returns days, not months. I had to turn 10,958 daily readings into 360 complete months, keep missing values missing, and make a 30 by 12 grid readable on a phone.",
        did: [
          "One archive pull: 10,958 daily readings from 1991 to 2020",
          "Daily values summed into 360 monthly rain and heat cells",
          "Rain and heat recolour the same grid; arrow keys walk every month",
          "Monsoon share and records are calculated from that one file",
          "The 6 KB monthly extract ships with the page; the source query is written into the JSON",
          "The page says it is one model grid cell, not a rain gauge"
        ],
        stats: [
          { k: "Years", v: "30" },
          { k: "Days", v: "10,958" },
          { k: "Monthly cells", v: "360" },
          { k: "Libraries", v: "0" }
        ],
        next:
          "Add a second grid cell from Pokhara and a switch between them, so the valley is compared with the hills instead of read alone.",
        tags: ["HTML", "CSS", "JavaScript", "ERA5", "Open-Meteo"],
        live: "demos/monsoon.html",
        repo: "",
        preview: "climate"
      },
      {
        id: "sunline",
        acc: "#f7c873",
        title: "Sunline",
        year: "2026",
        role: "Design and code",
        kind: "Solar clock",
        outcome: "24 KB · 7 days of light · 0 libraries",
        lede:
          "A live clock for the exact daylight in Kathmandu: sunrise, sunset, the sun's place in today's arc and a seven-day light ledger.",
        problem:
          "A phone says 17:10 and the sky says something else. I wanted one page that shows how much light is actually left, using the valley's coordinates instead of a generic sunset widget.",
        hard:
          "The API returns local wall-clock times without an offset. The clock has to read Kathmandu time in the browser, place the sun between sunrise and sunset, and still make sense after dark when the next light belongs to tomorrow.",
        did: [
          "One daily sun request for Kathmandu at 27.72°N, 85.32°E",
          "The live clock asks the browser for Asia/Kathmandu time, not local time",
          "The sun dot follows an elliptical arc between sunrise and sunset",
          "After sunset the card counts down to the next sunrise",
          "Seven days of daylight with the change against yesterday",
          "All times and lengths come from the feed; no hand-written sunrise"
        ],
        stats: [
          { k: "Days", v: "7" },
          { k: "Timezone", v: "NPT" },
          { k: "Page size", v: "24 KB" },
          { k: "Libraries", v: "0" }
        ],
        next:
          "Add a year strip of daylight lengths for the same coordinates, so the shortest and longest days can be seen without leaving the page.",
        tags: ["HTML", "CSS", "JavaScript", "SVG", "Open-Meteo"],
        live: "demos/sunline.html",
        repo: "",
        preview: "clock"
      },
      {
        id: "game-stats",
        acc: "#b9b2a6",
        title: "Round log",
        year: "2025",
        role: "Design and code",
        kind: "Data page",
        outcome: "28 KB · 20 rounds · 3 metrics · 0 chart libraries",
        lede:
          "A sample season of game rounds in one place. A CSS bar chart, switches for score, kills and deaths, and a table that reads the same list.",
        problem:
          "The game client shows each match and then forgets the pattern. A small log makes it easy to see whether aim is getting better over a month, not just whether the last round was a win. This demo uses sample rounds to show the layout.",
        hard:
          "Every view must agree. The chart, the totals, the weapon split and the table all read one list of rounds, and the filters change them together. One round counted twice would make the page lie.",
        did: [
          "One array of sample rounds is the only data in the file",
          "Score, kills and deaths switch the chart scale",
          "Last 5, 10 or all rounds filter the chart, table, stat cards and insights together",
          "Win rate, weapon split and insights are worked out from the filtered rounds",
          "Bars are pure CSS: no chart library, no image"
        ],
        stats: [
          { k: "Rounds", v: "20" },
          { k: "Metrics", v: "3" },
          { k: "Page size", v: "28 KB" },
          { k: "Libraries", v: "0" }
        ],
        next:
          "Move the rounds into a small JSON file, so a new game does not mean editing the page. Then add a line for kills per round over time.",
        tags: ["HTML", "CSS", "JavaScript"],
        live: "demos/game-stats.html",
        repo: "",
        preview: "chart"
      },
      {
        id: "aether",
        acc: "#5eead4",
        title: "Aether",
        year: "2026",
        role: "Design and code",
        kind: "Codebase intelligence",
        outcome: "3 crates · 71 tests · 3 languages · 0 network code",
        lede:
          "Local-first codebase intelligence for senior engineers and consultants. Aether indexes local Git repositories into a private SQLite index and keyword search, with symbols, imports, calls and documentation across Rust, TypeScript/TSX and Python. Phase 1 ships config, index, search and status with human and JSON output; semantic search, reports and the desktop app are later phases, also free.",
        problem:
          "Senior engineers and consultants lose hours rediscovering how their own systems work: where rate limiting, retries, caching or auth live across a dozen repositories, which services share the same technical debt, and what the architecture actually looks like. Sending private source to a cloud model is not the answer; the index has to stay on the machine.",
        hard:
          "The index had to be trustworthy on a real repository. A root that is a Git repository is indexed directly; otherwise Aether scans below it and stops at each repository boundary. Changed files are re-extracted only when size, mtime or SHA-256 says they moved, one repository commits in one SQLite transaction, and files with syntax errors, bad UTF-8 or binary content are rejected with a warning instead of publishing partial symbols. Every search result names the file and line it came from.",
        did: [
          "Rust workspace with three crates: aether-core, aether-extractors and the aether CLI",
          "tree-sitter extractors for Rust, TypeScript/TSX and Python with a shared IR for symbols, imports, calls, inheritance and documentation",
          "SQLite schema v1 in WAL mode with FTS5 search, one transaction per repository, stale-run recovery and soft deletes for removed or broken files",
          "config init/show/validate, index, search and status with human and --json output, plus deterministic exit codes",
          "Incremental indexing with a (size, mtime) fast path, SHA-256 confirmation, .gitignore and .aetherignore rules and --force rebuilds",
          "71 tests across CLI, core and extractors, CI on Ubuntu, macOS and Windows, and a Criterion run on a 1,998,332-line corpus: 54.09 s mean cold index and 586 µs common-keyword search"
        ],
        stats: [
          { k: "Crates", v: "3" },
          { k: "Tests", v: "71" },
          { k: "Languages", v: "3" },
          { k: "Network code", v: "0" }
        ],
        next:
          "Phase 2 adds embeddings through a local Python worker, semantic and hybrid search, Markdown and JSON reports and grounded docs; Phase 3 brings the Tauri 2 desktop shell. All of it stays free, open source under Apache-2.0 and local-first.",
        tags: ["Rust", "SQLite", "FTS5", "tree-sitter", "Python"],
        live: "https://parrot-tries.github.io/aether/",
        repo: "https://github.com/Parrot-tries/aether",
        preview: "aether"
      },
      {
        id: "ambientvellum",
        acc: "#7dd3fc",
        title: "AmbientVellum",
        year: "2026",
        role: "Design and code",
        kind: "Desktop ambient engine",
        outcome: "9 Rust tests · 8 IPC commands · 3 windows · 4.4 MiB release binary",
        lede:
          "A cross-device ambient desktop engine in Tauri v2: a live shader wallpaper, an adaptive palette and a floating island in one native shell. Phase 1 ships the three-window skeleton, a strict typed IPC contract between Rust and React, and validated settings persisted atomically to disk.",
        problem:
          "A desktop has three surfaces that never talk to each other: the wallpaper, the widgets floating above it and the settings window that controls them. I wanted one small native shell that owns all three, stays quiet at idle and keeps every setting on the machine.",
        hard:
          "Phase 1 had to make three webviews and one Rust core behave like a single application without loosening the boundary. That meant an IPC contract mirrored on both sides, settings validated in Rust before anything is written, a tray-resident lifecycle where closing Settings hides instead of quits, and error paths that never leave a half-applied state behind.",
        did: [
          "Tauri v2 shell with three windows (settings, floating island and wallpaper), with overlays hidden at boot until WorkerW attachment lands in Phase 2",
          "Eight typed IPC commands and two Rust-to-TypeScript events mirrored in a shared TypeScript contract",
          "Rust-validated settings for four starter palettes, a 30, 60 or 120 fps ceiling, eco-pause, a battery threshold and reduced motion, persisted atomically to settings.json",
          "Tray icon with a left-click Settings toggle and a native menu for settings, overlay preview and quit; a single-instance lock reveals the running window",
          "Typed error model with stable codes, a serialized settings-write queue, a retryable error banner and rollback when a window toggle only partly succeeds",
          "Nine Rust unit tests, zero clippy warnings and a 4.4 MiB stripped release binary with embedded assets"
        ],
        stats: [
          { k: "Tests", v: "9" },
          { k: "IPC commands", v: "8" },
          { k: "Webviews", v: "3" },
          { k: "Release size", v: "4.4 MiB" }
        ],
        next:
          "Phase 2 parents the wallpaper window behind desktop icons through WorkerW and adds click-through hit-testing, followed by eco-pause, audio-reactive shaders, swappable themes and mobile sync in Phases 3 to 6.",
        tags: ["Tauri v2", "Rust", "React 18", "TypeScript", "WebView2"],
        live: "",
        repo: "https://github.com/Parrot-tries/ambientvellum",
        preview: "ambientvellum"
      },
      {
        id: "velokit",
        acc: "#f6a13a",
        title: "VeloKit",
        year: "2026",
        role: "Design and code",
        kind: "Drum practice studio",
        outcome: "121 TypeScript tests · 7 desktop tests · 57 Rust tests · 20 Playwright checks · 0 uploads",
        lede:
          "An open-source drum-learning rhythm game and practice studio for the browser and Windows desktop: Strum view with a Coach bar, a timestamped Song map with per-drum step grids, a recorded acoustic kit, Web MIDI Learn, a waveform chart editor and on-device Dettato ONNX auto-charting that runs 4–5 minute songs locally.",
        problem:
          "Drum practice usually splits across a metronome, a PDF of notation, a video and a game that hides its timing model. I wanted one local-first room where a player can read falling notes, hit a responsive kit, loop two bars and see exactly how early or late every hit landed.",
        hard:
          "Timing had to be honest and testable. Judging runs on the AudioContext clock through a dedicated worklet, offsets live in one explicit formula, and the canvas highway and SVG kit animate outside React so the UI stays smooth under a stream of notes. The Rust core mirrors the TypeScript behavior across validation, timing, judging, storage, MIDI import and the auto-chart pipeline, pinned by generated parity fixtures, and the auto-chart worker runs the Dettato drum-kit ONNX model locally through ONNX Runtime Web with per-window resampling and up to 4 WASM threads on desktop, applying the estimated tempo to the chart so count-in, metronome and beat lines match the song, and routes hit picking and finalization through the Rust WASM exports when present.",
        did: [
          "pnpm + Turborepo monorepo: Next.js 16 client, shared Zod chart schema, crates/velokit-core domain crate and crates/velokit-dsp WASM boundary",
          "Rust domain core (crates/velokit-core): Chart v1 schema, Zod-compatible validation and issue ordering, JavaScript numeric formatting, timing math and beat grids, hit judging, song parts, Coach states, starter grooves, storage validation and v0 migration, Standard MIDI File import, MIDI bridge parsing, count-in, drum-model mapping and peak picking, and the auto-chart worker pipeline",
          "WASM boundary (crates/velokit-dsp): JSON-envelope exports for validation, parse issues, MIDI import with typed errors, the spectral-flux detector, drum-model hit picking and finalization, and a stateful storage adapter, preferred by the auto-chart worker and /play MIDI import with TypeScript mirrors as offline fallbacks",
          "TypeScript parity harness (tools/parity): esbuild bundles of the live modules generate fixtures replayed by 57 Rust tests and the Vitest WASM suites, pinning issue messages and order, NaN and negative-zero edges, storage migrations, MIDI error codes and worker messages",
          "Canvas falling-note highway, ten-piece SVG kit, A-B loop with note re-arm, 0.50x to 1.25x speed, metronome and hit guide",
          "Guided Coach bar above a Strum view lane: one Space key starts, resumes and strums named chord blocks, with a four-beat count-in and secondary controls folded behind More controls",
          "Dettato drum-kit ONNX auto-chart in a Web Worker: 50 fps raw timing, 28 s windows with 2 s context, per-window resampling, up to 4 WASM threads, hit-based tempo estimate written into the chart",
          "AudioWorklet clock with allocation-free process(), seqlock SharedArrayBuffer telemetry when cross-origin isolated, and MessagePort fallback otherwise",
          "Chart studio with local audio decode, waveform timeline, .velokit.json and .mid import/export, plus a Windows Electron app with a stable localhost origin and cached audio",
          "Recorded acoustic drum kit bundled offline: 21 stereo hits by Re: TUNES (CC BY 4.0), soft/hard velocity layers, round-robin alternates and the procedural kit as an automatic fallback",
          "Song map with timestamped parts, per-drum hit counts, 16th-note step grids and one-click part looping"
        ],
        stats: [
          { k: "TypeScript tests", v: "121" },
          { k: "Rust tests", v: "57" },
          { k: "Playwright checks", v: "20" },
          { k: "Uploads", v: "0" }
        ],
        next:
          "Track the release channel, refine the on-device drum model mapping (open vs closed hi-hat and crash left/right), add more CC0 groove packs and sign the Windows installer while leaving the timing model and local-first defaults unchanged.",
        tags: ["TypeScript", "Next.js", "Rust", "WebAssembly", "Electron"],
        live: "",
        repo: "https://github.com/Parrot-tries/velokit",
        preview: "velokit"
      }
    ]
  },

  hiring: {
    kicker: "The pitch, short",
    titleA: "Hire the kid",
    titleB: "who ships.",
    text:
      "No framework, no fluff, no invoice surprise. I am 16, self-taught, and I have already shipped eleven builds that run in the wild. Give me a small problem with a real deadline and watch what happens.",
    roles: ["Freelance small sites", "Remote internship", "Junior front-end", "Fixes & speed-ups"],
    copyLabel: "Copy my pitch",
    mailLabel: "Email me"
  },

  stack: {
    heading: "Stack",
    intro:
      "What all of it is built on, and what I am still learning. Hover a tool to preview it. No score bars, no invented years of experience.",
    /* One plate per tool, in the order they get reached for. state is
       "Use" or "Learning" and is printed as-is. */
    tools: [
      {
        name: "HTML",
        role: "Structure",
        state: "Use",
        mark: "HTML",
        note: "Every section is written by hand. Real headings, real landmarks, forms that still work without a mouse."
      },
      {
        name: "CSS",
        role: "Style",
        state: "Use",
        mark: "CSS",
        note: "One stylesheet, custom properties, grid and flex. Every animation on this page is a few lines of it."
      },
      {
        name: "JavaScript",
        role: "Language",
        state: "Use",
        mark: "JavaScript",
        note: "Plain modules. Fetch, canvas, IntersectionObserver. No bundle step, so what ships is what I wrote."
      },
      {
        name: "TypeScript",
        role: "Types",
        state: "Use",
        mark: "TypeScript",
        note: "Strict mode across the newer repos. The types catch the renamed field before the browser does."
      },
      {
        name: "React",
        role: "UI",
        state: "Use",
        mark: "React",
        note: "Signal is React 19 with a small set of components. Reads a lot closer to HTML than the tutorials suggest."
      },
      {
        name: "Next.js",
        role: "Framework",
        state: "Use",
        mark: "Next.js",
        note: "The Ghostcheck web app runs on it. Server routes for scans, a client for the finding list."
      },
      {
        name: "Tailwind",
        role: "Styling",
        state: "Use",
        mark: "Tailwind",
        note: "Signal uses Tailwind 4 tokens with a hand-written layer for the parts that repeat. Utilities for layout, CSS for the design."
      },
      {
        name: "Node",
        role: "Runtime",
        state: "Use",
        mark: "Node",
        note: "Runs the tests, the build and the local servers behind the newer repos. Nothing on this page needs it to load."
      },
      {
        name: "Python",
        role: "Scripts",
        state: "Use",
        mark: "Python",
        note: "Scriptguard is a FastAPI pipeline. Regex, Unicode and PDF work reads cleaner here than anywhere else."
      },
      {
        name: "Git",
        role: "History",
        state: "Use",
        mark: "Git",
        note: "Small commits that say what changed and why. The log is the first place I look when something breaks."
      }
    ]
  },
  guestbook: {
    heading: "Guestbook",
    intro: "Say what you are building, or a bug you found here. Notes go up right away; I take down spam when I see it.",
    maxLength: 140,
    nameMaxLength: 40,
    empty: "The wall is empty. You could be the first."
  },

  song: {
    label: "Now playing",
    title: "Side Street",
    credit: "Built for this page: two guitars, bass, drums and piano, synthesised note by note. No samples, no borrowed recording.",
    note: "An original rock instrumental in E: verse, pre-chorus, two choruses, half-time bridge. 148 BPM, one minute thirty-three.",
    audio: "audio/side-street.mp3?v=2026-12-15d",
    lyrics: [
      [
        "No words on this one.",
        "A piano starts it, then the guitars,",
        "a bass walking behind them,",
        "and a drum kit that never quite sits still."
      ],
      [
        "Verse, pre-chorus, a chorus you can shout over,",
        "a bridge that drops back to piano,",
        "and a last chord left ringing."
      ]
    ],
    /* First-loader sequence: hold fills the ring, a short held-breath
       suspense tightens and darkens the screen, the burst fires, then
       one second later the Reflections run plays from "We were too close
       to the stars" through the bridge and closing chorus (3:10) via
       YouTube's embed player, before switching to Side Street. The
       loader's hold, riser and knock are synthesised with WebAudio
       inside the gesture (silent if audio is blocked). Repeat and
       reduced-motion visits skip the loader and go straight to Side
       Street. */
    intro: {
      waitMs: 1000,
      excerpt: 190,
      startAt: 41.77,
      title: "Reflections",
      artist: "The Neighbourhood",
      credit:
        "The Neighbourhood \u2014 \u201cReflections\u201d, from Hard To Imagine The Neighbourhood Ever Changing, streamed through YouTube. Side Street follows after the closing chorus.",
      note:
        "The 3:10 excerpt opens at \u201cWe were too close to the stars\u201d one second after the loader bursts, runs through the bridge and closing chorus, then switches to the full Side Street instrumental.",
      videoIds: ["GJNdR_MKuDM", "NqyJFJpvlTA", "JB0zDhfsiWM", "am9qs3HrPvw"],
      lyrics: [
        [
          "We were too close to the stars",
          "I never knew somebody like you, somebody",
          "Falling just as hard"
        ],
        [
          "I'd rather lose somebody than use somebody",
          "Maybe it's a blessing in disguise",
          "(I see myself in you)",
          "I see my reflection in your eyes"
        ],
        [
          "I know you're sick",
          "Hoping you fix whatever's broken",
          "Ignorant bliss",
          "And a few sips might be the potion"
        ],
        [
          "I tried to put it out for you to get",
          "Coulda, shoulda, but you never did",
          "Wish you wanted it a little bit",
          "More, but it's a chore for you to give",
          "Where have you been?",
          "Do you know if you're comin' back?"
        ],
        [
          "We were too close to the stars",
          "I never knew somebody like you, somebody",
          "Falling just as hard",
          "I'd rather lose somebody than use somebody",
          "Maybe it's a blessing in disguise",
          "(I see myself in you)",
          "I see my reflection in your eyes",
          "(Tell me you see it too)"
        ],
        [
          "So close, so close",
          "Yet so far away (so far)",
          "I don't know (I don't) how to be solo (no)",
          "So don't go, oh, no, just stay"
        ],
        [
          "You and I were bright, shootin' through the sky daily (yeah)",
          "Lightin' up the night, wasn't always right, baby (mm-hm)",
          "Yeah, every time that we realign, it's crazy",
          "And you save me"
        ],
        [
          "We were too close to the stars",
          "I never knew somebody like you, somebody",
          "Fallin' just as hard",
          "I'd rather lose somebody than use somebody",
          "Maybe it's a blessing in disguise",
          "(I see myself in you)",
          "I see my reflection in your eyes",
          "(I sold my soul for you, I know you see it too)"
        ],
        [
          "Yeah, I bought the same ones too",
          "I know you're tired, I know you tried",
          "To say your point of view, yeah",
          "Sick of all the poison in me",
          "What the hell do you want from me, babe? Uh-huh",
          "I see myself in you, I see myself in you, baby"
        ]
      ],
      /* `at` is seconds after the Reflections excerpt starts (original
         track time minus startAt 41.77). `pop` is how long the line takes
         to arrive; `hook` is the accented word index. */
      reel: {
        startAt: 0,
        lines: [
          { at: 0, pop: 3.5, text: "We were too close to the stars", hook: 6 },
          {
            at: 4.13,
            pop: 4.4,
            text: "I never knew somebody like you, somebody",
            hook: 6
          },
          { at: 9.43, pop: 2.8, text: "Falling just as hard", hook: 3 },
          {
            at: 12.73,
            pop: 4.4,
            text: "I'd rather lose somebody than use somebody",
            hook: 6
          },
          { at: 17.96, pop: 4.6, text: "Maybe it's a blessing in disguise", hook: 5 },
          { at: 23.66, pop: 1.8, text: "I see myself in you", hook: 4 },
          { at: 25.92, pop: 3.4, text: "I see my reflection in your eyes", hook: 6 },
          { at: 35.42, pop: 1.7, text: "I know you're sick", hook: 3 },
          { at: 37.44, pop: 3.6, text: "Hopin' you fix whatever's broken", hook: 4 },
          { at: 43.71, pop: 1.7, text: "Ignorant bliss", hook: 1 },
          { at: 45.81, pop: 4.0, text: "And a few sips might be the potion", hook: 7 },
          { at: 50.86, pop: 1.7, text: "I tried to put it out for you to get", hook: 9 },
          { at: 53.19, pop: 1.7, text: "Coulda, shoulda, but you never did", hook: 4 },
          { at: 55.37, pop: 1.7, text: "Wish you wanted it a little bit", hook: 6 },
          { at: 57.43, pop: 2.6, text: "More, but it's a chore for you to give", hook: 8 },
          { at: 60.71, pop: 1.6, text: "Where have you been?", hook: 3 },
          { at: 62.78, pop: 3.2, text: "Do you know if you're comin' back?", hook: 6 },
          { at: 67.45, pop: 3.5, text: "We were too close to the stars", hook: 6 },
          {
            at: 71.09,
            pop: 4.4,
            text: "I never knew somebody like you, somebody",
            hook: 6
          },
          { at: 76.33, pop: 2.8, text: "Fallin' just as hard", hook: 3 },
          {
            at: 79.53,
            pop: 4.4,
            text: "I'd rather lose somebody than use somebody",
            hook: 6
          },
          { at: 84.86, pop: 4.6, text: "Maybe it's a blessing in disguise", hook: 5 },
          { at: 90.68, pop: 1.8, text: "(I see myself in you)", hook: 4 },
          { at: 93.23, pop: 3.4, text: "I see my reflection in your eyes", hook: 6 },
          { at: 99.19, pop: 3.4, text: "(Tell me you see it too)", hook: 5 },
          { at: 103.43, pop: 2.8, text: "So close, so close", hook: 1 },
          { at: 107.58, pop: 2.8, text: "Yet so far away (so far)", hook: 2 },
          {
            at: 111.85,
            pop: 2.8,
            text: "I don't know (I don't) how to be solo (no)",
            hook: 8
          },
          { at: 115.74, pop: 3.4, text: "So don't go, oh, no, just stay", hook: 6 },
          {
            at: 120.85,
            pop: 3.2,
            text: "You and I were bright, shootin' through the sky daily (yeah)",
            hook: 4
          },
          {
            at: 124.95,
            pop: 3.2,
            text: "Lightin' up the night, wasn't always right, baby (mm-hm)",
            hook: 3
          },
          {
            at: 128.81,
            pop: 3.0,
            text: "Yeah, every time that we realign, it's crazy",
            hook: 5
          },
          { at: 132.78, pop: 1.8, text: "And you save me", hook: 2 },
          { at: 135.01, pop: 3.2, text: "We were too close to the stars", hook: 6 },
          {
            at: 138.48,
            pop: 4.0,
            text: "I never knew somebody like you, somebody",
            hook: 6
          },
          { at: 143.70, pop: 2.8, text: "Fallin' just as hard", hook: 3 },
          {
            at: 147.11,
            pop: 4.4,
            text: "I'd rather lose somebody than use somebody",
            hook: 6
          },
          { at: 152.32, pop: 4.4, text: "Maybe it's a blessing in disguise", hook: 5 },
          { at: 158.23, pop: 1.8, text: "(I see myself in you)", hook: 4 },
          { at: 160.69, pop: 3.4, text: "I see my reflection in your eyes", hook: 6 },
          {
            at: 165.75,
            pop: 3.8,
            text: "(I sold my soul for you, I know you see it too)",
            hook: 3
          },
          { at: 170.86, pop: 2.6, text: "Yeah, I bought the same ones too", hook: 6 },
          { at: 174.04, pop: 1.9, text: "I know you're tired, I know you tried", hook: 7 },
          { at: 176.18, pop: 2.6, text: "To say your point of view, yeah", hook: 5 },
          { at: 179.65, pop: 3.0, text: "Sick of all the poison in me", hook: 4 },
          {
            at: 183.73,
            pop: 3.2,
            text: "What the hell do you want from me, babe? Uh-huh",
            hook: 8
          },
          {
            at: 187.66,
            pop: 2.6,
            text: "I see myself in you, I see myself in you, baby",
            hook: 10
          }
        ]
      }
    }
  },

  contact: {
    heading: "Say hello",
    text:
      "Got a page that needs building, fixing or speeding up? Tell me what you need. I will tell you straight what I can do and when.",
    can: [
      "A one-page site, written by hand",
      "A page that reads live data",
      "A fix on a page you already have"
    ],
    note: "I reply fast. Usually the same day.",
    email: "sugatbhattarai15@gmail.com",
    address: "Dhumbarahi, Kathmandu 44600, Nepal",
    hours: "Sun–Fri · 10:00–18:00 NPT (UTC+5:45)"
  },

  /* Analytics. Nothing loads until the visitor accepts the cookie
     banner, and nothing here uses cookies or personal data.
     provider: "counter" (no account, works now) | "cloudflare" |
               "plausible" | "goatcounter"
     For Cloudflare Web Analytics paste the beacon token from
     dash.cloudflare.com -> Web Analytics into `token` and switch
     provider to "cloudflare". */
  analytics: {
    provider: "counter",
    counter: {
      base: "https://hits.sh",
      site: "parrot-tries.github.io"
    },
    cloudflare: { token: "" },
    plausible: { domain: "parrot-tries.github.io", src: "https://plausible.io/js/script.js" },
    goatcounter: { code: "" }
  }
};
