/* ------------------------------------------------------------------
   Page logic: draws every section from config.js, runs the Kathmandu
   clocks, wires the copy buttons and closes the mobile menu.
   No animation, no trackers, no third-party requests.
------------------------------------------------------------------ */
(function () {
  "use strict";

  var C = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  if (!C) return;

  var P = C.person || {};
  var $ = function (id) {
    return document.getElementById(id);
  };

  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return ESC[c];
    });
  }

  function isExternal(url) {
    return /^https?:\/\//i.test(url);
  }

  function linkAttrs(url) {
    return isExternal(url) ? ' target="_blank" rel="noopener"' : "";
  }

  /* ---------- hero ---------- */

  if ($("heroLede") && P.intro) $("heroLede").textContent = P.intro;
  if ($("heroStatus") && P.availability && P.availability.label) {
    $("heroStatus").textContent = P.availability.label;
  }

  /* ---------- work ---------- */

  function projectHTML(w, i) {
    var num = String(i + 1).padStart(2, "0");
    var tags = (w.tags || [])
      .map(function (t) {
        return "<li>" + esc(t) + "</li>";
      })
      .join("");
    var did = (w.did || [])
      .map(function (d) {
        return "<li>" + esc(d) + "</li>";
      })
      .join("");
    var stats = (w.stats || [])
      .map(function (s) {
        return "<div><dt>" + esc(s.k) + "</dt><dd>" + esc(s.v) + "</dd></div>";
      })
      .join("");
    var links = "";
    if (w.live) {
      links +=
        '<a class="btn btn-solid" href="' +
        esc(w.live) +
        '"' +
        linkAttrs(w.live) +
        ">Open project</a>";
    }
    if (w.repo) {
      links +=
        '<a class="btn btn-outline" href="' +
        esc(w.repo) +
        '" target="_blank" rel="noopener">Source</a>';
    }

    return (
      '<article class="project" id="project-' +
      esc(w.id) +
      '">' +
      '<figure class="project-media">' +
      '<img src="' +
      esc(w.image) +
      '" alt="' +
      esc(w.imageAlt || w.title) +
      '" width="1280" height="800" loading="lazy" decoding="async" />' +
      "</figure>" +
      '<div class="project-body">' +
      '<p class="project-meta"><span>' +
      num +
      '</span><span class="sep">/</span><span>' +
      esc(w.kind) +
      '</span><span class="sep">/</span><span>' +
      esc(w.year) +
      "</span></p>" +
      "<h3>" +
      esc(w.title) +
      "</h3>" +
      '<p class="project-lede">' +
      esc(w.lede) +
      "</p>" +
      '<p class="project-outcome">' +
      esc(w.outcome) +
      "</p>" +
      '<ul class="project-tags">' +
      tags +
      "</ul>" +
      '<div class="project-links">' +
      links +
      "</div>" +
      '<details class="case-notes">' +
      "<summary>Case notes</summary>" +
      '<div class="case-body">' +
      '<div class="case-block"><h4>Problem</h4><p>' +
      esc(w.problem) +
      "</p></div>" +
      '<div class="case-block"><h4>The hard part</h4><p>' +
      esc(w.hard) +
      "</p></div>" +
      '<div class="case-block"><h4>What I built</h4><ul>' +
      did +
      "</ul></div>" +
      '<dl class="case-stats">' +
      stats +
      "</dl>" +
      '<div class="case-block"><h4>Next</h4><p>' +
      esc(w.next) +
      "</p></div>" +
      "</div>" +
      "</details>" +
      "</div>" +
      "</article>"
    );
  }

  if ($("workList") && C.work) {
    $("workList").innerHTML = (C.work.items || []).map(projectHTML).join("");
  }
  if ($("workIntro") && C.work) $("workIntro").textContent = C.work.intro || "";

  /* ---------- about ---------- */

  if (C.about) {
    if ($("aboutLead")) $("aboutLead").textContent = C.about.lead || "";
    if ($("aboutBody")) {
      $("aboutBody").innerHTML = (C.about.paragraphs || [])
        .map(function (p) {
          return "<p>" + esc(p) + "</p>";
        })
        .join("");
    }
    if ($("aboutMethod")) {
      $("aboutMethod").innerHTML = (C.about.method || [])
        .map(function (m) {
          return "<li>" + esc(m) + "</li>";
        })
        .join("");
    }
    if ($("aboutFacts")) {
      $("aboutFacts").innerHTML = (C.about.facts || [])
        .map(function (f) {
          return "<div><dt>" + esc(f.k) + "</dt><dd>" + esc(f.v) + "</dd></div>";
        })
        .join("");
    }
  }

  /* ---------- now ---------- */

  if ($("nowList") && C.now) {
    $("nowList").innerHTML = (C.now.items || [])
      .map(function (item) {
        return "<div><dt>" + esc(item.k) + "</dt><dd>" + esc(item.v) + "</dd></div>";
      })
      .join("");
  }

  /* ---------- hiring band ---------- */

  if (C.hiring) {
    if ($("hireKicker")) $("hireKicker").textContent = C.hiring.kicker || "";
    if ($("hireTitle")) $("hireTitle").textContent = C.hiring.title || "";
    if ($("hireText")) $("hireText").textContent = C.hiring.text || "";
    if ($("hireMail")) {
      $("hireMail").textContent = C.hiring.mailLabel || "Email me";
      if (P.email) $("hireMail").href = "mailto:" + P.email;
    }
    if ($("pitchCopy")) $("pitchCopy").textContent = C.hiring.copyLabel || "Copy my pitch";
    if ($("hireRoles")) {
      $("hireRoles").innerHTML = (C.hiring.roles || [])
        .map(function (r) {
          return "<li>" + esc(r) + "</li>";
        })
        .join("");
    }
  }

  /* ---------- stack ---------- */

  if ($("stackList") && C.stack) {
    $("stackList").innerHTML = (C.stack.tools || [])
      .map(function (t) {
        var use = /^use$/i.test(t.state || "");
        return (
          '<li class="stack-row">' +
          '<div class="stack-top"><h3>' +
          esc(t.name) +
          '</h3><span class="state' +
          (use ? " is-use" : "") +
          '">' +
          esc(t.state || "") +
          "</span></div>" +
          '<p class="stack-role">' +
          esc(t.role) +
          "</p>" +
          '<p class="stack-note">' +
          esc(t.note) +
          "</p>" +
          "</li>"
        );
      })
      .join("");
  }
  if ($("stackIntro") && C.stack) $("stackIntro").textContent = C.stack.intro || "";

  /* ---------- map: provinces ---------- */

  if ($("provinceGrid") && P.provinces) {
    $("provinceGrid").innerHTML = P.provinces
      .map(function (prov, index) {
        return (
          '<li class="province" tabindex="0" data-province="' +
          index +
          '">' +
          "<h4>" +
          esc(prov.name) +
          "</h4>" +
          '<p class="capital">Capital: ' +
          esc(prov.capital) +
          "</p>" +
          '<p class="cities">' +
          esc((prov.cities || []).join(", ")) +
          "</p>" +
          '<p class="districts">' +
          esc(prov.districts) +
          " districts</p>" +
          "</li>"
        );
      })
      .join("");

    var rows = $("provinceGrid").querySelectorAll(".province");
    function focusProvince(index) {
      document.dispatchEvent(new CustomEvent("globe:focus", { detail: index }));
    }
    Array.prototype.forEach.call(rows, function (row) {
      var index = parseInt(row.getAttribute("data-province"), 10);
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

  /* ---------- guestbook intro ---------- */

  if ($("guestbookIntro") && C.guestbook) {
    $("guestbookIntro").textContent = C.guestbook.intro || "";
  }

  /* ---------- contact ---------- */

  if (C.contact) {
    if ($("contactText")) $("contactText").textContent = C.contact.text || "";
    if ($("contactCan")) {
      $("contactCan").innerHTML = (C.contact.can || [])
        .map(function (item) {
          return "<li>" + esc(item) + "</li>";
        })
        .join("");
    }
    if ($("mailLink") && C.contact.email) {
      $("mailLink").textContent = C.contact.email;
      $("mailLink").href = "mailto:" + C.contact.email;
    }
    if ($("copyMail") && C.contact.email) {
      $("copyMail").setAttribute("data-copy", C.contact.email);
    }
    if ($("contactAddress")) $("contactAddress").textContent = C.contact.address || "";
    if ($("contactHours")) $("contactHours").textContent = C.contact.hours || "";
    if ($("contactNote")) $("contactNote").textContent = C.contact.note || "";
  }

  if ($("socialList") && P.socials) {
    $("socialList").innerHTML = P.socials
      .map(function (s) {
        var control = s.url
          ? '<a href="' +
            esc(s.url) +
            '"' +
            (isExternal(s.url) ? ' target="_blank" rel="noopener"' : "") +
            ">" +
            esc(s.handle) +
            "</a>"
          : '<button type="button" data-copy="' + esc(s.handle) + '">' + esc(s.handle) + "</button>";
        return (
          '<li class="social-row"><span class="social-label">' +
          esc(s.label) +
          "</span>" +
          control +
          "</li>"
        );
      })
      .join("");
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

  /* ---------- footer year + mobile menu ---------- */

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
