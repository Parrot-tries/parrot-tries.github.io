/* ------------------------------------------------------------------
   A globe with the real country borders, drawn by hand on a canvas.
   Drag it to turn it. It zooms in on Nepal, and marks Nepal,
   Kathmandu and Dhumbarahi. No library, no map tiles.
   The border data is a small copy of Natural Earth (public domain).
------------------------------------------------------------------ */
(function () {
  "use strict";

  var canvas = document.getElementById("globe");
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext("2d");
  var wrap = canvas.parentElement;
  var hint = document.getElementById("globeHint");
  var pinsBox = document.getElementById("globePins");
  var zoomBtn = document.getElementById("globeZoom");
  var section = document.getElementById("map");
  var altNum = document.getElementById("globeAltNum");
  var altUnit = document.getElementById("globeAltUnit");

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lean = window.__LEAN__ === true || document.documentElement.classList.contains("is-lean");
  var DPR = Math.min(window.devicePixelRatio || 1, lean ? 1 : 2);

  var C = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : null;
  var home = {
    lon: 84.1,
    lat: 27.5,
    zoom: 4.6
  };
  var places =
    (C && C.person && C.person.places) || [
      { label: "Nepal", lat: 27.9, lon: 84.1 },
      { label: "Kathmandu", lat: 27.7172, lon: 85.324 },
      { label: "Dhumbarahi", lat: 27.7247, lon: 85.332 }
    ];

  /* The province capitals sit on the globe as quiet dots once Nepal is
     in frame. Hovering a row in the dossier lights one up. */
  var provincePlaces = [];
  var provinceFocus = -1;
  var provinceList = (C && C.person && C.person.provinces) || [];
  for (var pi = 0; pi < provinceList.length; pi += 1) {
    var prov = provinceList[pi];
    if (typeof prov.lat === "number" && typeof prov.lon === "number") {
      provincePlaces.push({ label: prov.name, lat: prov.lat, lon: prov.lon });
    }
  }

  document.addEventListener("globe:focus", function (event) {
    provinceFocus =
      event && typeof event.detail === "number" ? event.detail : -1;
    wake();
  });

  /* view */
  var lon = 84.1;
  var lat = 22;
  var zoom = 1;
  var zoomTarget = 1;
  var spin = reduce || lean ? 0 : 0.05;
  var vel = 0;
  var dragging = false;
  var lastX = 0;
  var lastY = 0;
  var moved = 0;
  var autoDone = false;

  var NE = { lat: 27.9, lon: 84.1 };
  var countries = null;
  var shapes = [];
  var cssW = 0;
  var cssH = 0;
  var baseR = 150;
  var loaded = false;
  var loading = false;
  var visible = false;
  var running = false;

  function unit(latDeg, lonDeg) {
    var p = (latDeg * Math.PI) / 180;
    var l = (lonDeg * Math.PI) / 180;
    return [Math.cos(p) * Math.cos(l), Math.sin(p), Math.cos(p) * Math.sin(l)];
  }

  function build() {
    shapes = [];
    if (!countries) return;
    for (var i = 0; i < countries.features.length; i += 1) {
      var f = countries.features[i];
      var rings = [];
      for (var r = 0; r < f.r.length; r += 1) {
        var ring = f.r[r];
        var vec = new Float32Array(ring.length * 3);
        for (var k = 0; k < ring.length; k += 1) {
          var u = unit(ring[k][1], ring[k][0]);
          vec[k * 3] = u[0];
          vec[k * 3 + 1] = u[1];
          vec[k * 3 + 2] = u[2];
        }
        rings.push(vec);
      }
      shapes.push({ name: f.n, rings: rings });
    }
  }

  /* Typed arrays arrive already built, so the page only adopts them. */
  function adopt(payload) {
    var next = [];
    var list = payload.shapes || [];
    for (var i = 0; i < list.length; i += 1) {
      var item = list[i];
      var rings = [];
      for (var r = 0; r < item.r.length; r += 1) {
        rings.push(new Float32Array(item.r[r]));
      }
      next.push({ name: item.n, rings: rings });
    }
    shapes = next;
    loaded = true;
    loading = false;
    draw();
  }

  /* If workers are unavailable, parse here. The map is already on screen
     by now, so waiting for a tap is long gone. */
  function loadDirect() {
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl
      ? window.setTimeout(function () {
          ctrl.abort();
        }, 8000)
      : null;
    fetch("data/countries.json", ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) {
        if (!r.ok) throw new Error("bad status");
        return r.json();
      })
      .then(function (d) {
        countries = d;
        build();
        loaded = true;
        loading = false;
        if (timer) window.clearTimeout(timer);
        draw();
      })
      .catch(function () {
        loading = false;
        if (timer) window.clearTimeout(timer);
        if (hint) hint.textContent = "Map data is offline";
      });
  }

  function load() {
    if (loaded || loading || !window.fetch) return;
    loading = true;

    var worker = null;
    if (window.Worker) {
      try {
        worker = new Worker("globe-worker.js");
      } catch (err) {
        worker = null;
      }
    }
    if (!worker) {
      loadDirect();
      return;
    }

    var settled = false;
    var timer = window.setTimeout(fallback, 8000);

    function cleanup() {
      if (timer) {
        window.clearTimeout(timer);
        timer = 0;
      }
      if (worker) {
        worker.onmessage = null;
        worker.onerror = null;
        worker.terminate();
        worker = null;
      }
    }

    function fallback() {
      if (settled) return;
      settled = true;
      cleanup();
      loadDirect();
    }

    worker.onmessage = function (event) {
      if (settled) return;
      var payload = event.data || {};
      if (payload.error) {
        fallback();
        return;
      }
      settled = true;
      cleanup();
      adopt(payload);
    };
    worker.onerror = fallback;
  }

  function resize() {
    var box = wrap.getBoundingClientRect();
    var next = Math.max(200, Math.round(Math.min(box.width || 320, box.height || box.width || 320, 720)));
    if (next === cssW && canvas.width) return;
    cssW = next;
    cssH = next;
    canvas.width = Math.round(cssW * DPR);
    canvas.height = Math.round(cssH * DPR);
    baseR = cssW * 0.38;
    draw();
    updatePins();
  }

  /* turn earth space into screen space */
  function rotator() {
    var L = (lon * Math.PI) / 180;
    var P = (lat * Math.PI) / 180;
    return {
      sinL: Math.sin(L),
      cosL: Math.cos(L),
      sinP: Math.sin(P),
      cosP: Math.cos(P)
    };
  }

  function place(v, m, cx, cy, r, i) {
    var ex = v[i * 3];
    var ey = v[i * 3 + 1];
    var ez = v[i * 3 + 2];
    var x1 = ez * m.cosL - ex * m.sinL;
    var z1 = ex * m.cosL + ez * m.sinL;
    var y = ey * m.cosP - z1 * m.sinP;
    var z = ey * m.sinP + z1 * m.cosP;
    return { x: cx + x1 * r, y: cy - y * r, z: z };
  }

  function pinPoint(p, m, cx, cy, r) {
    var u = unit(p.lat, p.lon);
    var x1 = u[2] * m.cosL - u[0] * m.sinL;
    var z1 = u[0] * m.cosL + u[2] * m.sinL;
    var y = u[1] * m.cosP - z1 * m.sinP;
    var z = u[1] * m.sinP + z1 * m.cosP;
    return { x: cx + x1 * r, y: cy - y * r, z: z };
  }

  function path(ring, m, cx, cy, r) {
    ctx.beginPath();
    var minX = 1e9;
    var maxX = -1e9;
    var minY = 1e9;
    var maxY = -1e9;
    var n = ring.length / 3;
    for (var i = 0; i < n; i += 1) {
      var ex = ring[i * 3];
      var ey = ring[i * 3 + 1];
      var ez = ring[i * 3 + 2];
      var x1 = ez * m.cosL - ex * m.sinL;
      var z1 = ex * m.cosL + ez * m.sinL;
      var y = ey * m.cosP - z1 * m.sinP;
      var z = ey * m.sinP + z1 * m.cosP;

      var sx;
      var sy;
      if (z > 0.01) {
        sx = cx + x1 * r;
        sy = cy - y * r;
      } else {
        var len = Math.sqrt(x1 * x1 + y * y) || 1;
        sx = cx + (x1 / len) * r;
        sy = cy - (y / len) * r;
      }
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
      if (sx < minX) minX = sx;
      if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy;
      if (sy > maxY) maxY = sy;
    }
    ctx.closePath();
    return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
  }

  function draw() {
    var w = canvas.width;
    var h = canvas.height;
    var cx = w / 2;
    var cy = h / 2;
    var r = baseR * zoom * DPR;
    var m = rotator();

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);

    /* ocean: glass, not paint. Low alpha so the page's stars read through. */
    var sea = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r);
    sea.addColorStop(0, "rgba(22, 28, 35, 0.46)");
    sea.addColorStop(0.72, "rgba(13, 17, 22, 0.34)");
    sea.addColorStop(1, "rgba(8, 10, 14, 0.5)");
    ctx.fillStyle = sea;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    /* a wide sheen across the upper left, like light on a lens */
    var sheen = ctx.createRadialGradient(
      cx - r * 0.4,
      cy - r * 0.45,
      r * 0.02,
      cx,
      cy,
      r * 1.02
    );
    sheen.addColorStop(0, "rgba(242, 239, 232, 0.075)");
    sheen.addColorStop(0.32, "rgba(242, 239, 232, 0.015)");
    sheen.addColorStop(0.72, "rgba(242, 239, 232, 0)");
    sheen.addColorStop(1, "rgba(242, 239, 232, 0.04)");
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    /* graticule */
    if (shapes.length) {
      ctx.strokeStyle = "rgba(242,239,232,0.055)";
      ctx.lineWidth = Math.max(1, w / 1400);
      var g;
      var gstep = lean ? 6 : 4;
      for (g = -60; g <= 60; g += 30) {
        ctx.beginPath();
        var first = true;
        for (var lo = -180; lo <= 180; lo += gstep) {
          var q = pinPoint({ lat: g, lon: lo }, m, cx, cy, r);
          if (q.z <= 0) {
            first = true;
            continue;
          }
          if (first) {
            ctx.moveTo(q.x, q.y);
            first = false;
          } else {
            ctx.lineTo(q.x, q.y);
          }
        }
        ctx.stroke();
      }
      for (g = -180; g < 180; g += 30) {
        ctx.beginPath();
        var on = true;
        for (var la = -90; la <= 90; la += gstep) {
          var v = pinPoint({ lat: la, lon: g }, m, cx, cy, r);
          if (v.z <= 0) {
            on = true;
            continue;
          }
          if (on) {
            ctx.moveTo(v.x, v.y);
            on = false;
          } else {
            ctx.lineTo(v.x, v.y);
          }
        }
        ctx.stroke();
      }

      /* far side of the glass: same grid, fainter, under the land */
      if (zoom < 2.4) {
        ctx.strokeStyle = "rgba(242,239,232,0.03)";
        for (g = -60; g <= 60; g += 30) {
          ctx.beginPath();
          var backFirst = true;
          for (var blo = -180; blo <= 180; blo += gstep * 2) {
            var bq = pinPoint({ lat: g, lon: blo }, m, cx, cy, r);
            if (bq.z >= 0) {
              backFirst = true;
              continue;
            }
            if (backFirst) {
              ctx.moveTo(bq.x, bq.y);
              backFirst = false;
            } else {
              ctx.lineTo(bq.x, bq.y);
            }
          }
          ctx.stroke();
        }
        for (g = -180; g < 180; g += 30) {
          ctx.beginPath();
          var backOn = true;
          for (var bla = -90; bla <= 90; bla += gstep * 2) {
            var bv = pinPoint({ lat: bla, lon: g }, m, cx, cy, r);
            if (bv.z >= 0) {
              backOn = true;
              continue;
            }
            if (backOn) {
              ctx.moveTo(bv.x, bv.y);
              backOn = false;
            } else {
              ctx.lineTo(bv.x, bv.y);
            }
          }
          ctx.stroke();
        }
      }
    }

    /* countries */
    var edge = Math.max(1, (w / 900) * (zoom > 2 ? 1.4 : 1));
    ctx.lineJoin = "round";

    for (var i = 0; i < shapes.length; i += 1) {
      var s = shapes[i];
      var nepal = s.name === "Nepal";
      var any = false;

      for (var k = 0; k < s.rings.length; k += 1) {
        var box = path(s.rings[k], m, cx, cy, r);
        if (box.maxX < -8 || box.minX > w + 8 || box.maxY < -8 || box.minY > h + 8) continue;
        any = true;
        ctx.fillStyle = nepal
          ? "rgba(242, 239, 232, 0.82)"
          : "rgba(34, 40, 47, 0.45)";
        ctx.fill();
        ctx.strokeStyle = nepal
          ? "rgba(242, 239, 232, 0.9)"
          : "rgba(242, 239, 232, 0.22)";
        ctx.lineWidth = nepal ? edge * 1.6 : edge;
        ctx.stroke();
      }
      if (any && nepal) {
        /* a soft ring so the country is easy to find */
        var c = pinPoint(NE, m, cx, cy, r);
        if (c.z > 0) {
          ctx.strokeStyle = "rgba(242,239,232,0.35)";
          ctx.lineWidth = Math.max(1, w / 700);
          ctx.beginPath();
          ctx.arc(c.x, c.y, Math.max(10, baseR * DPR * 0.16), 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    /* province capitals: dark pins on the cream country */
    if (provincePlaces.length && zoom > 1.5) {
      var fade = Math.min(1, (zoom - 1.5) / 0.7);
      var dotScale = Math.max(0.9, Math.min(1.5, zoom / 3.4));
      for (var pd = 0; pd < provincePlaces.length; pd += 1) {
        var pp = pinPoint(provincePlaces[pd], m, cx, cy, r);
        if (pp.z <= 0.02) continue;
        var hot = pd === provinceFocus;
        var rad = (hot ? 4.4 : 2.5) * DPR * dotScale;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, rad, 0, Math.PI * 2);
        ctx.fillStyle = hot
          ? "rgba(10, 10, 12, 0.95)"
          : "rgba(10, 10, 12, " + (0.5 * fade).toFixed(3) + ")";
        ctx.fill();
        ctx.beginPath();
        ctx.arc(
          pp.x,
          pp.y,
          rad + (hot ? 5 : 2.4) * DPR,
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = hot
          ? "rgba(10, 10, 12, 0.85)"
          : "rgba(10, 10, 12, " + (0.26 * fade).toFixed(3) + ")";
        ctx.lineWidth = Math.max(1, w / 900);
        ctx.stroke();
      }
    }

    /* light from the top left, shade at the bottom right */
    var light = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
    light.addColorStop(0, "rgba(255,255,255,0.055)");
    light.addColorStop(0.45, "rgba(255,255,255,0)");
    light.addColorStop(1, "rgba(0,0,0,0.22)");
    ctx.fillStyle = light;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    /* the glass edge: a thin bright band inside the rim */
    var inner = ctx.createRadialGradient(cx, cy, r * 0.76, cx, cy, r);
    inner.addColorStop(0, "rgba(242,239,232,0)");
    inner.addColorStop(0.82, "rgba(242,239,232,0.015)");
    inner.addColorStop(1, "rgba(242,239,232,0.09)");
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    /* outer glow, then the rim itself */
    if (!lean) {
      var halo = ctx.createRadialGradient(cx, cy, r * 0.94, cx, cy, r * 1.10);
      halo.addColorStop(0, "rgba(242,239,232,0)");
      halo.addColorStop(0.45, "rgba(242,239,232,0.07)");
      halo.addColorStop(1, "rgba(242,239,232,0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.10, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(242,239,232,0.26)";
    ctx.lineWidth = Math.max(1, w / 800);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    var air = null;
    if (!lean) {
      air = ctx.createRadialGradient(cx, cy, r * 1.0, cx, cy, r * 1.16);
      air.addColorStop(0, "rgba(242,239,232,0.10)");
      air.addColorStop(1, "rgba(242,239,232,0)");
      ctx.fillStyle = air;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.16, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ---------- labels ---------- */

  var pinEls = [];

  function makePins() {
    if (!pinsBox) return;
    pinsBox.innerHTML = "";
    pinEls = [];
    for (var i = 0; i < places.length; i += 1) {
      var el = document.createElement("span");
      el.className = "pin" + (i === 0 ? " pin-main" : i === 1 ? " pin-city" : " pin-area");
      el.innerHTML = '<i aria-hidden="true"></i><b>' + places[i].label + "</b>";
      pinsBox.appendChild(el);
      pinEls.push(el);
    }
  }

  function updatePins() {
    if (!pinEls.length) return;
    var m = rotator();
    var w = canvas.width / DPR;
    var h = canvas.height / DPR;
    var r = baseR * zoom;
    var on = zoom > 1.9;
    if (pinsBox) pinsBox.classList.toggle("is-on", on);

    for (var i = 0; i < pinEls.length; i += 1) {
      var p = pinPoint(places[i], m, w / 2, h / 2, r);
      var show = on && p.z > 0.02 && p.x > -30 && p.x < w + 30 && p.y > -30 && p.y < h + 30;
      var el = pinEls[i];
      el.style.opacity = show ? "1" : "0";
      if (!show) continue;
      el.style.transform = "translate3d(" + p.x.toFixed(1) + "px," + p.y.toFixed(1) + "px,0)";
    }
  }

  /* ---------- altitude ----------
     The camera altitude is the inverse of the zoom, so the number falls
     as the globe fills the frame. Scroll drives the zoom until the
     visitor takes the globe by hand. */

  var CAM_TOP = 20000;
  var CAM_K = 2.751;
  var autoZoom = true;
  var altText = "";
  var shownZoom = 1;

  function altitudeFor(z) {
    return CAM_TOP * Math.exp(-CAM_K * (Math.max(1, z) - 1));
  }

  function paintAlt(z) {
    if (!altNum) return;
    var km = altitudeFor(typeof z === "number" ? z : shownZoom);
    var value = km >= 10 ? Math.round(km) : Math.max(1, Math.round(km * 1000));
    var unit = km >= 10 ? "km" : "m";
    var text = value.toLocaleString("en-GB");
    if (text === altText && altUnit && altUnit.textContent === unit) return;
    altText = text;
    altNum.textContent = text;
    if (altUnit) altUnit.textContent = unit;
  }

  function scrollZoom() {
    if (!autoZoom || !section) return;
    var vh = window.innerHeight || 1;
    var box = section.getBoundingClientRect();
    var centre = box.top + box.height * 0.5;
    var p = 1 - (centre - vh * 0.45) / (vh * 0.55);
    p = Math.max(0, Math.min(1, p));
    var next = 1 + p * 1.7;
    if (Math.abs(next - zoomTarget) > 0.002) {
      zoomTarget = next;
      wake();
    }
    shownZoom += (zoomTarget - shownZoom) * 0.5;
    paintAlt(shownZoom);
  }

  function takeOver() {
    autoZoom = false;
  }

  /* ---------- turning and zooming ---------- */

  var lastDraw = 0;

  function frame(now) {
    if (!running) return;
    now = now || 0;

    if (lean && now - lastDraw < 33) {
      requestAnimationFrame(frame);
      return;
    }

    var turning =
      dragging || spin !== 0 || Math.abs(vel) > 0.0004 || Math.abs(zoomTarget - zoom) > 0.001;
    if (!turning) {
      running = false;
      return;
    }
    lastDraw = now;

    if (!dragging) {
      if (zoom < 1.4 && spin) lon += spin + vel;
      vel *= 0.94;
      if (Math.abs(vel) < 0.0004) vel = 0;
    }
    if (lon > 180) lon -= 360;
    if (lon < -180) lon += 360;

    if (Math.abs(zoomTarget - zoom) > 0.001) {
      zoom += (zoomTarget - zoom) * 0.09;
      if (zoomTarget > 1.4) {
        var dLon = ((home.lon - lon + 540) % 360) - 180;
        lon += dLon * 0.06;
        lat += (home.lat - lat) * 0.06;
      }
    } else {
      zoom = zoomTarget;
    }

    draw();
    updatePins();
    shownZoom = zoom;
    paintAlt(zoom);
    if (running) requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    running = true;
    lastDraw = 0;
    requestAnimationFrame(frame);
  }

  function wake() {
    if (visible) start();
  }

  function stop() {
    running = false;
  }

  function goHome(on) {
    zoomTarget = on ? home.zoom : 1;
    if (hint) hint.textContent = on ? "Nepal, Kathmandu, Dhumbarahi" : "drag to turn";
    if (zoomBtn) zoomBtn.textContent = on ? "Back out" : "Zoom to Nepal";
    if (!on) {
      lat = Math.max(-40, Math.min(40, lat));
    }
    wake();
  }

  function onDown(e) {
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.classList.add("is-dragging");
    wake();
  }

  function onMove(e) {
    if (!dragging) return;
    var dx = e.clientX - lastX;
    var dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    var k = zoom > 1.4 ? 1 / zoom : 1;
    lon -= dx * 0.35 * k;
    lat = Math.max(-80, Math.min(80, lat + dy * 0.22 * k));
    vel = -dx * 0.06 * k;
  }

  function onUp() {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove("is-dragging");
  }

  canvas.addEventListener("pointerdown", function (e) {
    takeOver();
    canvas.setPointerCapture(e.pointerId);
    onDown(e);
  });
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("pointerleave", onUp);

  if (zoomBtn) {
    zoomBtn.addEventListener("click", function () {
      takeOver();
      goHome(zoomTarget < 1.5);
    });
  }

  window.addEventListener("scroll", scrollZoom, { passive: true });

  window.addEventListener("resize", resize);

  requestAnimationFrame(function () {
    resize();
  });
  if ("ResizeObserver" in window) {
    new ResizeObserver(resize).observe(wrap);
  }

  makePins();
  if (hint) hint.textContent = "drag to turn";
  resize();
  draw();
  updatePins();
  scrollZoom();

  function show() {
    visible = true;
    load();
    start();
  }

  function hide() {
    visible = false;
    stop();
  }

  if (section && window.viewportWatch) {
    window.viewportWatch(
      section,
      function (r, vh, vw) {
        if (r.width <= 0 || r.height <= 0) return false;
        var w = Math.min(r.right, vw) - Math.max(r.left, 0);
        var h = Math.min(r.bottom, vh) - Math.max(r.top, 0);
        if (w <= 0 || h <= 0) return false;
        return (w * h) / (r.width * r.height) >= 0.04;
      },
      function (inView) {
        if (inView) show();
        else hide();
      }
    );
  } else {
    show();
  }


  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop();
    else if (visible) start();
  });

  /* zoom in the first time the section crosses the reading line */
  if (section && window.viewportWatch && !reduce) {
    window.viewportWatch(
      section,
      function (r, vh) {
        return r.top <= vh * 0.45 && r.bottom >= vh * 0.45;
      },
      function () {
        if (autoDone) return;
        autoDone = true;
        setTimeout(function () {
          goHome(true);
        }, 550);
      },
      { once: true }
    );
  }
})();
