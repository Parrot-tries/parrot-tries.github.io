/* ------------------------------------------------------------------
   Deck mode.

   Every section is at least one screen tall and carries a snap point at
   its top, so a flick lands like a slide. Sections with more content
   than one screen — the work list — keep scrolling normally inside
   themselves; nothing is trapped behind a snap.

   A rail on the right lists the sections, marks the one in view and
   jumps on click. Arrow keys, Page Up/Down, space and Home/End move
   slide to slide. Jumps go through the section's own anchor, so the
   morph transition still plays.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  /* The deck is a wide-screen reading mode; a phone keeps the plain
     scroll and the small dot list on the left. */
  if (window.innerWidth < 720) return;

  var bar = document.querySelector(".bar");
  var sections = Array.prototype.filter.call(
    document.querySelectorAll(".hero, .section, .hire"),
    function (el) {
      return el.id;
    }
  );
  if (sections.length < 3) return;

  var NAMES = {
    top: "Top",
    about: "About",
    now: "Now",
    work: "Work",
    hire: "Hire",
    stack: "Stack",
    map: "Map",
    guestbook: "Wall",
    contact: "Contact"
  };

  function line() {
    return ((bar && bar.offsetHeight) || 60) + 12;
  }

  /* ---------- the rail ---------- */

  var rail = document.createElement("nav");
  rail.className = "deck-rail";
  rail.setAttribute("aria-label", "Sections");
  var links = [];

  sections.forEach(function (el) {
    var name = NAMES[el.id] || el.id;
    var a = document.createElement("a");
    a.href = "#" + el.id;
    a.className = "deck-link";
    a.setAttribute("aria-label", name);
    a.innerHTML = '<span class="deck-name">' + name + "</span>" + '<span class="deck-dot" aria-hidden="true"></span>';
    rail.appendChild(a);
    links.push({ el: el, a: a });
  });

  document.body.appendChild(rail);
  root.classList.add("is-deck");
  rail.addEventListener("pointerenter", function () {
    rail.classList.add("is-touched");
  });

  /* ---------- which slide is in view ---------- */

  var current = -1;

  function mark() {
    var guard = (window.innerHeight || 0) * 0.35;
    var best = 0;
    for (var i = 0; i < sections.length; i += 1) {
      if (sections[i].getBoundingClientRect().top <= guard) best = i;
    }
    if (best === current) return;
    current = best;
    links.forEach(function (item, idx) {
      item.a.classList.toggle("is-current", idx === best);
      item.a.classList.toggle("is-past", idx < best);
    });
  }

  /* ---------- jumping ---------- */

  function indexAt(y) {
    var edge = line();
    var best = 0;
    for (var i = 0; i < sections.length; i += 1) {
      if (sections[i].offsetTop - edge <= y + 8) best = i;
    }
    return best;
  }

  function go(delta) {
    var vh = window.innerHeight || 0;
    var here = window.scrollY;
    var idx = indexAt(here);
    var edge = sections[idx];
    var top = edge.offsetTop - line();
    var bottom = edge.offsetTop + edge.offsetHeight;

    /* A section taller than the screen gets read before the deck
       moves on: the first press walks down it, the next one leaves. */
    if (edge.offsetHeight > vh * 1.04) {
      if (delta > 0 && here + vh < bottom - 32) {
        window.scrollBy({ top: vh * 0.85, behavior: "smooth" });
        return;
      }
      if (delta < 0 && here > top + 32) {
        window.scrollBy({ top: -vh * 0.85, behavior: "smooth" });
        return;
      }
    }

    var next = Math.max(0, Math.min(sections.length - 1, idx + delta));
    if (next === idx) return;
    links[next].a.click();
  }

  var TYPING = /^(INPUT|TEXTAREA|SELECT|BUTTON|AUDIO)$/;

  function onKey(e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    var el = e.target;
    if (el && (TYPING.test(el.tagName) || el.isContentEditable)) return;
    if (el && el.closest && (el.closest("#sound") || el.closest(".deck-rail"))) return;

    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "Home") {
      e.preventDefault();
      go(-sections.length);
    } else if (e.key === "End") {
      e.preventDefault();
      go(sections.length);
    }
  }

  /* ---------- wheel: one gesture, one slide ---------- */

  var armed = true;
  var armTimer = 0;
  var wheelSum = 0;

  function rearm(delay) {
    window.clearTimeout(armTimer);
    armTimer = window.setTimeout(function () {
      armed = true;
      wheelSum = 0;
    }, delay);
  }

  function onWheel(e) {
    if (e.ctrlKey || e.metaKey || !e.deltaY) return;
    var el = e.target;
    if (el && el.closest && (el.closest("#sound") || el.closest(".deck-rail") || el.closest("input, textarea, select"))) return;

    var vh = window.innerHeight || 0;
    var dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= vh;

    var idx = indexAt(window.scrollY);
    var edge = sections[idx];
    var top = edge.offsetTop - line();
    var bottom = edge.offsetTop + edge.offsetHeight;
    var tall = edge.offsetHeight > vh * 1.04;

    /* A section taller than the screen is read normally. The wheel
       only pages when the reader is already at one of its edges. */
    if (tall) {
      var atTop = window.scrollY <= top + 16;
      var atBottom = window.scrollY + vh >= bottom - 16;
      if (dy > 0 && !atBottom) return;
      if (dy < 0 && !atTop) return;
    }

    e.preventDefault();

    if (!armed) {
      rearm(220);
      return;
    }

    wheelSum += dy;
    if (Math.abs(wheelSum) < 36) return;

    var dir = wheelSum > 0 ? 1 : -1;
    wheelSum = 0;
    armed = false;
    rearm(520);
    go(dir);
  }

  window.addEventListener("scroll", mark, { passive: true });
  window.addEventListener("keydown", onKey);
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("resize", mark);
  mark();
})();
