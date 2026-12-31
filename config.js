/* ------------------------------------------------------------------
   RUNTIME SETTINGS FOR THE INTERACTIVE PARTS OF THE SITE.

   All readable page copy now lives directly in index.html (and
   resume.html) so search engines can index it without running
   JavaScript. This file only holds the values the scripts need:
   clocks, the copy-my-pitch button, guestbook limits and the
   VeloKit release channel.
------------------------------------------------------------------ */

const SITE_CONFIG = {
  person: {
    name: "Sugat Bhattarai",
    email: "sugatbhattarai15@gmail.com",
    timeZone: "Asia/Kathmandu",
    pitch:
      "Sugat Bhattarai is a web developer in Kathmandu, Nepal, hand-building fast, accessible websites and web applications. Recent work includes Echo Forge, a local-first workspace history tool in Rust; Aether, local-first codebase intelligence in Rust; VeloKit, an open-source browser and Windows drum practice studio in TypeScript and Rust; AmbientVellum, a Tauri v2 ambient desktop engine now in Phase 1; Trace Zero, a browser verification platform in TypeScript; Signal, a curated web archive; Ghostcheck and Scriptguard, two developer and document QA tools; and Lore, a local-first Python wallpaper engine. Available for freelance projects, remote internships and junior front-end roles."
  },

  guestbook: {
    maxLength: 140,
    nameMaxLength: 40,
    empty: "No notes yet. Be the first to leave one."
  },

  /* VeloKit release channel. installedVersion is the build the portfolio
     speaks for; latestFallback is what the page ships with when GitHub
     cannot be reached. Keep both in step with a new GitHub release. */
  velokit: {
    repo: "Parrot-tries/velokit",
    apiUrl: "https://api.github.com/repos/Parrot-tries/velokit/releases?per_page=6",
    releasesUrl: "https://github.com/Parrot-tries/velokit/releases",
    sourceUrl: "https://github.com/Parrot-tries/velokit",
    installedVersion: "1.6.4",
    setupDownloadUrl:
      "https://github.com/Parrot-tries/velokit/releases/latest/download/VeloKit-Setup.exe",
    portableDownloadUrl:
      "https://github.com/Parrot-tries/velokit/releases/latest/download/VeloKit-Portable.exe",
    latestFallback: {
      tag: "v1.6.4",
      name: "Beat-grid origin, count-in and metronome aligned to the song",
      publishedAt: "2026-12-31T03:59:20Z",
      url: "https://github.com/Parrot-tries/velokit/releases/tag/v1.6.4"
    }
  }
};
