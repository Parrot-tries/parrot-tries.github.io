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
  var committed = false;
  var burstCanvas = null;
  var charging = false;
  var chargeFrame = 0;
  var chargeStart = 0;
  var HOLD_MS = 760;
  var SUSPENSE_MS = 1000;
  var IGNITE_LEAD = 280;
  var igniteTimer = 0;
  var burstUi = el.querySelector(".loader-burst-ui");
  var cue = document.getElementById("loaderCue");

  /* A small WebAudio riser and low knock for the opening. Created inside
     the first gesture so the browser lets it speak; if audio is blocked
     or missing, every call below becomes a quiet no-op. */
  var sfx = null;
  var holdOsc = null;
  var holdGain = null;

  function audioCtx() {
    if (sfx && sfx.ctx) return sfx.ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try {
      var ctx = new AC();
      var master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      sfx = { ctx: ctx, master: master, riser: null };
      if (ctx.state === "suspended" && ctx.resume) {
        var resumed = ctx.resume();
        if (resumed && resumed.catch) resumed.catch(function () {});
      }
      return ctx;
    } catch (err) {
      sfx = null;
      return null;
    }
  }

  function holdTone() {
    var ctx = audioCtx();
    if (!ctx || !sfx || holdOsc) return;
    try {
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(56, t);
      osc.frequency.linearRampToValueAtTime(96, t + 1.1);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.07, t + 0.22);
      osc.connect(gain);
      gain.connect(sfx.master);
      sfx.master.gain.cancelScheduledValues(t);
      sfx.master.gain.setTargetAtTime(0.85, t, 0.05);
      osc.start(t);
      holdOsc = osc;
      holdGain = gain;
    } catch (err) {}
  }

  function holdToneStop(fast) {
    if (!sfx || !sfx.ctx || !holdOsc) return;
    var ctx = sfx.ctx;
    var osc = holdOsc;
    var gain = holdGain;
    holdOsc = null;
    holdGain = null;
    try {
      var t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0.0001, t, fast ? 0.04 : 0.14);
      osc.stop(t + (fast ? 0.22 : 0.55));
    } catch (err) {}
  }

  function suspenseTone() {
    var ctx = audioCtx();
    if (!ctx || !sfx) return;
    holdToneStop(false);
    try {
      var t = ctx.currentTime;
      var dur = SUSPENSE_MS / 1000;
      var osc = ctx.createOscillator();
      var sub = ctx.createOscillator();
      var filter = ctx.createBiquadFilter();
      var gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(88, t);
      osc.frequency.exponentialRampToValueAtTime(430, t + dur);
      sub.type = "sine";
      sub.frequency.setValueAtTime(44, t);
      sub.frequency.exponentialRampToValueAtTime(176, t + dur);
      filter.type = "lowpass";
      filter.Q.value = 5;
      filter.frequency.setValueAtTime(230, t);
      filter.frequency.exponentialRampToValueAtTime(1600, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + dur * 0.72);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.04);
      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(sfx.master);
      osc.start(t);
      sub.start(t);
      osc.stop(t + dur + 0.08);
      sub.stop(t + dur + 0.08);
      sfx.riser = { osc: osc, sub: sub, gain: gain };

      /* three quick heartbeats under the riser: the held breath before
         the screen lets go */
      [0.1, 0.46, 0.78].forEach(function (offset, i) {
        var hb = ctx.createOscillator();
        var hg = ctx.createGain();
        hb.type = "sine";
        hb.frequency.setValueAtTime(i === 2 ? 64 : 50, t + offset);
        hb.frequency.exponentialRampToValueAtTime(34, t + offset + 0.18);
        hg.gain.setValueAtTime(0.0001, t + offset);
        hg.gain.exponentialRampToValueAtTime(i === 2 ? 0.16 : 0.1, t + offset + 0.015);
        hg.gain.exponentialRampToValueAtTime(0.0001, t + offset + 0.24);
        hb.connect(hg);
        hg.connect(sfx.master);
        hb.start(t + offset);
        hb.stop(t + offset + 0.28);
      });
    } catch (err) {}
  }

  function stopRiser() {
    if (!sfx || !sfx.ctx || !sfx.riser) return;
    var r = sfx.riser;
    sfx.riser = null;
    try {
      var t = sfx.ctx.currentTime;
      r.gain.gain.cancelScheduledValues(t);
      r.gain.gain.setTargetAtTime(0.0001, t, 0.018);
      r.osc.stop(t + 0.12);
      r.sub.stop(t + 0.12);
    } catch (err) {}
  }

  function boomTone() {
    var ctx = audioCtx();
    if (!ctx || !sfx) return;
    stopRiser();
    try {
      var t = ctx.currentTime;
      var dur = 0.85;
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(132, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.5, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(sfx.master);
      osc.start(t);
      osc.stop(t + dur + 0.05);

      var len = Math.floor(ctx.sampleRate * 0.32);
      if (len > 0) {
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var data = buf.getChannelData(0);
        for (var i = 0; i < len; i += 1) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.4);
        }
        var src = ctx.createBufferSource();
        var snap = ctx.createGain();
        var hp = ctx.createBiquadFilter();
        src.buffer = buf;
        hp.type = "highpass";
        hp.frequency.value = 480;
        snap.gain.value = 0.22;
        src.connect(hp);
        hp.connect(snap);
        snap.connect(sfx.master);
        src.start(t);
      }

      window.setTimeout(sfxClose, 1500);
    } catch (err) {}
  }

  function sfxClose() {
    if (!sfx) return;
    var s = sfx;
    sfx = null;
    holdOsc = null;
    holdGain = null;
    try {
      if (s.ctx && s.ctx.close && s.ctx.state !== "closed") {
        var closed = s.ctx.close();
        if (closed && closed.catch) closed.catch(function () {});
      }
    } catch (err) {}
  }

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

  /* ---------- the held breath, then the explosion ---------- */

  function suspense() {
    if (done || committed) return;
    committed = true;
    charging = false;
    if (chargeFrame) cancelAnimationFrame(chargeFrame);
    if (chargeRing) chargeRing.style.strokeDashoffset = "0";
    el.classList.remove("is-charging");
    el.classList.add("is-suspense");
    el.style.setProperty("--charge", "1");
    if (word) word.textContent = "NOW";
    if (cue) cue.removeAttribute("aria-hidden");
    announce("intro:suspense");
    suspenseTone();
    igniteTimer = window.setTimeout(function () {
      igniteTimer = 0;
      if (done || !el.classList.contains("is-suspense")) return;
      el.classList.add("is-igniting");
      if (word) word.textContent = "LISTEN";
    }, Math.max(0, SUSPENSE_MS - IGNITE_LEAD));
    window.setTimeout(ignite, SUSPENSE_MS);
  }

  function ignite() {
    if (done) return;
    done = true;
    committed = true;
    if (igniteTimer) {
      clearTimeout(igniteTimer);
      igniteTimer = 0;
    }
    el.classList.remove("is-suspense", "is-igniting");
    el.classList.add("is-burst");
    if (burstUi) burstUi.classList.add("is-on");
    paint(100);
    burst();
    boomTone();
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
    if (done || charging || committed) return;
    charging = true;
    chargeStart = performance.now();
    el.classList.add("is-charging");
    el.style.setProperty("--charge", "0");
    if (word) word.textContent = "OPEN";
    holdTone();
    announce("intro:hold");

    function step(now) {
      if (!charging) return;
      var t = Math.min(1, (now - chargeStart) / HOLD_MS);
      if (chargeRing) chargeRing.style.strokeDashoffset = String(100 - t * 100);
      el.style.setProperty("--charge", t.toFixed(3));
      if (t >= 1) {
        suspense();
        return;
      }
      chargeFrame = requestAnimationFrame(step);
    }
    chargeFrame = requestAnimationFrame(step);
  }

  function cancelCharge() {
    if (done || committed || !charging) return;
    charging = false;
    if (chargeFrame) cancelAnimationFrame(chargeFrame);
    el.classList.remove("is-charging");
    el.style.setProperty("--charge", "0");
    if (chargeRing) chargeRing.style.strokeDashoffset = "100";
    if (word) word.textContent = "HOLD";
    holdToneStop(true);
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
    if (done || committed) return;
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
