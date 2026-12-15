/* ------------------------------------------------------------------
   Grain headings.

   Each word in a section title becomes an inline-block box. A
   pseudo-element repeats the word through `attr(data-text)`, is clipped
   to its own glyphs and filled with noise, so the type looks printed
   rather than painted. The layer blooms once when the heading enters,
   then rests.

   Pseudo content is not selectable, so copied text stays clean. Skipped
   for reduced motion and for browsers that cannot clip a background to
   text.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  if (!("IntersectionObserver" in window)) return;
  if (window.deviceMemory && window.deviceMemory <= 1) return;

  var probe = document.createElement("span");
  var clip = "backgroundClip" in probe.style || "webkitBackgroundClip" in probe.style;
  if (!clip) return;

  var WORD = /(\s+)/;
  var count = 0;

  function wrap(node) {
    var kids = Array.prototype.slice.call(node.childNodes);
    for (var i = 0; i < kids.length; i++) {
      var kid = kids[i];
      if (kid.nodeType === 3) {
        var parts = kid.nodeValue.split(WORD);
        var frag = document.createDocumentFragment();
        for (var p = 0; p < parts.length; p++) {
          var chunk = parts[p];
          if (!chunk) continue;
          if (/^\s+$/.test(chunk)) {
            frag.appendChild(document.createTextNode(chunk));
            continue;
          }
          var word = document.createElement("span");
          word.className = "grain-word";
          word.setAttribute("data-text", chunk);
          word.textContent = chunk;
          word.style.setProperty("--i", String(Math.min(count, 22)));
          count++;
          frag.appendChild(word);
        }
        node.replaceChild(frag, kid);
      } else if (kid.nodeType === 1 && kid.tagName !== "BR" && kid.className !== "grain-word") {
        wrap(kid);
      }
    }
  }

  var titles = Array.prototype.slice.call(document.querySelectorAll(".section-title, .hero-name"));
  if (!titles.length) return;

  titles.forEach(function (title) {
    count = 0;
    wrap(title);
  });

  /* A short scroll pass rather than an observer: the list shrinks to
     nothing as headings are marked, so the handler stops earning its
     keep early. */
  var pending = titles.slice();

  function check() {
    if (!pending.length) return;
    var vh = window.innerHeight || 0;
    pending = pending.filter(function (title) {
      var box = title.getBoundingClientRect();
      if (box.top > vh * 0.9) return true;
      title.classList.add("is-grain");
      return false;
    });
    if (!pending.length) {
      window.removeEventListener("scroll", onScroll, { passive: true });
      window.removeEventListener("resize", onScroll);
    }
  }

  function onScroll() {
    check();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  check();
})();
