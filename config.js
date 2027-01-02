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
      "Sugat Bhattarai is a product and systems-minded developer in Kathmandu, Nepal, building fast web apps and local-first tools. He uses plain HTML, CSS and JavaScript when that is enough, and TypeScript, Next.js, Rust or Python when the problem demands more. Recent work includes VeloKit, a browser and Windows drum practice studio with a Rust core; Aether, local-first codebase intelligence; Scriptguard, a PDF integrity checker; Echo Forge, local workspace history; Trace Zero, browser verification; AmbientVellum, a Tauri desktop engine; and Lore, a local wallpaper engine. Available for freelance product builds, remote internships and full-stack or software engineering roles."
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
    installedVersion: "1.7.0",
    setupDownloadUrl:
      "https://github.com/Parrot-tries/velokit/releases/latest/download/VeloKit-Setup.exe",
    portableDownloadUrl:
      "https://github.com/Parrot-tries/velokit/releases/latest/download/VeloKit-Portable.exe",
    latestFallback: {
      tag: "v1.7.0",
      name: "Rust core, parity harness and WebAssembly boundary",
      publishedAt: "2027-01-02T03:45:33Z",
      url: "https://github.com/Parrot-tries/velokit/releases/tag/v1.7.0"
    }
  }
};
