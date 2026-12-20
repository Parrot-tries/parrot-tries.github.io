/* ------------------------------------------------------------------
   Page behavior for the static portfolio.

   Everything readable on the page is already in index.html, so this
   file only adds the live pieces: Kathmandu clocks, copy buttons,
   the mobile menu, and the province-to-globe hover sync.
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
