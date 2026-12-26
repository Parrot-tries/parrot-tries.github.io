/* ------------------------------------------------------------------
   RUNTIME SETTINGS FOR THE INTERACTIVE PARTS OF THE SITE.

   All readable page copy now lives directly in index.html (and
   resume.html) so search engines can index it without running
   JavaScript. This file only holds the values the scripts need:
   clocks, the copy-my-pitch button, the globe pins and guestbook
   limits.
------------------------------------------------------------------ */

const SITE_CONFIG = {
  person: {
    name: "Sugat Bhattarai",
    email: "sugatbhattarai15@gmail.com",
    timeZone: "Asia/Kathmandu",
    pitch:
      "Sugat Bhattarai is a web developer in Kathmandu, Nepal, hand-building fast, accessible websites and web applications. Recent work includes Echo Forge, a local-first workspace history tool in Rust; AmbientVellum, a Tauri v2 ambient desktop engine now in Phase 1; Trace Zero, a browser verification platform in TypeScript; Signal, a curated web archive; Ghostcheck and Scriptguard, two developer and document QA tools; and Lore, a local-first Python wallpaper engine. Available for freelance projects, remote internships and junior front-end roles.",
    places: [
      { label: "Nepal", lat: 27.9, lon: 84.1 },
      { label: "Kathmandu", lat: 27.7172, lon: 85.324 },
      { label: "Dhumbarahi", lat: 27.7247, lon: 85.332 }
    ],
    /* Province capital coordinates for the dots and hover highlights
       on the globe. Names must match the rows in index.html. */
    provinces: [
      { name: "Koshi", lat: 26.4525, lon: 87.2718 },
      { name: "Madhesh", lat: 26.7288, lon: 85.9254 },
      { name: "Bagmati", lat: 27.4287, lon: 85.0322 },
      { name: "Gandaki", lat: 28.2096, lon: 83.9856 },
      { name: "Lumbini", lat: 27.87, lon: 82.52 },
      { name: "Karnali", lat: 28.6, lon: 81.6333 },
      { name: "Sudurpashchim", lat: 28.61, lon: 80.59 }
    ]
  },

  guestbook: {
    maxLength: 140,
    nameMaxLength: 40,
    empty: "No notes yet. Be the first to leave one."
  }
};
