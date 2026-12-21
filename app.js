/* ------------------------------------------------------------------
   Page behavior for the static portfolio.

   Everything readable on the page is already in index.html, so this
   file only adds the live pieces: Kathmandu clocks, the page ledger,
   copy buttons, the section rail, the mobile menu, the stack tabs
   and the province-to-globe hover sync.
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
    date: $("bigDate"),
    map: $("mapClock")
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
    if (fmtHM) {
      var hm = fmtHM.format(now);
      setText(clockEls.hero, hm);
      setText(clockEls.map, hm);
    }
    if (fmtHMS) setText(clockEls.big, fmtHMS.format(now));
    if (fmtDate) setText(clockEls.date, fmtDate.format(now));
  }

  if (clockEls.hero || clockEls.big || clockEls.map) {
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

  /* ---------- section rail: mark the chapter in view ---------- */

  var rail = document.querySelector(".section-rail");
  if (rail) {
    var railLinks = Array.prototype.slice.call(rail.querySelectorAll('a[href^="#"]'));
    var railSections = railLinks.map(function (link) {
      return document.getElementById(link.getAttribute("href").slice(1));
    });
    var railQueued = false;

    var syncRail = function () {
      railQueued = false;
      var doc = document.documentElement;
      var probe = window.pageYOffset + window.innerHeight * 0.42;
      var active = 0;
      railSections.forEach(function (section, i) {
        if (!section) return;
        var top = section.getBoundingClientRect().top + window.pageYOffset;
        if (top <= probe) active = i;
      });
      if (window.innerHeight + window.pageYOffset >= doc.scrollHeight - 4) {
        active = railLinks.length - 1;
      }
      /* over the forest band and footer the rail flips to light ink */
      var midY = window.pageYOffset + window.innerHeight * 0.5;
      var overDark = ["#hire", ".site-footer"].some(function (sel) {
        var el = document.querySelector(sel);
        if (!el) return false;
        var rect = el.getBoundingClientRect();
        var top = rect.top + window.pageYOffset;
        return midY >= top && midY <= top + rect.height;
      });
      rail.classList.toggle("is-dark", overDark);
      railLinks.forEach(function (link, i) {
        var on = i === active;
        link.classList.toggle("is-active", on);
        if (on) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };

    var queueRail = function () {
      if (railQueued) return;
      railQueued = true;
      window.requestAnimationFrame(syncRail);
    };

    window.addEventListener("scroll", queueRail, { passive: true });
    window.addEventListener("resize", queueRail);
    syncRail();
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

  /* ---------- province rows light their capital on the globe ---------- */

  var rows = document.querySelectorAll("#provinceGrid .province");
  if (rows.length) {
    function focusProvince(index) {
      document.dispatchEvent(new CustomEvent("globe:focus", { detail: index }));
    }
    Array.prototype.forEach.call(rows, function (row) {
      var index = parseInt(row.getAttribute("data-province"), 10);
      if (isNaN(index)) return;
      row.addEventListener("mouseenter", function () {
        focusProvince(index);
      });
      row.addEventListener("mouseleave", function () {
        focusProvince(-1);
      });
      row.addEventListener("focus", function () {
        focusProvince(index);
      });
      row.addEventListener("blur", function () {
        focusProvince(-1);
      });
    });
  }

  /* ---------- stack tabs: the list works without JS, tabs layer on top ---------- */

  var tablist = document.querySelector(".stack-tabs");
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (tab) {
      return document.getElementById(tab.getAttribute("aria-controls"));
    });
    var tabsReady = tabs.length > 0 && panels.every(function (panel) {
      return panel !== null;
    });
    if (tabsReady) {
      var selectTab = function (index, moveFocus) {
        tabs.forEach(function (tab, i) {
          var selected = i === index;
          tab.setAttribute("aria-selected", selected ? "true" : "false");
          tab.setAttribute("tabindex", selected ? "0" : "-1");
          panels[i].hidden = !selected;
        });
        if (moveFocus) tabs[index].focus();
      };
      tablist.removeAttribute("hidden");
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () {
          selectTab(i, false);
        });
        tab.addEventListener("keydown", function (event) {
          var next = null;
          if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
          else if (event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
          else if (event.key === "Home") next = 0;
          else if (event.key === "End") next = tabs.length - 1;
          if (next !== null) {
            event.preventDefault();
            selectTab(next, true);
          }
        });
      });
      selectTab(0, false);
    }
  }

  /* ---------- footer year and mobile menu ---------- */

  if ($("footerYear")) $("footerYear").textContent = String(new Date().getFullYear());

  var menu = document.querySelector("details.nav-menu");
  if (menu) {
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
      }
    });
  }
})();
