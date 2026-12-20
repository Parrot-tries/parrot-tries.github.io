# Sugat Bhattarai â€” portfolio

One page, dark and editorial. No framework, no build step. Plain HTML, CSS and
JavaScript, plus one Worker for the guestbook and one for the map data.

Live: https://parrot-tries.github.io/ (GitHub Pages)
Free domains in review: `sugat.is-a.dev` (is-a-dev/register PR #66077) and `sugat.is-a.bot` (free-domains/is-a.bot PR #1076)
Short links: https://is.gd/sugat and https://is.gd/sugatbhattarai â€” both land on the portfolio.

GitHub Pages serves the files at `https://parrot-tries.github.io/`; canonical,
Open Graph, JSON-LD, `sitemap.xml` and `config.js` `meta.url` all point there
until one of the free domains resolves. The guestbook API runs on the Freebuff
Worker and the Pages client calls it cross-origin, so `worker.js` allows
`https://sugat.is-a.dev`, `https://sugat.is-a.bot`,
`https://parrot-tries.github.io` and its own host, and answers `OPTIONS`.

## Domain and DNS

The site is live on GitHub Pages at `https://parrot-tries.github.io/`. Two free
personal domains are pending volunteer review; both are CNAME records to
`parrot-tries.github.io`:

- `sugat.is-a.dev` â€” `is-a-dev/register#66077`, CI green, awaiting merge
- `sugat.is-a.bot` â€” `free-domains/is-a.bot#1076`, mirror request

Once either PR is merged the maintainers publish the CNAME automatically. Then
add that domain as the Pages custom domain (`CNAME` in the repo), turn on
Enforce HTTPS, point `PAGES` in `worker.js` at it, redeploy the Worker, and
swap the canonical / OG / JSON-LD / sitemap / `config.js` origin over. Until
then there is no repo `CNAME`, so the `github.io` URL stays primary and
`worker.js` keeps redirecting to it. The old `sugat.me` references were
removed; that domain belongs to someone else.

## Map and Discord

The globe is a canvas with alpha, not a solid ball: the ocean, land and Nepal
all let the star field through, with a far-side graticule and a glass rim. The
seven province capitals sit on Nepal as small pins once the country is in
frame; hovering or focusing a row in the dossier below lights the matching pin.

Both the dossier and the presence card are driven by `config.js`:

- `person.provinces` â€” seven objects with `name`, `capital`, `districts`,
  `cities` (array) and the capital's `lat` / `lon`.
- `person.discord` â€” `handle`, `display`, `initials`, `avatar` and `id`.
  Leave `id` empty and the card is a quiet handle-and-clock card. Put the
  numeric Discord user ID in `id` to pull live status from Lanyard
  (`api.lanyard.rest`, no token, refreshed every 30 seconds while the tab is
  visible, plus on tab focus and reconnect). The card then shows the live
  status, custom status (text and emoji), Spotify track with album art and
  a ticking progress bar, and every other rich activity (Playing, Streaming,
  Listening, Watching, Competing) with its art, details, elapsed/remaining
  timers, progress and platform. Duplicate Spotify activities are folded
  into the one Spotify card, and a transient Lanyard miss keeps the last
  live card on screen instead of flashing back to the static copy. The
  account must be in the Lanyard server for live data to answer
  (`https://discord.gg/UrXF2cfJ7F`, with activity sharing on); until then
  `avatar` is the fallback face and the card stays on its static copy
  (currently `itzhermit_` / `1536744353131929731`).

## Fonts

Two Instrument Serif faces ship from `fonts/` and are preloaded. Body text and
the mono labels use the system stacks, so no third-party font request leaves the
page and the type still holds.

## Receipts

The band under the hero reads its own numbers from the browser: bytes
transferred, requests, dependencies and largest paint. `The full ledger` opens
a table built from the same Performance entries, so the figures cannot go stale
and are not typed by hand.

## Files

```
index.html            the one page (sections 00 to 07, plus receipts and hire band)
config.js             main copy, work, stack, song, contact, guestbook and pitch text
styles.css            the design system
app.js                reads config.js, draws sections, runs clocks and sound
loader.js             short intro; waits for a held primary click, skipped on repeat visits and reduced motion
stars.js              canvas star field, 30fps, paused when the tab is hidden
globe.js              country globe; glass fill, far-side grid, province pins; data loads only when the map is visible
globe-worker.js       builds the globe typed arrays off the main thread
guestbook.js          guestbook form and wall
worker.js             serves files, runs /api/guestbook, adds headers
moderate.html         private page to approve, hide or delete notes
data/countries.json   country borders, cut from Natural Earth (public domain)
data/kathmandu-climate.json  30-year monthly rain and heat extract, 1991-2020
audio/                the song in the mini player
images/               real captures of the live demos, used as work covers (lazy loaded)
fonts/                Instrument Serif woff2 faces, preloaded; body and mono use system stacks
demos/weather.html    live weather demo (Open-Meteo)
demos/monsoon.html    30-year Kathmandu climate ledger
demos/air.html        live CAMS air-quality page
demos/sunline.html    live Kathmandu solar clock
demos/game-stats.html sample round log demo
favicon.svg
apple-touch-icon.png
og.png                share card
CNAME                 custom domain for GitHub Pages (not present until a free domain is live)
```

There is no `public/` folder and no `site-manifest.json`. Run the site from this
folder.

## Change the content

Open `config.js`. The hero intro, about, now, work, stack, song, guestbook and
contact copy live there. Nav labels, section headings and the loader words are in
`index.html` and `styles.css`; change those in place.

The recruiter pass lives in `config.js` too: `receipts` holds the four-number
strip under the hero, `hiring` holds the hire band copy and role list, and
`person.pitch` is the paragraph the Copy my pitch buttons place on the clipboard.

## Run it

Any static server works. Node and Python are not required if you already have a
server; from this folder:

```
python -m http.server 8000
```

Open http://localhost:8000. The guestbook shows a demo note because there is no
Worker in that mode. The demo pages open from `demos/`.

With Wrangler, `wrangler pages dev .` serves the Worker and assets together.

## Guestbook and database

Notes live in a D1 database (binding `DB`). A new note is saved with
`approved = 1` and shows on the wall right away; the wall never sits empty
waiting for a key. On the first request after the update, a one-time migration
in `ensureSchema` approves notes that were stuck at `approved = 0` and records
that in a `meta` table, so a note hidden later stays hidden.

1. Add `MODERATE_KEY` as a secret (a long random value) to turn on the private page.
2. Add `IP_SALT` as a secret (any long random value). IP hashes are salted with it.
3. Open `/moderate`, paste the key, and load the notes.
4. Approve, Remove (hide, with Undo), Put back (restore) or Delete (confirmed, permanent).
   Approve also works on a note that is already on the wall.

Limits in the Worker: name up to 40 characters, note up to 140, five notes per
IP per hour, a hidden field for bots, moderation calls capped at 30 per IP per
hour, and all text is cleaned before storage and escaped again before display.

## Headers

`worker.js` adds CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy` and `Permissions-Policy` to every response. The CSP allows the
Google Fonts stylesheet and the three Open-Meteo hosts used by the weather,
archive and air-quality demos.

## The page

On a wide screen the page scrolls natively, with no snap points and no wheel
interception: one wheel tick moves the page by the wheel amount, so a section
stays where it is until the reader is done with it. The work list and every
other long block can be read top to bottom without the page taking over.

From 1024px wide, with motion allowed, the work section becomes a scroll-driven
deck: the stage pins to the viewport and native vertical scroll runs each case
as an image-first beat. A project opens as a full-bleed cover with a clean
frame and no copy. As the reader scrolls, that cover folds down into the case
slot on the right while the browser bar fades and the scrim lifts; the index,
kind, title, lede, rules, next note and the case columns rise into place on
their own beats. The next stretch is reading time, then the slide leaves and
the next cover arrives full-bleed. Every value is driven by one local progress
number per slide, so scrolling up runs the same sequence in reverse with no
jumps; the track only moves during the hand-off, and the last project stops at
its reading hold. The cover keeps its measured geometry: both the full-bleed
frame and the slot rect are read in the slide's own grid space and interpolated,
so the image parks exactly in its slot at any viewport. Each project carries
one accent sampled from its own demo stylesheet: the index, the rule above the
stats, the first browser dot, the tag borders and the reel's progress ticks take
that colour, and a soft bloom of it sits behind the folded frame. The overlay's
scrim runs deepest under the reading block, with a bottom-left wash on top of it,
so the capture's own lower headings fall away instead of double-exposing behind
the meta row and title. The footer
number rolls on a two-drum odometer, the active project name rolls vertically,
and a polite live region announces the current project. Dots, arrows and
ArrowLeft / ArrowRight keys jump to each project's start, so the image always
arrives first; inactive slides are `inert`. The stage releases at the section's
end.
Below 1024px, or when reduced motion is requested, the eight cases stay a plain
vertical stack with the deck controls hidden. Short viewports reserve the sound
dock's corner so the copy never sits under the player.

A rail on the right marks the section in view. Clicking a rail link glides to
the section instead of cutting to it. Section heads, paragraphs, cards and rows
rise in as they enter the viewport, and section titles drift slightly through a
scroll-driven timeline where the browser supports one. The stack ends with a
slow strip of the real tool marks (Simple Icons, CC0); the strip pauses on
hover and becomes a plain wrapped list with reduced motion.

Below 720px the rail is off; the phone keeps the plain scroll, the reveals and
the small dot list on the left.

The intro loader runs once per tab. The count fills, then the screen waits:
holding the primary pointer (or Space / Enter) charges the ring and bursts it.
A quick click cancels. The hold also opens the first gesture the browser needs
for sound: Side Street is primed inaudible and looping while the ring charges,
and rewound if the hold is released early. When the ring bursts, the player
waits one second, then switches to the 3:10 "Reflections" excerpt (The
Neighbourhood, streamed through the YouTube IFrame embed), which runs from
"We were too close to the stars" through the bridge and closing chorus, while
the lyric reel runs on the right and the panel shows the excerpt's lyrics.
The excerpt clock is read from the player's own playback time and eased
between samples, so the words, the progress rule and the player clock stay on
the sung line even if the stream buffers. After the closing chorus the
embedded player stops and mutes, Side Street restarts at 0:00 unmuted and
loops the full 1:33, the
speed slider unlocks and the panel returns to Side Street's notes. If YouTube
fails, is blocked or stalls, the page hands over to Side Street at the next
moment instead of sitting in silence. Repeat visits (sessionStorage
`intro-seen`) and reduced-motion visits skip the loader, the embed and all of
this, landing on Side Street at 0:00 with a Play button. The overlay is removed
entirely when JS is off or reduced motion is requested, and the page content is
visible without JavaScript (`<noscript>` fallbacks for about, work and
guestbook).

Outside deck mode, section links use the View Transitions API: the current
section title travels to the next section while the page dissolves. In deck
mode the link scrolls smoothly and the rail follows the page. Browsers without
the API, and lean mode, get the same smooth scroll.

The globe loads `data/countries.json` only when the map scrolls into view,
builds its typed arrays in `globe-worker.js` so the parse never blocks the main
thread, and stops drawing when it leaves the viewport. If the data cannot load,
the plain sphere stays and the hint says the map data is offline.

## Low-end mode

One inline check in the head reads `navigator.deviceMemory`,
`navigator.hardwareConcurrency` and `navigator.connection.saveData`. When the
device is small, slow or asking to save data, `<html>` gets `.is-lean` and
`window.__LEAN__` is set. The layout, type and palette stay the same; the
expensive layers go:

- no animated blur aura, grain, marquee or reveal transitions
- no backdrop blur on the sticky bar
- stars drop to 120, DPR 1, about 24fps, without halos or the shooting star
- the globe draws at DPR 1, about 30fps, with lighter graticule and no air glow
- the globe still spins on normal devices; in lean mode it redraws only while
  zooming or dragging, then stops
- the loader burst drops to 60 sparks and 0.85s
- guestbook requests wait until the section is near the viewport

Append `?lean=1` to the URL to test the lean path on any device.

## Song

The bottom-right mini player plays "Side Street", an original rock
instrumental written for this page: 148 BPM in E, with a piano intro, palm-muted
verse, pre-chorus, two choruses, a half-time bridge and a last chord left
ringing. Two electric guitars, bass, drum kit and piano â€” every part
synthesised sample by sample in `tools/make-track.js`, with no samples and no
borrowed recording. The Lyrics button extends it into the full panel, where the
notes and a 0.50Ã— to 1.50Ã— playback-speed slider live.

Grab the player by its dotted handle and drag it anywhere on screen. The same
handle in the open lyrics header moves the whole player too, so the panel can be
slid around without reaching for the dock. The spot is remembered per browser,
the lyrics panel flips below the dock when the player is near the top edge, and
a double-click (or Enter on either handle) puts it back in the bottom-right
corner. Arrow keys nudge it 18px, or 48px with Shift.

Audio is served as MP3 (2.2 MB, 93 seconds) with `preload="none"`.

### First-visit intro excerpt

`config.js` keeps the excerpt under `song.intro`: `waitMs` (1000 ms after the
loader burst), `excerpt` (190 s, running through the bridge and closing
chorus), `startAt` (41.77 s into the YouTube upload,
the line "We were too close to the stars"), four embeddable `videoIds` tried in
order, the panel's Reflections text, and the reel lines with their `at` times
and word-pop durations. `app.js` drives the reel from
`yt.player.getCurrentTime()` minus `startAt`, using a smoothed clock that eases
toward each player sample and holds still while the player is buffering; the
switch to Side Street also fires from that playback cursor, with a timer as a
backstop for background tabs. Absolute times in `song.intro.reel.lines` are
seconds after the excerpt starts (original track time minus 41.77). The embed
host is the hidden `.yt-audio` container, and `worker.js` allows the YouTube
script and frame hosts in the CSP.

## Demo pages

`demos/weather.html` reads live Open-Meteo data. When a place fails it is cleared
and named; when every place fails the cards are emptied, not left stale.
`today` is computed in `Asia/Kathmandu`.

`demos/monsoon.html` reads `data/kathmandu-climate.json`, a 6 KB monthly extract
generated from 10,958 daily ERA5 values for one model grid cell near Kathmandu,
1991-2020. It is labelled as a reanalysis cell, not a rain gauge, and the source
query is stored inside the JSON.

`demos/air.html` reads CAMS PM2.5, PM10 and US AQI from Open-Meteo's
air-quality host. Every value is left blank if the feed fails.

`demos/sunline.html` reads sunrise and sunset for Kathmandu, converts the
browser clock to `Asia/Kathmandu`, and counts down to the next sunrise after
dark.

`demos/game-stats.html` is a design demo with sample rounds and sample weapons.
The chart, table, stat cards, insights and weapon split all read the same list,
so the 5/10/all filters change all of them together.

## Old links

`/about`, `/projects`, `/contact` and `/project` redirect to the matching part of
the one page.

## Site completion pass (2026-12-20)

- `privacy.html`, `terms.html`, `thank-you.html` + shared `page.css`; linked from the footer and sitemap (`privacy`, `terms`). `thank-you.html` is `noindex` and reads `?from=guestbook|email|hire`.
- Cookie banner (`cookie.js` + `.cookie-banner` in `styles.css`): choice saved in `localStorage["cookie-consent"]`; footer "Cookie settings" reopens it.
- Analytics (`analytics.js`, config in `config.js` under `analytics`): loads only after Accept. Default provider `counter` requests one badge per page view from `hits.sh` (`parrot-tries.github.io/page/<slug>.svg`, events under `event/<label>.svg`); switch `provider` to `cloudflare` and paste the beacon token in `analytics.cloudflare.token` to use Cloudflare Web Analytics. Also supports `plausible` and `goatcounter`. Events: `cta_click`, `mail_click`, `project_open`, `guestbook_submit`.
- Sticky mobile CTA (`.m-cta`): fixed bottom Email + Hire me bar at â‰¤720px, hidden while the cookie banner is open; `body` gets bottom padding for it.
- Favicon set: `favicon.svg`, `favicon-32.png`, `favicon.ico`, `apple-touch-icon.png`, `site.webmanifest`. All pages (including demos, 404, moderate) reference the set; demos also gained canonical + `og:url`.
- Contact section now shows the studio address (`Dhumbarahi, Kathmandu 44600, Nepal`) and hours from `config.js` `contact.address` / `contact.hours`; JSON-LD PostalAddress updated; `person.address` added to config.
- `404.html` and `moderate.html` gained meta descriptions and Open Graph tags; `thank-you.html` has OG/Twitter cards.
- Guestbook: wall list gets `aria-busy` + `.is-loading` while fetching; invalid note sets `aria-invalid` + `.has-error` on the form; a successful post appends a "Thank-you page â†’" link to `thank-you.html?from=guestbook`.
- `sitemap.xml` updated with `privacy.html` and `terms.html`; cache-busting bumped to `2026-12-20a` for `styles.css`, `config.js`, `app.js`, `guestbook.js`, `analytics.js`, `cookie.js`, `page.css`.
