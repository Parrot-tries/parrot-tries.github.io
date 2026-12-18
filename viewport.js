/* ------------------------------------------------------------------
   Viewport watch.

   One tiny scroll/resize check shared by reveal, the work grid, the
   page dots, the globe and the guestbook. Layout rects are read once
   per animation frame while something is queued, so no observer
   callbacks can stall a section behind a hidden state. Every watcher
   is identified by the element's own id; passing once removes it the
   moment it fires.
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var items = [];
  var queued = false;
  var fallback = 0;

  function run() {
    queued = false;
    if (fallback) {
      clearTimeout(fallback);
      fallback = 0;
    }
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    var vw = window.innerWidth || document.documentElement.clientWidth || 0;
    var i = 0;
    while (i < items.length) {
      var it = items[i];
      if (!it.el || !it.el.isConnected) {
        items.splice(i, 1);
        continue;
      }
      var next = !!it.test(it.el.getBoundingClientRect(), vh, vw);
      if (next === it.state) {
        i += 1;
        continue;
      }
      it.state = next;
      if (it.once) items.splice(i, 1);
      it.cb(next, it.el);
      /* once-watchers removed themselves; a stopped watcher may have
         too, so only advance when the same slot still holds it. */
      if (items[i] === it) i += 1;
    }
  }

  function schedule() {
    if (queued || !items.length) return;
    queued = true;
    requestAnimationFrame(run);
    /* If frames are throttled, the timer still settles the check. */
    fallback = setTimeout(run, 160);
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  window.addEventListener("pageshow", schedule);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) schedule();
  });

  /**
   * watch(el, test, onChange, opts)
   *   test(rect, vh, vw) -> boolean
   *   onChange(next, el) runs when the boolean flips
   *   opts.once -> stop after the first true
   * Returns a stop function that removes the watcher.
   */
  window.viewportWatch = function watch(el, test, onChange, opts) {
    if (!el || typeof test !== "function" || typeof onChange !== "function") {
      return function () {};
    }
    var it = {
      el: el,
      test: test,
      cb: onChange,
      once: !!(opts && opts.once),
      state: false
    };
    items.push(it);
    requestAnimationFrame(run);
    /* Short settle passes while fonts, images and injected rows land. */
    setTimeout(run, 140);
    setTimeout(run, 480);
    return function stop() {
      var idx = items.indexOf(it);
      if (idx >= 0) items.splice(idx, 1);
    };
  };
})();
