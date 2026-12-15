/* ------------------------------------------------------------------
   Deck rail only.

   The page scrolls natively at every width. This script does one
   job on wide screens: draw the section rail and keep its current
   mark in sync. It never intercepts the wheel, keys or touch, so a
   section stays put until the reader is done with it.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var root = document.documentElement;
  if (window.innerWidth < 720) return;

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
    a.innerHTML =
      '<span class="deck-name">' + name + "</span>" +
      '<span class="deck-dot" aria-hidden="true"></span>';
    rail.appendChild(a);
    links.push({ el: el, a: a });
  });

  document.body.appendChild(rail);
  root.classList.add("is-deck");

  rail.addEventListener("pointerenter", function () {
    rail.classList.add("is-touched");
  });

  /* ---------- mark the section under the reading line ---------- */

  var current = -1;

  function mark() {
    var guard = (window.innerHeight || 0) * 0.38;
    var best = 0;
    for (var i = 0; i < sections.length; i += 1) {
      if (sections[i].getBoundingClientRect().top <= guard) best = i;
    }
    if (best === current) return;
    current = best;
    links.forEach(function (item, idx) {
      item.a.classList.toggle("is-current", idx === best);
      item.a.classList.toggle("is-past", idx < best);
      if (idx === best) item.a.setAttribute("aria-current", "true");
      else item.a.removeAttribute("aria-current");
    });
    root.setAttribute("data-section", sections[best].id);
  }

  var queued = false;
  window.addEventListener(
    "scroll",
    function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () {
        queued = false;
        mark();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", mark);
  mark();
})();
