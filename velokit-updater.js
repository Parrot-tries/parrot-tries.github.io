/* ------------------------------------------------------------------
   VeloKit updater.

   Reads the public GitHub Releases API for the VeloKit repository,
   compares the newest published release with the installed build in
   config.js, and refreshes the release ledger under the work grid.
   Falls back to the bundled record when GitHub is unreachable.

   Requests go straight to api.github.com with no token. The script
   builds every node with textContent, never innerHTML, because the
   release names come from outside this page.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var C = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  var V = (C && C.velokit) || {};
  var root = document.getElementById("velokitUpdater");
  if (!root) return;

  var cfg = {
    apiUrl:
      V.apiUrl || "https://api.github.com/repos/Parrot-tries/velokit/releases?per_page=6",
    releasesUrl: V.releasesUrl || "https://github.com/Parrot-tries/velokit/releases",
    installedVersion: V.installedVersion || "1.6.4",
    setupDownloadUrl:
      V.setupDownloadUrl ||
      "https://github.com/Parrot-tries/velokit/releases/latest/download/VeloKit-Setup.exe",
    fallback: V.latestFallback || {
      tag: "v1.6.4",
      name: "Beat-grid origin, count-in and metronome aligned to the song",
      publishedAt: "2026-12-31T03:59:20Z",
      url: "https://github.com/Parrot-tries/velokit/releases/tag/v1.6.4"
    }
  };

  var els = {
    status: document.getElementById("vuStatus"),
    statusText: document.getElementById("vuStatusText"),
    installed: document.getElementById("vuInstalled"),
    latest: document.getElementById("vuLatest"),
    published: document.getElementById("vuPublished"),
    channel: document.getElementById("vuChannel"),
    notes: document.getElementById("vuNotes"),
    releaseLink: document.getElementById("vuReleaseLink"),
    download: document.getElementById("vuDownload"),
    check: document.getElementById("vuCheck"),
    note: document.getElementById("vuNote")
  };

  var dateFmt = null;
  try {
    dateFmt = new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });
  } catch (err) {
    dateFmt = null;
  }

  function setText(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  /* "v1.2.3-beta.1" -> [1, 2, 3]; anything unparseable sorts lowest. */
  function parseVersion(raw) {
    var clean = String(raw || "")
      .trim()
      .replace(/^v/i, "")
      .split(/[-+]/)[0];
    var parts = clean.split(".").map(function (part) {
      var n = parseInt(part, 10);
      return isNaN(n) || n < 0 ? 0 : n;
    });
    while (parts.length < 3) parts.push(0);
    return parts.slice(0, 3);
  }

  function compareVersions(a, b) {
    var left = parseVersion(a);
    var right = parseVersion(b);
    for (var i = 0; i < 3; i += 1) {
      if (left[i] !== right[i]) return left[i] > right[i] ? 1 : -1;
    }
    return 0;
  }

  function tagLabel(version) {
    var text = String(version || "").trim();
    if (!text) return "v0.0.0";
    return /^v/i.test(text) ? "v" + text.slice(1) : "v" + text;
  }

  function formatDate(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return "Date unknown";
    if (dateFmt) return dateFmt.format(date);
    return date.toISOString().slice(0, 10);
  }

  function setStatus(kind, message) {
    if (els.status) {
      els.status.classList.toggle("is-offline", kind === "offline");
    }
    setText(els.statusText, message);
  }

  function statusFor(latest, installed) {
    var order = compareVersions(latest.tag, installed);
    if (order > 0) {
      return (
        "Update available · " +
        tagLabel(latest.tag) +
        " replaces " +
        tagLabel(installed)
      );
    }
    if (order < 0) {
      return (
        "Ahead of GitHub · installed " +
        tagLabel(installed) +
        ", latest release " +
        tagLabel(latest.tag)
      );
    }
    return "Up to date · " + tagLabel(latest.tag) + " is the latest release";
  }

  function buildNoteItem(release) {
    var li = document.createElement("li");
    var a = document.createElement("a");
    a.href = release.url;
    a.target = "_blank";
    a.rel = "noopener";

    var version = document.createElement("span");
    version.className = "vu-version";
    version.textContent = tagLabel(release.tag);

    var name = document.createElement("span");
    name.className = "vu-name";
    name.textContent = release.name || "Release " + tagLabel(release.tag);

    var date = document.createElement("time");
    date.className = "vu-date";
    if (release.publishedAt) date.setAttribute("datetime", release.publishedAt);
    date.textContent = formatDate(release.publishedAt);

    a.appendChild(version);
    a.appendChild(name);
    a.appendChild(date);
    li.appendChild(a);
    return li;
  }

  function renderReleases(releases) {
    if (!els.notes) return;
    while (els.notes.firstChild) els.notes.removeChild(els.notes.firstChild);
    releases.slice(0, 3).forEach(function (release) {
      els.notes.appendChild(buildNoteItem(release));
    });
  }

  function render(latest, releases, offline) {
    setText(els.installed, tagLabel(cfg.installedVersion));
    setText(els.latest, tagLabel(latest.tag));
    setText(els.published, formatDate(latest.publishedAt));
    if (els.published && latest.publishedAt) {
      els.published.setAttribute("title", latest.publishedAt);
    }
    setText(els.channel, latest.prerelease ? "Pre-release" : "Stable");
    if (els.releaseLink) els.releaseLink.href = latest.url;
    if (els.download) els.download.href = cfg.setupDownloadUrl;
    renderReleases(releases);
    setStatus(
      offline ? "offline" : "online",
      offline
        ? "GitHub unreachable · showing bundled " + tagLabel(latest.tag) + " record"
        : statusFor(latest, cfg.installedVersion)
    );
  }

  function normalizeRelease(raw) {
    return {
      tag: String(raw.tag_name || raw.tag || ""),
      name: String(raw.name || ""),
      url: String(raw.html_url || raw.url || cfg.releasesUrl),
      publishedAt: String(raw.published_at || raw.publishedAt || ""),
      prerelease: Boolean(raw.prerelease)
    };
  }

  function fallback() {
    var latest = normalizeRelease(cfg.fallback);
    render(latest, [latest], true);
  }

  var requestSeq = 0;

  function refresh(manual) {
    var seq = (requestSeq += 1);
    var button = els.check;

    if (typeof window.fetch !== "function") {
      fallback();
      return;
    }

    if (button && manual) {
      button.disabled = true;
      button.textContent = "Checking…";
    }

    var params = [];
    if (manual) params.push("_=" + Date.now());
    params.push("cb=" + Math.random().toString(36).slice(2));
    var url = cfg.apiUrl + (cfg.apiUrl.indexOf("?") === -1 ? "?" : "&") + params.join("&");

    window
      .fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-store"
      })
      .then(function (response) {
        if (!response.ok) throw new Error("GitHub returned " + response.status);
        return response.json();
      })
      .then(function (data) {
        if (seq !== requestSeq) return;
        if (!Array.isArray(data)) throw new Error("Unexpected release payload");
        var releases = data
          .filter(function (item) {
            return item && !item.draft && item.tag_name;
          })
          .map(normalizeRelease);
        if (!releases.length) throw new Error("No published releases");
        /* The API lists newest first, but sort by version so the banner
           never depends on publish order when a hotfix is backported. */
        releases.sort(function (a, b) {
          return compareVersions(b.tag, a.tag);
        });
        var latest = releases[0];
        render(latest, releases, false);
        if (els.note) {
          els.note.textContent =
            "Checked against the public GitHub Releases API from this browser. " +
            (latest.prerelease ? "Newest entry is marked pre-release." : "Newest entry is a stable release.");
        }
      })
      .catch(function () {
        if (seq !== requestSeq) return;
        fallback();
        if (manual && els.note) {
          els.note.textContent =
            "GitHub could not be reached from this browser. Showing the bundled " +
            tagLabel(cfg.fallback.tag) +
            " record; the release notes link still works.";
        }
      })
      .then(function () {
        if (button && manual && seq === requestSeq) {
          button.disabled = false;
          button.textContent = "Check for updates";
        }
      });
  }

  if (els.check) {
    els.check.addEventListener("click", function () {
      refresh(true);
    });
  }

  refresh(false);
})();
