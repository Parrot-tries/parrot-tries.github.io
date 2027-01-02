/* ------------------------------------------------------------------
   Page behavior for the static portfolio.

   Everything readable on the page is already in index.html, so this
   file only adds the live pieces: Kathmandu clocks, the page ledger,
   copy buttons, the case study and archive disclosures, and the mobile
   menu.
   No rendering, no trackers, no third-party requests.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var C = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  var P = (C && C.person) || {};

  function $(id) {
    return document.getElementById(id);
  }

  /* ---------- Kathmandu clocks ---------- */

  var TZ = P.timeZone || "Asia/Kathmandu";
  var clockEls = {
    hero: $("heroClock"),
    big: $("bigClock"),
    date: $("bigDate")
  };

  function makeFormat(opts) {
    try {
      return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: TZ }, opts));
    } catch (err) {
      return null;
    }
  }

  var fmtHM = makeFormat({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  var fmtHMS = makeFormat({
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  });
  var fmtDate = makeFormat({ weekday: "long", day: "numeric", month: "long", year: "numeric" });

  function setText(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function tickClocks() {
    var now = new Date();
    if (fmtHM) setText(clockEls.hero, fmtHM.format(now));
    if (fmtHMS) setText(clockEls.big, fmtHMS.format(now));
    if (fmtDate) setText(clockEls.date, fmtDate.format(now));
  }

  if (clockEls.hero || clockEls.big || clockEls.date) {
    tickClocks();
    window.setInterval(tickClocks, 1000);
  }

  /* ---------- page ledger: read this load's own browser timings ---------- */

  function formatCount(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function entryBytes(entry) {
    return entry.transferSize || entry.encodedBodySize || entry.decodedBodySize || 0;
  }

  function writeLedger() {
    var weightEl = $("pageWeight");
    var reqEl = $("pageRequests");
    var nodesEl = $("pageNodes");
    var thirdEl = $("pageThirdParty");
    if (!weightEl && !reqEl && !nodesEl && !thirdEl) return;

    var perf = window.performance;
    var nav = null;
    var resources = [];
    if (perf && typeof perf.getEntriesByType === "function") {
      var navs = perf.getEntriesByType("navigation");
      nav = navs && navs.length ? navs[0] : null;
      resources = perf.getEntriesByType("resource") || [];
    }

    var bytes = nav ? entryBytes(nav) : 0;
    var requests = 1;
    var thirdParty = 0;
    var origin = location.origin + "/";
    resources.forEach(function (entry) {
      bytes += entryBytes(entry);
      requests += 1;
      if (entry.name && entry.name.indexOf(origin) !== 0 && entry.name.indexOf("data:") !== 0) {
        thirdParty += 1;
      }
    });

    setText(weightEl, bytes > 0 ? (bytes / 1024).toFixed(1) : "n/a");
    setText(reqEl, formatCount(requests));
    setText(nodesEl, formatCount(document.getElementsByTagName("*").length));
    setText(thirdEl, formatCount(thirdParty));
  }

  function scheduleLedger() {
    window.setTimeout(writeLedger, 250);
  }

  if ($("pageWeight")) {
    if (document.readyState === "complete") {
      scheduleLedger();
    } else {
      window.addEventListener("load", scheduleLedger);
    }
    window.addEventListener("pageshow", function (event) {
      if (event.persisted) scheduleLedger();
    });
  }

  /* ---------- copy buttons ---------- */

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      if (ok) resolve();
      else reject(new Error("copy failed"));
    });
  }

  function reportCopy(statusEl, ok) {
    if (!statusEl) return;
    statusEl.textContent = ok ? "Copied to clipboard." : "Copy failed. Select the text and copy it.";
    window.clearTimeout(statusEl._copyTimer);
    statusEl._copyTimer = window.setTimeout(function () {
      statusEl.textContent = "";
    }, 3000);
  }

  document.addEventListener("click", function (event) {
    var btn = event.target && event.target.closest ? event.target.closest("[data-copy]") : null;
    if (!btn) return;
    var text = btn.getAttribute("data-copy");
    if (!text) return;
    var statusEl = $("copyStatus");
    copyText(text).then(
      function () {
        reportCopy(statusEl, true);
      },
      function () {
        reportCopy(statusEl, false);
      }
    );
  });

  if ($("pitchCopy")) {
    $("pitchCopy").addEventListener("click", function () {
      if (!P.pitch) return;
      copyText(P.pitch).then(
        function () {
          reportCopy($("pitchStatus"), true);
        },
        function () {
          reportCopy($("pitchStatus"), false);
        }
      );
    });
  }

  /* ---------- case study and archive disclosures ---------- */

  Array.prototype.forEach.call(document.querySelectorAll(".case-toggle"), function (button) {
    var panel = $(button.getAttribute("aria-controls"));
    if (!panel) return;
    var label = button.querySelector(".case-toggle-label");
    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      if (label) label.textContent = open ? "Hide case study" : "Read case study";
    });
  });

  var archiveToggle = $("archiveToggle");
  var archiveGrid = $("archiveGrid");
  if (archiveToggle && archiveGrid) {
    var archiveLabel = archiveToggle.querySelector(".archive-toggle-label");
    archiveToggle.addEventListener("click", function () {
      var open = archiveToggle.getAttribute("aria-expanded") !== "true";
      archiveToggle.setAttribute("aria-expanded", open ? "true" : "false");
      archiveGrid.hidden = !open;
      if (archiveLabel) archiveLabel.textContent = open ? "Hide archive" : "Show archive";
    });
  }

  /* ---------- footer year and the full-screen mobile menu ---------- */

  if ($("footerYear")) $("footerYear").textContent = String(new Date().getFullYear());

  var menu = document.querySelector("details.nav-menu");
  if (menu) {
    var root = document.documentElement;

    /* the overlay covers the page, so stop the page behind it from scrolling */
    menu.addEventListener("toggle", function () {
      root.classList.toggle("menu-open", menu.open);
    });
    menu.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a") : null;
      if (link) menu.removeAttribute("open");
    });
    document.addEventListener("click", function (event) {
      if (menu.hasAttribute("open") && !menu.contains(event.target)) {
        menu.removeAttribute("open");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.hasAttribute("open")) {
        menu.removeAttribute("open");
        var summary = menu.querySelector("summary");
        if (summary) summary.focus();
      }
    });
  }
})();
