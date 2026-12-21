# Sugat Bhattarai | Portfolio

One static page, light and editorial, plus a printable résumé page. No framework,
no build step. Plain HTML, CSS and JavaScript, with a Worker for the guestbook
and a small Worker for the map data.

Live: https://parrot-tries.github.io/ (GitHub Pages)
Free domains in review: `sugat.is-a.dev` (is-a-dev/register PR #66077) and `sugat.is-a.bot` (free-domains/is-a.bot PR #1076)
Short links: https://is.gd/sugat and https://is.gd/sugatbhattarai, both land on the portfolio.

GitHub Pages serves the files at `https://parrot-tries.github.io/`; canonical,
Open Graph, JSON-LD and `sitemap.xml` all point there until one of the free
domains resolves. The guestbook API runs on the Freebuff Worker, and the Pages
client calls it cross-origin (`guestbook.js`), so `worker.js` allows
`https://sugat.is-a.dev`, `https://sugat.is-a.bot`,
`https://parrot-tries.github.io` and its own host, and answers `OPTIONS`.

## Design rules

- Flat colours only. No colour ramps.
- Field-notes palette: paper `#f3efe6`, surface `#eae4d8`, ink `#14140f`, body
  ink `#454339`, forest `#1b2317` for the availability band and footer, moss
  accent `#55643b`, and sage `#b6c491` on forest.
- Bold sans headings with italic Instrument Serif accent words and serif leads.
- No pill shapes. Buttons, chips and cards use a 2px radius.
- No emoji icons. Weather and UI glyphs are inline SVG.
- No fake reviews, fake metrics or customer counters. The hero ledger is
  measured in the visitor's own browser from the Performance API, and every
  project outcome is a shipped count or size.
- No scroll-jacking, parallax or cursor effects.
- Motion is limited to short colour and border transitions on hover and focus.
  All of it is switched off under `prefers-reduced-motion`.
- Body text and labels use system sans and system mono. Only Instrument Serif
  is self-hosted (`fonts/`), so the page makes no third-party font requests.
- No analytics, no cookies, no localStorage on the public pages.
- No em dashes in copy.

## Files

```
index.html            the page: hero, 01 Work (8 projects with case studies),
                      02 Services, 03 About, 04 Now, hire band, 05 Stack,
                      06 Map, 07 Guestbook, 08 Contact, footer
resume.html           printable résumé built on page.css, with print styles
styles.css            the design system
page.css              shared shell for the résumé, legal and utility pages
config.js             runtime values for the scripts: person (name, email,
                      time zone, pitch, places, provinces) and guestbook limits
app.js                NPT clocks, page ledger, copy buttons, section rail
                      scroll sync, stack tabs (keyboard + click), mobile menu,
                      province-to-globe hover sync, footer year
globe.js              hand-drawn canvas globe, drag to turn, zoom to Nepal,
                      province pins, loads data only near the viewport
globe-worker.js       builds the globe typed arrays off the main thread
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

All readable page copy lives directly in `index.html` (and `resume.html`) so
search engines can index it without running JavaScript. Edit the markup there.

`config.js` only holds the values the scripts need:

- `person`: name, email, time zone, pitch, places and provinces.
- `guestbook`: heading, hint and length limits.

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

## Search engines and IndexNow

`robots.txt` allows crawling and blocks `/api/`, `/moderate.html` and
`/moderate`. `sitemap.xml` lists the home page, the résumé, the five demos and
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
self-only: scripts, styles, images and connections all stay on the origin.

## The page

The page scrolls natively, with no snap points and no wheel interception. The
header is sticky, solid and compact, with a brand mark, section links, a
Contact button and a `<details>` menu below 980px.

- Header: numbered section links (01 Work to 07 Guestbook), a Contact button
  and a `<details>` menu below 980px.
- Section rail: fixed numbered index (01 Work to 08 Contact) on the left from
  1400px up. Scroll sync marks the current section with `aria-current="location"`
  and flips the rail to light ink over the forest band and footer.
- Hero: mono strip (Independent web developer / Kathmandu, Nepal, 27.7172 N,
  85.3240 E / 08 projects, index), bold headline with an italic accent ("by
  hand, then measures them."), one plain paragraph, three buttons (See the
  work, Get in touch, Résumé) and the live "Page ledger": transferred KB,
  requests, DOM nodes and third-party origins read from the browser's own
  Performance entries, plus Nepal time and availability. Nothing is sent
  anywhere.
- 01 Work: eight dossier sheets on surface paper, every cover on the left and
  body on the right. Each has a cover, meta row, title, lede, a "Measured"
  outcome strip, tags, Open and Source buttons, and a native `<details>` case
  study (problem, the challenge, what I built, stats, what's next).
- 02 Services: three full-width spec rows (01 Websites, 02 Web applications,
  03 Performance & accessibility): number, title and summary, and a bordered
  deliverables list, plus a footer note and a "Start a project" button.
- 03 About: large Instrument Serif lead, short bio, working method, a "View
  résumé" button and a quick-facts sheet.
- 04 Now: what is being built this month, with a live local clock card.
- Hire band: forest band with availability, a 2x2 role grid and a "Copy my
  pitch" button.
- 05 Stack: folder-style tabs attached to a bordered panel (Front-end 5,
  Back-end & data 3, Languages & systems 4) with arrow, Home and End key
  support. Without JavaScript the tab bar stays hidden and all three groups
  show as plain lists.
- 06 Map: canvas globe, facts, and the seven provinces of Nepal. Dragging turns
  the globe; the zoom button flies to Nepal; hovering or focusing a province
  row lights its pin. Data loads only when the section approaches the viewport.
- 07 Guestbook: form and wall backed by the Worker API.
- 08 Contact: paper letter card with a serif pitch, deliverables grid, large
  email link, copy button and résumé link, beside two blocks: "Studio & hours"
  facts and "Elsewhere" profiles.
- Footer: forest footer with a large serif wordmark, email link, section and
  more columns, and a three-part base line.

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
