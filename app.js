/* ------------------------------------------------------------------
   Page logic: draws every section from config.js, runs the clocks,
   the scroll reveals, the cursor, the copy button and the nav state.
------------------------------------------------------------------ */
(function () {
  "use strict";

  /* config.js declares SITE_CONFIG with const, so it is a global binding
     and not a property on window. Read the binding itself. */
  var C = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  if (!C) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) {
    return document.getElementById(id);
  };

  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return ESC[c];
    });
  }

  /* ---------- text ---------- */

  function renderText() {
    var p = C.person || {};

    if ($("heroStatus") && p.availability) $("heroStatus").textContent = p.availability.label;
    if ($("heroLede") && p.intro) $("heroLede").textContent = p.intro;
    if ($("heroNote") && p.heroNote) $("heroNote").textContent = p.heroNote;

    if ($("heroLinks")) {
      $("heroLinks").innerHTML = (p.socials || [])
        .filter(function (s) {
          return s.copy || (s.url && s.url.indexOf("mailto:") !== 0);
        })
        .map(function (s) {
          if (s.copy) {
            return (
              '<button class="hero-link" type="button" data-copy="' + esc(s.handle) +
              '" title="Copy my ' + esc(s.label) + ' name">' +
              esc(s.label) + "<span>" + esc(s.handle) + "</span></button>"
            );
          }
          return (
            '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">' +
            esc(s.label) + "<span>" + esc(s.handle || "") + "</span></a>"
          );
        })
        .join("");
    }

    var pitch = p.pitch || "";
    if (pitch) {
      ["pitchCopy", "pitchCopyHero"].forEach(function (id) {
        var btn = $(id);
        if (!btn) return;
        btn.setAttribute("data-copy", pitch);
        btn.setAttribute("data-copy-toast", "Pitch copied. Paste it into an email.");
      });
    }

    if (C.receipts && $("receipts")) {
      $("receipts").innerHTML = C.receipts
        .map(function (r) {
          return (
            '<div class="receipt"><b>' + esc(r.value) + "</b>" +
            "<span>" + esc(r.label) + "</span></div>"
          );
        })
        .join("");
    }

    var h = C.hiring || {};
    if ($("hireKicker") && h.kicker) $("hireKicker").textContent = h.kicker;
    if ($("hireTitleA") && h.titleA) $("hireTitleA").textContent = h.titleA;
    if ($("hireTitleB") && h.titleB) $("hireTitleB").textContent = h.titleB;
    if ($("hireText") && h.text) $("hireText").textContent = h.text;
    if ($("hireMail") && p.email) {
      $("hireMail").textContent = h.mailLabel || "Email me";
      $("hireMail").href = "mailto:" + p.email;
    }
    if ($("pitchCopyLabel") && h.copyLabel) $("pitchCopyLabel").textContent = h.copyLabel;
    if ($("hireRoles") && h.roles) {
      $("hireRoles").innerHTML = h.roles
        .map(function (r) {
          return '<li><span>' + esc(r) + "</span></li>";
        })
        .join("");
    }

    var a = C.about || {};
    if ($("aboutLead")) $("aboutLead").textContent = a.lead || "";
    if ($("aboutBody")) {
      $("aboutBody").className = "about-body";
      var aboutHTML = (a.paragraphs || [])
        .map(function (t) {
          return "<p>" + esc(t) + "</p>";
        })
        .join("");
      if (a.method && a.method.length) {
        aboutHTML +=
          '<div class="about-method">' +
          '<p class="k">How I work</p><ul>' +
          a.method
            .map(function (m) {
              return "<li>" + esc(m) + "</li>";
            })
            .join("") +
          "</ul></div>";
      }
      $("aboutBody").innerHTML = aboutHTML;
    }
    if ($("aboutFacts")) {
      $("aboutFacts").innerHTML = (a.facts || [])
        .map(function (f) {
          return "<div><dt>" + esc(f.k) + "</dt><dd>" + esc(f.v) + "</dd></div>";
        })
        .join("");
    }

    if ($("nowList") && C.now) {
      $("nowList").innerHTML = (C.now.items || [])
        .map(function (i) {
          return "<div><dt>" + esc(i.k) + "</dt><dd>" + esc(i.v) + "</dd></div>";
        })
        .join("");
    }

    if ($("workIntro") && C.work) $("workIntro").textContent = C.work.intro || "";
    if ($("workList") && C.work) {
      $("workList").innerHTML = (C.work.items || [])
        .map(function (w, i) {
          var n = String(i + 1).padStart(2, "0");
          var tags = (w.tags || [])
            .map(function (t) {
              return "<li>" + esc(t) + "</li>";
            })
            .join("");
          var link = w.live
            ? '<a class="work-link" href="' + esc(w.live) + '" target="_blank" rel="noopener">Open</a>'
            : '<span class="work-link is-muted">You are here</span>';
          var did = (w.did || [])
            .map(function (d) {
              return "<li>" + esc(d) + "</li>";
            })
            .join("");
          var stats = (w.stats || [])
            .map(function (s) {
              return '<div><dt>' + esc(s.k) + "</dt><dd>" + esc(s.v) + "</dd></div>";
            })
            .join("");
          return (
            '<article class="work-row work-case reveal">' +
            '<p class="work-index">' + n + "</p>" +
            '<div class="work-main">' +
            '<div class="work-head"><div>' +
            "<h3>" + esc(w.title) + "</h3>" +
            '<p class="work-kind">' + esc(w.kind || "") + " · " + esc(w.role || "") + "</p>" +
            "</div>" +
            '<div class="work-side"><span class="work-year">' + esc(w.year) + "</span>" + link + "</div></div>" +
            (w.lede ? '<p class="work-lede">' + esc(w.lede) + "</p>" : "") +
            '<div class="case-grid">' +
            (w.problem
              ? '<div class="case-block"><p class="case-k">The problem</p><p>' + esc(w.problem) + "</p></div>"
              : "") +
            (w.hard
              ? '<div class="case-block"><p class="case-k">The hard part</p><p>' + esc(w.hard) + "</p></div>"
              : "") +
            "</div>" +
            (did ? '<div class="case-block"><p class="case-k">What I did</p><ul class="case-list">' + did + "</ul></div>" : "") +
            (stats ? '<dl class="case-stats">' + stats + "</dl>" : "") +
            (w.next ? '<p class="case-next"><span>Next</span> ' + esc(w.next) + "</p>" : "") +
            '<div class="work-foot"><ul class="work-tags">' + tags + "</ul></div>" +
            "</div>" +
            "</article>"
          );
        })
        .join("");
    }

    if ($("stackIntro") && C.stack) $("stackIntro").textContent = C.stack.intro || "";
    if ($("stackGrid") && C.stack) {
      $("stackGrid").innerHTML = (C.stack.groups || [])
        .map(function (g) {
          var items = (g.items || [])
            .map(function (t) {
              return "<li>" + esc(t) + "</li>";
            })
            .join("");
          return (
            '<article class="stack-card reveal">' +
            '<div class="stack-top"><h3>' + esc(g.name) + "</h3>" +
            '<span class="stack-state' + (g.state === "Use" ? " is-use" : "") + '">' + esc(g.state) + "</span></div>" +
            (g.desc ? '<p class="stack-desc">' + esc(g.desc) + "</p>" : "") +
            '<ul class="stack-items">' + items + "</ul></article>"
          );
        })
        .join("");
    }

    if ($("guestbookIntro") && C.guestbook) $("guestbookIntro").textContent = C.guestbook.intro || "";
    if ($("contactText") && C.contact) $("contactText").textContent = C.contact.text || "";
    if ($("contactCan") && C.contact) {
      $("contactCan").innerHTML = (C.contact.can || [])
        .map(function (t) {
          return "<li>" + esc(t) + "</li>";
        })
        .join("");
    }
    if ($("mailLink") && p.email) {
      $("mailLink").textContent = p.email;
      $("mailLink").href = "mailto:" + p.email;
    }
    if ($("copyMail") && p.email) $("copyMail").setAttribute("data-copy", p.email);

    if ($("contactLinks")) {
      $("contactLinks").innerHTML = (p.socials || [])
        .map(function (s) {
          var inner =
            '<span class="label">' + esc(s.label) + "</span>" +
            '<span class="handle">' + esc(s.handle || "") + "</span>";
          if (s.copy) {
            return (
              '<li><button class="contact-row" type="button" data-copy="' + esc(s.handle) +
              '" title="Copy my ' + esc(s.label) + ' name">' + inner + "</button></li>"
            );
          }
          var ext = String(s.url).indexOf("http") === 0;
          return (
            '<li><a href="' + esc(s.url) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" +
            inner + "</a></li>"
          );
        })
        .join("");
    }

    if ($("footerYear")) $("footerYear").textContent = String(new Date().getFullYear());

    if (document.title && C.meta && C.meta.title) document.title = C.meta.title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc && C.meta && C.meta.description) desc.setAttribute("content", C.meta.description);
  }

  /* ---------- clocks ---------- */

  var tz = (C.person && C.person.timeZone) || "Asia/Kathmandu";

  function parts(date) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    var out = {};
    fmt.formatToParts(date).forEach(function (p) {
      out[p.type] = p.value;
    });
    return out;
  }

  function tick() {
    var now = new Date();
    var t = parts(now);
    var hh = t.hour === "24" ? "00" : t.hour;

    if ($("heroTimeClock")) $("heroTimeClock").textContent = hh + ":" + t.minute + ":" + t.second;
    if ($("bigClock")) $("bigClock").firstChild.nodeValue = hh + ":" + t.minute;
    if ($("bigClockSec")) $("bigClockSec").textContent = t.second;
    if ($("bigDate")) {
      $("bigDate").textContent = t.weekday + " " + t.day + " " + t.month + " " + t.year;
    }
    if ($("mapClock")) $("mapClock").textContent = hh + ":" + t.minute;

    var dayPart = Math.round(((Number(hh) * 60 + Number(t.minute)) / 1440) * 1000) / 10;
    if ($("dayBar")) $("dayBar").style.width = dayPart + "%";
    if ($("dayBarNote")) {
      var mins = (Number(hh) * 60 + Number(t.minute));
      var left = 1440 - mins;
      $("dayBarNote").textContent =
        Math.floor(mins / 60) + "h " + (mins % 60) + "m into the day · " +
        Math.floor(left / 60) + "h " + (left % 60) + "m left";
    }
  }

  /* ---------- nav, progress, header ---------- */

  function navSetup() {
    var links = Array.prototype.slice.call(document.querySelectorAll(".bar-nav a"));
    var sections = links
      .map(function (a) {
        var id = a.getAttribute("href").slice(1);
        return { a: a, el: document.getElementById(id) };
      })
      .filter(function (x) {
        return x.el;
      });

    if (!("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("href") === "#" + en.target.id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach(function (s) {
      io.observe(s.el);
    });
  }

  function scrollSetup() {
    var bar = $("progressBar");
    var header = document.querySelector(".bar");
    var queued = false;

    function draw() {
      queued = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var part = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = "scaleX(" + part + ")";
      if (header) header.classList.toggle("is-stuck", window.scrollY > 24);
    }

    window.addEventListener(
      "scroll",
      function () {
        if (queued) return;
        queued = true;
        requestAnimationFrame(draw);
      },
      { passive: true }
    );
    window.addEventListener("resize", draw);
    draw();
  }

  /* ---------- reveal ---------- */

  function revealSetup() {
    var els = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(els, function (el) {
        el.classList.add("is-in");
      });
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          var el = en.target;
          var siblings = Array.prototype.slice.call(el.parentElement.children).indexOf(el);
          el.style.transitionDelay = Math.min(siblings, 5) * 70 + "ms";
          el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    Array.prototype.forEach.call(els, function (el) {
      io.observe(el);
    });
  }

  /* ---------- cursor and magnetic pull ---------- */

  function pointerSetup() {
    var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!fine || reduce) return;

    var dot = $("cursor");
    var tx = window.innerWidth / 2;
    var ty = window.innerHeight / 2;
    var cx = tx;
    var cy = ty;

    if (dot) {
      var raf = 0;
      function loop() {
        cx += (tx - cx) * 0.18;
        cy += (ty - cy) * 0.18;
        dot.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
        raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.15 ? requestAnimationFrame(loop) : 0;
      }

      document.addEventListener("pointermove", function (e) {
        tx = e.clientX;
        ty = e.clientY;
        /* Hide the system arrow only once the custom ring can follow it.
           Keyboard and no-JS visitors keep their normal pointer. */
        document.documentElement.classList.add("has-custom-cursor");
        dot.classList.add("is-on");
        var hot = e.target && e.target.closest ? e.target.closest("a, button, input, textarea, .work-row") : null;
        dot.classList.toggle("is-hot", !!hot);
        if (!raf) raf = requestAnimationFrame(loop);
      });
      document.addEventListener("pointerleave", function () {
        document.documentElement.classList.remove("has-custom-cursor");
        dot.classList.remove("is-on");
      });

      loop();
    }

    var magnets = document.querySelectorAll(".btn, .hero-links a, .hero-links button, .bar-cta");
    Array.prototype.forEach.call(magnets, function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var mx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        var my = ((e.clientY - r.top) / r.height - 0.5) * 6;
        el.style.transform = "translate(" + mx.toFixed(1) + "px," + my.toFixed(1) + "px)";
      });
      el.addEventListener("pointerleave", function () {
        el.style.transform = "";
      });
    });
  }

  /* ---------- copy a handle or the mail ---------- */

  function copySetup() {
    function legacy(text, done) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      document.body.removeChild(ta);
      done(ok);
    }

    function copyText(text, done) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            done(true);
          },
          function () {
            legacy(text, done);
          }
        );
        return;
      }
      legacy(text, done);
    }

    function mark(el, ok, text) {
      var statusId = el.getAttribute("data-copy-target");
      var status = statusId ? $(statusId) : $("copyStatus");
      var toast = el.getAttribute("data-copy-toast");

      if (!ok) {
        if (status) status.textContent = "Copy failed. Select the text by hand.";
        return;
      }
      if (status) status.textContent = toast || "Copied — " + text + ".";

      var target = el.querySelector(".handle") || el.querySelector("span") || el;
      var original = target.textContent;
      target.textContent = "Copied";
      el.classList.add("is-copied");
      setTimeout(function () {
        target.textContent = original;
        el.classList.remove("is-copied");
      }, 1600);
    }

    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-copy]");
      if (!el) return;
      var text = el.getAttribute("data-copy") || "";
      if (!text) return;
      copyText(text, function (ok) {
        mark(el, ok, text);
      });
    });
  }

  /* ---------- slides: the section in view gets the entry animation ---------- */

  function slideSetup() {
    var root = document.documentElement;
    var slides = Array.prototype.slice.call(document.querySelectorAll(".hero, .section, .hire"));
    if (!slides.length) return;

    var last = -1;

    function show(index) {
      if (index < 0 || index === last) return;
      root.setAttribute("data-deck-dir", index > last ? "down" : "up");
      last = index;
      slides.forEach(function (el, i) {
        el.classList.toggle("is-slide", i === index);
      });
    }

    function indexAt(y) {
      var band = (window.innerHeight || 0) * 0.42;
      var best = 0;
      for (var i = 0; i < slides.length; i += 1) {
        if (slides[i].offsetTop <= y + band) best = i;
      }
      return best;
    }

    /* The first slide is marked before paint so it never blinks in. */
    show(indexAt(window.scrollY));
    root.classList.add("is-deck-ready");

    /* A deck jump is a cut: mark the arriving slide before the browser
       paints it, so its content animation starts on the first frame. */
    window.addEventListener("deck:navigate", function (e) {
      var id = e.detail && e.detail.id;
      if (!id) return;
      for (var i = 0; i < slides.length; i += 1) {
        if (slides[i].id === id) {
          show(i);
          return;
        }
      }
    });

    if (!("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) show(slides.indexOf(en.target));
        });
      },
      { rootMargin: "-40% 0px -48% 0px", threshold: 0 }
    );

    slides.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- pages: the section in view gets marked ---------- */

  function morphNavigate(target) {
    if (!target) return;
    var bar = document.querySelector(".bar");
    var barH = (bar && bar.offsetHeight) || 60;
    var top = Math.max(0, target.offsetTop - barH - 12);
    var current = document.querySelector(".hero.is-active, .section.is-active");
    var oldHead = current && current.querySelector(".hero-name, .section-title");
    var newHead = target.querySelector(".hero-name, .section-title");
    var id = target.id;

    function updateHash() {
      if (id && history.pushState) history.pushState(null, "", "#" + id);
    }

    function jump(behavior) {
      if (behavior === "smooth") {
        window.scrollTo({ top: top, behavior: "smooth" });
        return;
      }
      var html = document.documentElement;
      var prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      /* Force the style to resolve before the scroll, or the restored
         smooth rule can still catch this jump. */
      void html.offsetHeight;
      window.scrollTo(0, top);
      html.style.scrollBehavior = prev;
    }

    /* The deck cuts to the next slide; its own content animation is the
       transition. The cross-document morph is for the plain page. */
    var deck = document.documentElement.classList.contains("is-deck");

    if (
      deck ||
      reduce ||
      window.__LEAN__ === true ||
      !document.startViewTransition ||
      !oldHead ||
      !newHead ||
      oldHead === newHead
    ) {
      if (deck) {
        window.dispatchEvent(new CustomEvent("deck:navigate", { detail: { id: id } }));
      }
      jump(deck || reduce ? "auto" : "smooth");
      updateHash();
      return;
    }

    oldHead.style.viewTransitionName = "section-morph";
    var transition = null;
    var committed = false;
    try {
      transition = document.startViewTransition(function () {
        committed = true;
        oldHead.style.viewTransitionName = "";
        jump("auto");
        newHead.style.viewTransitionName = "section-morph";
      });
    } catch (err) {
      oldHead.style.viewTransitionName = "";
      newHead.style.viewTransitionName = "";
      jump("smooth");
      updateHash();
      return;
    }

    /* Some environments never run the transition callback (hidden tab,
       frozen renderer). The section must still open. */
    window.setTimeout(function () {
      if (committed) return;
      oldHead.style.viewTransitionName = "";
      newHead.style.viewTransitionName = "";
      jump("auto");
    }, 420);

    updateHash();
    if (transition && transition.finished) {
      transition.finished.then(
        function () {
          oldHead.style.viewTransitionName = "";
          newHead.style.viewTransitionName = "";
        },
        function () {
          oldHead.style.viewTransitionName = "";
          newHead.style.viewTransitionName = "";
        }
      );
    }
  }

  function pagesSetup() {
    var host = $("pageDots");
    var pages = Array.prototype.slice.call(document.querySelectorAll(".hero, .section"));
    if (!pages.length) return;

    var names = {
      top: "Start",
      about: "About",
      now: "Now",
      work: "Work",
      stack: "Skills",
      map: "Map",
      guestbook: "Guestbook",
      contact: "Contact"
    };

    if (host) {
      host.innerHTML = pages
        .map(function (el, i) {
          return (
            '<button type="button" data-target="' + esc(el.id) + '" aria-label="Go to ' +
            esc(names[el.id] || el.id) + '"><i></i></button>'
          );
        })
        .join("");

      host.addEventListener("click", function (e) {
        var btn = e.target.closest("button[data-target]");
        if (!btn) return;
        var target = document.getElementById(btn.getAttribute("data-target"));
        if (target) morphNavigate(target);
      });
    }

    function mark(el) {
      pages.forEach(function (p) {
        p.classList.toggle("is-active", p === el);
      });
      if (!host) return;
      Array.prototype.forEach.call(host.children, function (b) {
        b.classList.toggle("is-active", b.getAttribute("data-target") === el.id);
      });
    }

    if (!("IntersectionObserver" in window)) {
      mark(pages[0]);
      return;
    }

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) mark(en.target);
        });
      },
      { rootMargin: "-42% 0px -42% 0px", threshold: 0 }
    );

    pages.forEach(function (p) {
      io.observe(p);
    });
    mark(pages[0]);
  }

  /* ---------- song and lyrics ---------- */

  function soundSetup() {
    var s = C.song;
    var audio = $("soundAudio");
    var panel = $("sound");
    var inner = $("soundPanel");
    if (!s || !audio || !panel) return;

    if (s.audio) audio.src = s.audio;
    if ($("soundLabel")) $("soundLabel").textContent = s.label || "Sound";
    if ($("soundTitle")) $("soundTitle").textContent = s.title || "";
    if ($("soundMiniTitle")) $("soundMiniTitle").textContent = s.title || "";
    if ($("soundCredit")) $("soundCredit").textContent = s.credit || "";
    if ($("soundNote")) $("soundNote").textContent = s.note || "";

    if ($("soundLyrics")) {
      $("soundLyrics").innerHTML = (s.lyrics || [])
        .map(function (stanza) {
          return (
            "<li>" +
            stanza
              .map(function (line) {
                return "<span>" + esc(line) + "</span>";
              })
              .join("") +
            "</li>"
          );
        })
        .join("");
    }

    var play = $("soundPlay");
    var label = $("soundPlayLabel");
    var bar = $("soundBar");
    var time = $("soundTime");
    var tab = $("soundTab");
    var close = $("soundClose");
    var scrim = $("soundScrim");
    var speed = $("soundSpeed");
    var speedOut = $("soundSpeedOut");

    function isOpen() {
      return panel.classList.contains("is-open");
    }

    function focusables() {
      if (!inner) return [];
      return Array.prototype.slice
        .call(inner.querySelectorAll('button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter(function (el) {
          return el.offsetParent !== null;
        });
    }

    function syncPanel() {
      var open = isOpen();
      if (inner) {
        inner.inert = !open;
        inner.setAttribute("aria-hidden", open ? "false" : "true");
      }
      if (tab) {
        tab.setAttribute("aria-expanded", open ? "true" : "false");
        tab.setAttribute("aria-label", open ? "Collapse the player" : "Open lyrics and speed");
      }
      if (scrim) scrim.hidden = !open;
    }

    function clock(t) {
      if (!isFinite(t) || t < 0) return "0:00";
      var m = Math.floor(t / 60);
      var sec = Math.floor(t % 60);
      return m + ":" + (sec < 10 ? "0" : "") + sec;
    }

    function sync() {
      var total = audio.duration;
      if (time) {
        time.textContent = isFinite(total)
          ? clock(audio.currentTime) + " / " + clock(total)
          : clock(audio.currentTime);
      }
      if (bar && isFinite(total) && total > 0) {
        bar.style.transform = "scaleX(" + audio.currentTime / total + ")";
      }
    }

    function setPlaying(on) {
      if (label) label.textContent = on ? "Pause" : "Play";
      if (play) {
        play.setAttribute("aria-pressed", on ? "true" : "false");
        play.classList.toggle("is-playing", on);
      }
    }

    function applyRate() {
      if (!speed) return;
      var v = Number(speed.value);
      if (!isFinite(v) || v <= 0) v = 1;
      audio.playbackRate = v;
      if (speedOut) speedOut.textContent = v.toFixed(2) + "\u00d7";
    }

    if (speed) {
      speed.addEventListener("input", applyRate);
      applyRate();
    }

    /* ---------- drag the player anywhere ---------- */

    var dock = panel.querySelector(".sound-dock");
    var grip = $("soundGrip");
    var POS_KEY = "sound-pos-v1";
    var drag = null;

    function clampPlace(x, y) {
      var w = panel.offsetWidth;
      var h = (dock && dock.offsetHeight) || 0;
      var pad = 8;
      return {
        x: Math.min(Math.max(pad, x), Math.max(pad, window.innerWidth - w - pad)),
        y: Math.min(Math.max(pad, y), Math.max(pad, window.innerHeight - h - pad))
      };
    }

    function fitPanel() {
      if (!inner || !dock) return;
      var r = dock.getBoundingClientRect();
      var gap = 10;
      var pad = 8;
      var above = Math.max(0, r.top - gap - pad);
      var below = Math.max(0, window.innerHeight - r.bottom - gap - pad);
      var natural = inner.scrollHeight || inner.offsetHeight || 0;
      var low = above < Math.min(natural, 260) && below > above;
      panel.classList.toggle("is-low", low);
      if (panel.classList.contains("is-placed")) {
        var room = low ? below : above;
        inner.style.maxHeight = Math.round(Math.max(140, Math.min(room, 560))) + "px";
      } else {
        inner.style.maxHeight = "";
      }
    }

    function place(x, y, save) {
      if (!dock) return;
      var p = clampPlace(x, y);
      panel.classList.add("is-placed");
      panel.style.left = p.x + "px";
      panel.style.top = p.y + "px";
      fitPanel();
      if (save) {
        try {
          localStorage.setItem(POS_KEY, JSON.stringify(p));
        } catch (err) {}
      }
    }

    function resetPlace() {
      panel.classList.remove("is-placed", "is-low", "is-dragging");
      panel.style.left = "";
      panel.style.top = "";
      if (inner) inner.style.maxHeight = "";
      try {
        localStorage.removeItem(POS_KEY);
      } catch (err) {}
    }

    if (dock) {
      dock.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest && e.target.closest("button, input, a, label")) return;
        var r = dock.getBoundingClientRect();
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false };
        panel.classList.add("is-dragging");
        try {
          dock.setPointerCapture(e.pointerId);
        } catch (err) {}
        e.preventDefault();
      });

      dock.addEventListener("pointermove", function (e) {
        if (!drag || e.pointerId !== drag.id) return;
        var dx = e.clientX - drag.x;
        var dy = e.clientY - drag.y;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 4) return;
        drag.moved = true;
        place(drag.left + dx, drag.top + dy, false);
      });

      function endDrag(e) {
        if (!drag || e.pointerId !== drag.id) return;
        drag = null;
        panel.classList.remove("is-dragging");
        if (panel.classList.contains("is-placed")) {
          var r = dock.getBoundingClientRect();
          place(r.left, r.top, true);
        }
      }

      dock.addEventListener("pointerup", endDrag);
      dock.addEventListener("pointercancel", endDrag);

      dock.addEventListener("dblclick", function (e) {
        if (e.target.closest && e.target.closest("button, input, a, label")) return;
        resetPlace();
      });

      if (grip) {
        grip.addEventListener("keydown", function (e) {
          var step = e.shiftKey ? 48 : 18;
          var r = dock.getBoundingClientRect();
          if (e.key === "ArrowLeft") place(r.left - step, r.top, true);
          else if (e.key === "ArrowRight") place(r.left + step, r.top, true);
          else if (e.key === "ArrowUp") place(r.left, r.top - step, true);
          else if (e.key === "ArrowDown") place(r.left, r.top + step, true);
          else if (e.key === "Enter" || e.key === " ") resetPlace();
          else return;
          e.preventDefault();
        });
      }

      window.addEventListener("resize", function () {
        if (!panel.classList.contains("is-placed")) {
          fitPanel();
          return;
        }
        var r = dock.getBoundingClientRect();
        place(r.left, r.top, true);
      });

      requestAnimationFrame(function () {
        try {
          var saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
          if (saved && isFinite(saved.x) && isFinite(saved.y)) place(saved.x, saved.y, false);
        } catch (err) {}
        fitPanel();
      });
    }

    if (play) {
      play.addEventListener("click", function () {
        if (audio.paused) {
          var started = audio.play();
          if (started && started.catch) {
            started.catch(function () {
              if (time) time.textContent = "The audio did not load";
            });
          }
        } else {
          audio.pause();
        }
      });
    }

    audio.addEventListener("play", function () {
      setPlaying(true);
    });
    audio.addEventListener("pause", function () {
      setPlaying(false);
    });
    audio.addEventListener("timeupdate", sync);
    audio.addEventListener("loadedmetadata", sync);
    audio.addEventListener("error", function () {
      if (time) time.textContent = "The audio did not load";
    });

    function setOpen(on) {
      panel.classList.toggle("is-open", on);
      syncPanel();
      fitPanel();
      if (on) {
        if (close) close.focus();
      } else if (tab && inner && inner.contains(document.activeElement)) {
        tab.focus();
      }
    }

    if (tab) {
      tab.addEventListener("click", function () {
        setOpen(!isOpen());
      });
    }
    if (close) {
      close.addEventListener("click", function () {
        setOpen(false);
      });
    }
    if (scrim) {
      scrim.addEventListener("click", function () {
        setOpen(false);
      });
    }
    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });

    syncPanel();
  }
  /* ---------- morph navigation ---------- */

  function morphSetup() {
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!link) return;
      var hash = link.getAttribute("href");
      if (!hash || hash === "#") return;
      var target = document.getElementById(hash.slice(1));
      if (!target) return;
      e.preventDefault();
      morphNavigate(target);
    });

    /* Back and forward change the hash without a click. Land on the
       matching section instead of leaving the page where it was. */
    window.addEventListener("popstate", function () {
      var target = document.getElementById(location.hash ? location.hash.slice(1) : "");
      if (!target) return;
      var bar = document.querySelector(".bar");
      var barH = (bar && bar.offsetHeight) || 60;
      var html = document.documentElement;
      var prev = html.style.scrollBehavior;
      html.style.scrollBehavior = "auto";
      void html.offsetHeight;
      window.scrollTo(0, Math.max(0, target.offsetTop - barH - 12));
      html.style.scrollBehavior = prev;
    });
  }

  /* ---------- start ---------- */

  renderText();

  /* The sections are drawn after the browser handles the #anchor, so
     an incoming link can land on the wrong spot. Fix it once here. */
  if (location.hash) {
    requestAnimationFrame(function () {
      var target = document.getElementById(location.hash.slice(1));
      var bar = document.querySelector(".bar");
      var barH = (bar && bar.offsetHeight) || 60;
      if (target) {
        window.scrollTo({ top: Math.max(0, target.offsetTop - barH - 12), behavior: "auto" });
      }
    });
  }

  tick();
  setInterval(tick, 1000);
  navSetup();
  scrollSetup();
  revealSetup();
  pointerSetup();
  copySetup();
  slideSetup();
  pagesSetup();
  morphSetup();
  soundSetup();
})();
