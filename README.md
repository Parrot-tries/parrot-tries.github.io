# Sugat Bhattarai | Portfolio

One page, dark and editorial. No framework, no build step. Plain HTML, CSS and
JavaScript, plus a Worker for the guestbook and a small Worker for the map data.

Live: https://parrot-tries.github.io/ (GitHub Pages)
Free domains in review: `sugat.is-a.dev` (is-a-dev/register PR #66077) and `sugat.is-a.bot` (free-domains/is-a.bot PR #1076)
Short links: https://is.gd/sugat and https://is.gd/sugatbhattarai, both land on the portfolio.

GitHub Pages serves the files at `https://parrot-tries.github.io/`; canonical,
Open Graph, JSON-LD, `sitemap.xml` and `config.js` `meta.url` all point there
until one of the free domains resolves. The guestbook API runs on the Freebuff
Worker, and the Pages client calls it cross-origin (`guestbook.js`), so
`worker.js` allows `https://sugat.is-a.dev`, `https://sugat.is-a.bot`,
`https://parrot-tries.github.io` and its own host, and answers `OPTIONS`.

## Design rules

- Flat colours only. No colour ramps.
- No pill shapes. Buttons and chips use a 2px radius.
- No emoji icons. Weather and UI glyphs are inline SVG.
- No fake reviews, fake metrics or customer counters.
- No scroll-jacking, auto-spinning, parallax or cursor effects.
- Motion is limited to short colour and border transitions on hover and focus,
  and it is switched off under `prefers-reduced-motion`.
- Body text and labels use system sans and system mono. Only Instrument Serif
  is self-hosted (`fonts/`), so the page makes no third-party font requests.
- No analytics, no cookies, no localStorage on the public pages.

## Files

```
index.html            the one page: hero, 01 Work, 02 About, 03 Now, hire band,
                      04 Stack, 05 Map, 06 Guestbook, 07 Contact, footer
config.js             single source of copy: meta, person, about, now, work,
                      hiring, stack, guestbook, contact
styles.css            the design system
app.js                renders sections from config.js, runs the NPT clocks,
                      copy buttons and the mobile menu
globe.js              hand-drawn canvas globe, drag to turn, zoom to Nepal,
                      province pins, loads data only near the viewport
globe-worker.js       builds the globe typed arrays off the main thread
guestbook.js          guestbook form and wall
worker.js             serves files, runs /api/guestbook, adds headers
moderate.html         private page to hide, restore or delete notes
page.css              shared shell for the legal and utility pages
privacy.html          privacy policy
terms.html            terms of use
thank-you.html        post-message page (?from=guestbook|email|hire)
404.html              not-found page with old-link redirects
favicon.svg           SB serif mark, vector
favicon-32.png        32px fallback
favicon.ico           16px + 32px icon
apple-touch-icon.png  180px touch icon
og.png                1200x630 share card
site.webmanifest      name, colours and icons
robots.txt
sitemap.xml
data/countries.json   country borders, cut from Natural Earth (public domain)
data/kathmandu-climate.json  30-year monthly rain and heat extract, 1991-2020
images/               captures of the live demos, used as work covers (lazy loaded)
fonts/                Instrument Serif woff2 faces (normal and italic)
demos/weather.html    live weather demo (Open-Meteo)
demos/monsoon.html    30-year Kathmandu climate ledger
demos/air.html        live CAMS air-quality page
demos/sunline.html    live Kathmandu solar clock
demos/game-stats.html sample round log demo
```

There is no `public/` folder and no `site-manifest.json`. Run the site from this
folder.

## Change the content

Open `config.js`. Everything the page renders lives there:

- `meta` and `person`: title, description, address, coordinates, places,
  provinces, availability, pitch and socials.
- `about`, `now`, `hiring`, `stack`, `contact`: section copy and lists.
- `work.items`: eight projects, each with index, title, kind, year, image, lede,
  outcome, tags, links and a `case` object (problem, hard part, what I built,
  stats, next).
- `guestbook`: heading, hint and length limits.

Section headings and static structure live in `index.html`. Styling tokens live
at the top of `styles.css`.

## Run it

Any static server works. From this folder:

```
python -m http.server 8000
```

Open http://localhost:8000. The guestbook shows an offline message because
there is no Worker on a plain static server; on the live site it talks to the
Worker API. The demo pages open from `demos/`.

With Wrangler, `wrangler pages dev .` serves the Worker and assets together.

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
self-only: scripts, styles, images and connections all stay on the origin.

## The page

The page scrolls natively, with no snap points and no wheel interception. The
header is sticky, solid and compact, with a brand mark, section links, a
Contact button and a `<details>` menu below 820px.

- Hero: name in Instrument Serif, one plain paragraph, two buttons, and an
  "At a glance" panel with the live Nepal time (Asia/Kathmandu).
- 01 Work: eight project cards with a cover image, meta row, lede, outcome,
  tags, Open and Source buttons, and a native `<details>` case note (problem,
  hard part, what I built, stats, next).
- 02 About: short bio, working method and quick facts.
- 03 Now: what is being built this month, with a live local clock.
- Hire band: availability, role list and a "Copy my pitch" button.
- 04 Stack: two-column list of languages, tools and platforms.
- 05 Map: canvas globe, facts, and the seven provinces of Nepal. Dragging turns
  the globe; the zoom button flies to Nepal; hovering or focusing a province
  row lights its pin. Data loads only when the section approaches the viewport.
- 06 Guestbook: form and wall backed by the Worker API.
- 07 Contact: email row with a copy button, plus social links.

The globe loads `data/countries.json` through `globe-worker.js` so parsing
never blocks the main thread. If the data cannot load, the plain sphere stays
and the hint reports that the map data is offline.

## Demo pages

Each demo is a single self-contained HTML file with inline CSS and JavaScript,
and a shared footer linking to Privacy, Terms and the portfolio.

- `demos/weather.html` reads live Open-Meteo data for four places. When a place
  fails it is cleared and named; when every place fails the cards are emptied,
  not left stale. `today` is computed in `Asia/Kathmandu`.
- `demos/monsoon.html` reads `data/kathmandu-climate.json`, a 6 KB monthly
  extract generated from 10,958 daily ERA5 values for one model grid cell near
  Kathmandu, 1991 to 2020. It is labelled as a reanalysis cell, not a rain gauge,
  and the source query is stored inside the JSON.
- `demos/air.html` reads CAMS PM2.5, PM10 and US AQI from Open-Meteo's
  air-quality host. Every value is left blank if the feed fails.
- `demos/sunline.html` reads sunrise and sunset for Kathmandu, converts the
  browser clock to `Asia/Kathmandu`, and counts down to the next sunrise after
  dark.
- `demos/game-stats.html` is a design demo with sample rounds and sample
  weapons. The chart, table, stat cards, insights and weapon split all read the
  same list, so the 5 / 10 / all filters change all of them together.

## Old links

`/about`, `/projects`, `/contact`, `/project`, `/work` and `/index.html` are
mapped in `404.html` and redirect to the matching part of the one page.
`worker.js` also redirects unknown paths on its own host to the Pages origin.
