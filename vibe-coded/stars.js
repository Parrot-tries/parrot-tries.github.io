/* ------------------------------------------------------------------
   A field of stars behind the page. It has depth: near stars move
   more than far stars when the mouse moves, and they drift away
   from the pointer. One shooting star now and then. No library.

   Paint budget: around 90 dots at 20fps and DPR 1. The field only
   animates while the hero is on screen, rests under reduced motion,
   and drops to a sparser 15fps pass on low-end devices.
------------------------------------------------------------------ */
(function () {
  "use strict";

  var canvas = document.getElementById("starfield");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var lean = window.__LEAN__ === true || document.documentElement.classList.contains("is-lean");

  var FRAME_GAP = lean ? 66 : 50;
  var DPR_CAP = 1;
  var COOL = "#eeece6";
  var WARM = "#f8f4eb";

  var W = 0;
  var H = 0;
  var stars = [];
  var rock = null;
  var nextRock = 0;
  var t0 = 0;
  var running = true;
  var inHero = true;

  /* pointer, smoothed */
  var tx = 0;
  var ty = 0;
  var sx = 0;
  var sy = 0;
  var px = -9999;
  var py = -9999;
  var hasPointer = false;
  var pointerUntil = 0;

  function build() {
    var count = Math.round(Math.min(96, Math.max(42, (W * H) / 20000)));
    if (lean) count = Math.round(count * 0.62);
    stars = [];
    for (var i = 0; i < count; i += 1) {
      var z = 0.25 + Math.random() * 0.75;
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        z: z,
        r: 0.4 + z * 1.35,
        a: 0.22 + Math.random() * 0.55,
        p: Math.random() * Math.PI * 2,
        s: 0.4 + Math.random() * 1.3,
        warm: Math.random() < 0.12
      });
    }
  }

  function resize() {
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(W * DPR_CAP);
    canvas.height = Math.round(H * DPR_CAP);
    ctx.setTransform(DPR_CAP, 0, 0, DPR_CAP, 0, 0);
    build();
    draw(0);
  }

  var lastPaint = 0;

  function wake() {
    if (reduce || !running || !inHero) return;
    requestAnimationFrame(draw);
  }

  function draw(t) {
    t = t || 0;
    if (!running || !inHero) return;

    /* 20fps is plenty for a background; less on a low-end device */
    if (!reduce && lastPaint && t - lastPaint < FRAME_GAP) {
      requestAnimationFrame(draw);
      return;
    }
    lastPaint = t;
    if (!t0) t0 = t;
    var sec = (t - t0) / 1000;
    var magnetOn = hasPointer && !reduce && t < pointerUntil;

    if (magnetOn) {
      sx += (tx - sx) * 0.055;
      sy += (ty - sy) * 0.055;
    } else if (Math.abs(sx) > 0.002 || Math.abs(sy) > 0.002) {
      sx *= 0.94;
      sy *= 0.94;
    } else {
      sx = 0;
      sy = 0;
    }

    ctx.clearRect(0, 0, W, H);

    for (var i = 0; i < stars.length; i += 1) {
      var st = stars[i];

      if (!reduce) {
        st.x -= 0.06 * st.z;
        if (st.x < -8) st.x += W + 16;
        if (st.x > W + 8) st.x -= W + 16;
      }

      /* depth: near stars shift more with the pointer */
      var x = st.x - sx * 26 * st.z;
      var y = st.y - sy * 18 * st.z;

      /* the pointer acts like a magnet: stars near it pull in and
         swing around it, then let go when the pointer moves away */
      if (magnetOn) {
        var dx = px - x;
        var dy = py - y;
        var d2 = dx * dx + dy * dy;
        var reach = 230;
        if (d2 < reach * reach) {
          var d = Math.sqrt(d2) || 0.01;
          var k = 1 - d / reach;
          var pull = k * k * 140 * (0.45 + 0.55 * st.z);
          if (pull > d * 0.9) pull = d * 0.9;
          var ux = dx / d;
          var uy = dy / d;
          x += ux * pull - uy * pull * 0.55;
          y += uy * pull + ux * pull * 0.55;
        }
      }

      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;

      var tw = reduce ? 1 : 0.62 + 0.38 * Math.sin(sec * st.s + st.p);
      var alpha = st.a * tw;

      if (magnetOn) {
        var hx = x - px;
        var hy = y - py;
        var near = 1 - Math.min(1, Math.sqrt(hx * hx + hy * hy) / 150);
        if (near > 0) alpha = Math.min(1, alpha + near * near * 0.45);
      }

      ctx.fillStyle = st.warm ? WARM : COOL;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, st.r, 0, 6.2832);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (!reduce && !lean) drawRock(sec);

    if (running && inHero && !reduce) requestAnimationFrame(draw);
  }

  function drawRock(sec) {
    if (!rock && sec > nextRock) {
      var fromLeft = Math.random() < 0.5;
      rock = {
        x: fromLeft ? -60 : W * (0.25 + Math.random() * 0.6),
        y: H * Math.random() * 0.45,
        vx: fromLeft ? 5.2 : 4.4,
        vy: fromLeft ? 2.1 : 2.6,
        life: 60 + Math.random() * 40
      };
      nextRock = sec + 9 + Math.random() * 8;
    }

    if (!rock) return;

    rock.x += rock.vx;
    rock.y += rock.vy;
    rock.life -= 1;

    var tail = 90;
    var grad = ctx.createLinearGradient(
      rock.x - rock.vx * 14,
      rock.y - rock.vy * 14,
      rock.x,
      rock.y
    );
    grad.addColorStop(0, "rgba(242, 239, 232, 0)");
    grad.addColorStop(1, "rgba(248, 244, 235, 0.55)");

    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(rock.x - rock.vx * (tail / 22), rock.y - rock.vy * (tail / 22));
    ctx.lineTo(rock.x, rock.y);
    ctx.stroke();

    if (rock.life <= 0 || rock.x > W + 140 || rock.y > H + 140) rock = null;
  }

  function onMove(e) {
    hasPointer = true;
    px = e.clientX;
    py = e.clientY;
    tx = (px / W - 0.5) * 2;
    ty = (py / H - 0.5) * 2;
    pointerUntil = performance.now() + 900;
  }

  if (fine && !reduce) {
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", function () {
      hasPointer = false;
    });
  }

  /* The field sits behind the opening screens; once the reader is deep
     in the work grid there is nothing to repaint every frame. */
  function checkHero() {
    var next = (window.scrollY || 0) < (window.innerHeight || H) * 1.15;
    if (next === inHero) return;
    inHero = next;
    if (inHero) {
      t0 = 0;
      lastPaint = 0;
      wake();
    }
  }

  window.addEventListener("scroll", checkHero, { passive: true });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      running = false;
    } else if (!running && !reduce) {
      running = true;
      t0 = 0;
      lastPaint = 0;
      wake();
    }
  });

  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  });

  resize();
  checkHero();
  if (!reduce) wake();
})();
