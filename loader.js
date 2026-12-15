/* ------------------------------------------------------------------
   A short opening screen: the seed fills, the ring charges only while
   the primary pointer is held down, and then the whole thing bursts
   over the page in sparks. It runs once per tab, and never without JS
   or with reduced motion.
------------------------------------------------------------------ */
(function () {
  "use strict";

  var el = document.getElementById("loader");
  var root = document.documentElement;

  function unlock() {
    root.classList.remove("is-loading");
  }

  function lockBackground(on) {
    var parts = document.querySelectorAll(".bar, #main, .footer, .sound, .pages");
    Array.prototype.forEach.call(parts, function (node) {
      if (on) node.setAttribute("inert", "");
      else node.removeAttribute("inert");
    });
  }

  if (!el) {
    unlock();
    return;
  }

  /* Repeat visits and reduced-motion visitors already opted out in the
     head. Drop the overlay before it can lock the page behind it. */
  var seen = false;
  try {
    seen = sessionStorage.getItem("intro-seen") === "1";
  } catch (err) {}
  if (seen || root.classList.contains("no-loader")) {
    if (el.parentNode) el.remove();
    unlock();
    return;
  }

  var num = document.getElementById("loaderNum");
  var arc = document.getElementById("loaderArc");
  var chargeRing = document.getElementById("loaderCharge");
  var word = document.getElementById("loaderWord");
  var seed = document.getElementById("loaderSeed");
  var stage = el.querySelector(".loader-stage");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lean = window.__LEAN__ === true || root.classList.contains("is-lean");

  if (reduce) {
    el.remove();
    unlock();
    return;
  }

  window.__loaderReady = true;

  lockBackground(true);
  if (stage) stage.setAttribute("aria-hidden", "true");

  var done = false;
  var burstCanvas = null;
  var charging = false;
  var chargeFrame = 0;
  var chargeStart = 0;
  var HOLD_MS = 760;

  /* The player listens for these three beats: hold to prime the track
     inaudible, cancel to rewind a released hold, burst to bring it in. */
  function announce(name) {
    try {
      window.dispatchEvent(new CustomEvent(name));
    } catch (err) {}
  }

  function paint(v) {
    if (num) num.textContent = v < 10 ? "0" + v : String(v);
    if (arc) arc.style.strokeDashoffset = String(100 - v);
    if (seed) seed.style.transform = "scale(" + (0.4 + (v / 100) * 1.5) + ")";
  }

  /* ---------- the explosion ---------- */

  function burst() {
    var ring = el.querySelector(".loader-ring");
    var rect = ring
      ? ring.getBoundingClientRect()
      : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0 };
    var cx = rect.width ? rect.left + rect.width / 2 : window.innerWidth / 2;
    var cy = rect.width ? rect.top + rect.height / 2 : window.innerHeight / 2;
    var radius = rect.width ? (rect.width / 2) * 0.94 : 140;

    var W = window.innerWidth;
    var H = window.innerHeight;
    var dpr = Math.min(window.devicePixelRatio || 1, lean ? 1 : 2);
    var canvas = document.createElement("canvas");
    canvas.className = "loader-burst";
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    burstCanvas = canvas;

    var i;
    var shards = [];
    var pieces = lean ? 12 : 22;
    for (i = 0; i < pieces; i += 1) {
      shards.push({
        mid: (i / pieces) * Math.PI * 2 + Math.random() * 0.08,
        span: (Math.PI * 2) / pieces - 0.05,
        speed: 240 + Math.random() * 420,
        spin: (Math.random() - 0.5) * 2.2,
        w: 1.6 + Math.random() * 1.9
      });
    }

    var sparks = [];
    var sparkCount = lean ? 60 : 140;
    for (i = 0; i < sparkCount; i += 1) {
      var a = Math.random() * Math.PI * 2;
      var speed = 60 + Math.pow(Math.random(), 1.6) * 820;
      sparks.push({
        x: cx + Math.cos(a) * radius * (0.86 + Math.random() * 0.18),
        y: cy + Math.sin(a) * radius * (0.86 + Math.random() * 0.18),
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        life: 0.45 + Math.random() * 0.55,
        size: 0.7 + Math.random() * 2.2
      });
    }

    var t0 = performance.now();
    var last = t0;
    var duration = lean ? 0.85 : 1.1;

    function frame(now) {
      var t = (now - t0) / 1000;
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, W, H);

      /* white flash at the centre */
      if (t < 0.24) {
        var f = 1 - t / 0.24;
        var fr = radius * (0.3 + t * 4.4);
        var flash = ctx.createRadialGradient(cx, cy, 0, cx, cy, fr);
        flash.addColorStop(0, "rgba(255,253,247," + f * 0.92 + ")");
        flash.addColorStop(0.45, "rgba(242,239,232," + f * 0.3 + ")");
        flash.addColorStop(1, "rgba(242,239,232,0)");
        ctx.fillStyle = flash;
        ctx.beginPath();
        ctx.arc(cx, cy, fr, 0, Math.PI * 2);
        ctx.fill();
      }

      /* two shock rings ride out ahead of the sparks */
      for (var w = 0; w < 2; w += 1) {
        var wt = t - w * 0.07;
        if (wt > 0 && wt < 0.62) {
          var wk = 1 - Math.pow(1 - wt / 0.62, 2.4);
          var wr = radius * (1 + wk * (2.4 + w * 0.9));
          var wa = (1 - wt / 0.62) * (w ? 0.24 : 0.5);
          ctx.beginPath();
          ctx.arc(cx, cy, wr, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(242,239,232," + wa + ")";
          ctx.lineWidth = 2.6 - wk * 2;
          ctx.stroke();
        }
      }

      /* the ring breaks into spinning arcs */
      var life = Math.max(0, 1 - t / 0.92);
      if (life > 0) {
        var k = 1 - Math.pow(1 - Math.min(1, t / 0.7), 2);
        for (i = 0; i < shards.length; i += 1) {
          var s = shards[i];
          var r = radius + s.speed * k;
          var spin = s.spin * k;
          ctx.beginPath();
          ctx.arc(
            cx,
            cy,
            r,
            s.mid - s.span / 2 + spin,
            s.mid + s.span / 2 + spin
          );
          ctx.strokeStyle = "rgba(242,239,232," + life * 0.92 + ")";
          ctx.lineWidth = s.w * (0.35 + life * 0.85);
          ctx.stroke();
        }
      }

      /* sparks, with drag and a little gravity */
      ctx.globalCompositeOperation = "lighter";
      for (i = 0; i < sparks.length; i += 1) {
        var p = sparks[i];
        if (t > p.life) continue;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.955;
        p.vy = p.vy * 0.955 + 34 * dt;
        var pa = 1 - t / p.life;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + pa), 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,250,238," + pa * 0.9 + ")";
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      if (t < duration) requestAnimationFrame(frame);
      else if (canvas.parentNode) canvas.remove();
    }

    requestAnimationFrame(frame);
    return canvas;
  }

  /* ---------- finish ---------- */

  function finish() {
    if (done) return;
    done = true;
    charging = false;
    if (chargeFrame) cancelAnimationFrame(chargeFrame);
    el.classList.remove("is-charging");
    paint(100);
    el.classList.add("is-burst");
    burst();
    unlock();
    lockBackground(false);
    announce("intro:burst");
    try {
      sessionStorage.setItem("intro-seen", "1");
    } catch (err) {}

    /* let the burst read for a beat, then close the screen over it */
    window.setTimeout(function () {
      el.classList.add("is-done");
    }, 110);

    window.setTimeout(function () {
      if (el.parentNode) el.remove();
      if (burstCanvas && burstCanvas.parentNode) burstCanvas.remove();
    }, 1300);
  }

  /* ---------- hold to open ---------- */

  function startCharge() {
    if (done || charging) return;
    charging = true;
    chargeStart = performance.now();
    el.classList.add("is-charging");
    if (word) word.textContent = "OPEN";
    announce("intro:hold");

    function step(now) {
      if (!charging) return;
      var t = Math.min(1, (now - chargeStart) / HOLD_MS);
      if (chargeRing) chargeRing.style.strokeDashoffset = String(100 - t * 100);
      if (t >= 1) {
        finish();
        return;
      }
      chargeFrame = requestAnimationFrame(step);
    }
    chargeFrame = requestAnimationFrame(step);
  }

  function cancelCharge() {
    if (done || !charging) return;
    charging = false;
    if (chargeFrame) cancelAnimationFrame(chargeFrame);
    el.classList.remove("is-charging");
    if (chargeRing) chargeRing.style.strokeDashoffset = "100";
    if (word) word.textContent = "HOLD";
    announce("intro:cancel");
  }

  el.addEventListener("pointerdown", function (e) {
    /* only the primary button: a right click never opens the page */
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    startCharge();
  });

  window.addEventListener("pointerup", cancelCharge);
  window.addEventListener("pointercancel", cancelCharge);
  el.addEventListener("contextmenu", function (e) {
    e.preventDefault();
  });

  window.addEventListener("keydown", function (e) {
    if (e.key !== " " && e.key !== "Spacebar" && e.key !== "Enter") return;
    if (e.repeat) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    startCharge();
  });

  window.addEventListener("keyup", function (e) {
    if (e.key !== " " && e.key !== "Spacebar" && e.key !== "Enter") return;
    cancelCharge();
  });

  window.addEventListener("blur", cancelCharge);

  /* the short count, then the screen waits for the hold */
  var start = performance.now();
  var target = 360 + Math.random() * 120;

  function step(now) {
    if (done) return;
    var t = Math.min(1, (now - start) / target);
    var e = 1 - Math.pow(1 - t, 2.4);
    paint(Math.round(e * 100));
    if (t >= 1) {
      if (word) word.textContent = "HOLD";
      return;
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
