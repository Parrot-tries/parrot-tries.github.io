/* ------------------------------------------------------------------
   Guestbook client.
   GET  /api/guestbook  -> notes on the wall
   POST /api/guestbook  -> save a note (it shows on the wall right away)
   If the API is not there, the page says so and shows a demo note
   that is not saved.
------------------------------------------------------------------ */
(function () {
  "use strict";

  var form = document.getElementById("noteForm");
  var list = document.getElementById("wallList");
  var status = document.getElementById("noteStatus");
  var count = document.getElementById("noteCount");
  var message = document.getElementById("noteMessage");
  var name = document.getElementById("noteName");
  var submit = document.getElementById("noteSubmit");
  var refresh = document.getElementById("noteRefresh");
  if (!form || !list) return;

  var SITE = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  var cfg = (SITE && SITE.guestbook) || {};
  var maxLen = cfg.maxLength || 140;
  var nameMaxLen = cfg.nameMaxLength || 40;
  var offline = false;
  var maxLabel = document.getElementById("noteMax");

  /* GitHub Pages (github.io, is-a.dev and is-a.bot) is static hosting, so
     the wall talks to the Worker that owns the database. Everywhere else
     the API is same-origin. */
  var API = /(^|\.)(github\.io|is-a\.dev|is-a\.bot)$/i.test(location.hostname)
    ? "https://sugat-portfolio-mxyr2f.freebuff.site"
    : "";

  var ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return ESC[c];
    });
  }

  function timeAgo(iso) {
    var then = new Date(iso).getTime();
    if (!then) return "";
    var diff = Math.max(0, Date.now() - then) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    if (diff < 604800) return Math.floor(diff / 86400) + "d ago";
    var d = new Date(iso);
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  /* state: "live" (saved on the wall) or "demo" (no database, nothing saved) */
  function noteHTML(n, state) {
    var demo = state === "demo";
    var flag = demo ? '<span class="note-flag">not saved</span>' : "";
    return (
      '<article class="note' + (demo ? " is-pending" : "") + '">' +
      '<div class="note-head"><span class="note-name">' +
      esc(n.name || "Anonymous") +
      flag +
      '</span><span class="note-time">' +
      esc(demo ? "just now" : timeAgo(n.created_at)) +
      "</span></div>" +
      '<p class="note-text">' +
      esc(n.message) +
      "</p></article>"
    );
  }

  function setStatus(text, kind) {
    if (!status) return;
    status.textContent = text || "";
    status.className = "form-status" + (kind ? " is-" + kind : "");
  }

  function timeoutFetch(url, options, ms) {
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var opts = options || {};
    if (ctrl) opts.signal = ctrl.signal;
    var timer = ctrl
      ? window.setTimeout(function () {
          ctrl.abort();
        }, ms || 10000)
      : null;
    return fetch(url, opts).then(
      function (res) {
        if (timer) window.clearTimeout(timer);
        return res;
      },
      function (err) {
        if (timer) window.clearTimeout(timer);
        throw err;
      }
    );
  }

  function load() {
    list.innerHTML = '<p class="wall-empty">Loading notes…</p>';
    list.setAttribute("aria-busy", "true");
    list.classList.add("is-loading");
    timeoutFetch(API + "/api/guestbook", { headers: { Accept: "application/json" } }, 10000)
      .then(function (res) {
        if (!res.ok) throw new Error("bad status " + res.status);
        return res.json();
      })
      .then(function (data) {
        offline = false;
        list.removeAttribute("aria-busy");
        list.classList.remove("is-loading");
        var notes = (data && data.notes) || [];
        if (!notes.length) {
          list.innerHTML = '<p class="wall-empty">' + esc(cfg.empty || "No notes yet.") + "</p>";
          return;
        }
        list.innerHTML = notes.map(function (n) {
          return noteHTML(n, false);
        }).join("");
      })
      .catch(function () {
        offline = true;
        list.removeAttribute("aria-busy");
        list.classList.remove("is-loading");
        list.innerHTML =
          '<p class="wall-empty">' +
          esc("The wall is offline right now, so saved notes do not load. You can still try a note: it shows here as a demo and is not saved.") +
          "</p>";
      });
  }

  if (message && count) {
    message.maxLength = maxLen;
    if (maxLabel) maxLabel.textContent = String(maxLen);
    message.addEventListener("input", function () {
    if (message) {
      if (message.value.length > maxLen) message.value = message.value.slice(0, maxLen);
      count.textContent = String(message.value.length);
      if (message.value.trim().length >= 2) {
        message.removeAttribute("aria-invalid");
        form.classList.remove("has-error");
      }
    }
  });
  }
  if (name) name.maxLength = nameMaxLen;

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var text = (message && message.value.trim()) || "";
    var who = (name && name.value.trim()) || "";
    if (who.length > nameMaxLen) who = who.slice(0, nameMaxLen);
    var honey = form.querySelector('input[name="website"]');

    if (honey && honey.value) return;
    if (text.length < 2) {
      setStatus("Write a short note first.", "error");
      form.classList.add("has-error");
      if (message) {
        message.setAttribute("aria-invalid", "true");
        message.focus();
      }
      return;
    }
    if (text.length > maxLen) {
      setStatus("Keep it under " + maxLen + " characters.", "error");
      if (message) {
        message.setAttribute("aria-invalid", "true");
        message.focus();
      }
      return;
    }

    submit.disabled = true;
    setStatus("Sending…");

    timeoutFetch(
      API + "/api/guestbook",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: who, message: text })
      },
      10000
    )
      .then(function (res) {
        return res.json().then(function (body) {
          return { ok: res.ok, status: res.status, body: body || {} };
        });
      })
      .then(function (out) {
        if (out.ok) {
          setStatus(out.body.message || "Thanks. Your note is on the wall.", "ok");
          if (status) {
            var thanks = document.createElement("a");
            thanks.className = "form-thanks-link";
            thanks.href = "thank-you.html?from=guestbook";
            thanks.textContent = "Thank-you page →";
            status.appendChild(document.createTextNode(" "));
            status.appendChild(thanks);
          }
          form.reset();
          if (count) count.textContent = "0";
          if (out.body.note) {
            var empty = list.querySelector(".wall-empty");
            if (empty) empty.remove();
            list.insertAdjacentHTML("afterbegin", noteHTML(out.body.note, "live"));
          }
          return;
        }
        /* a real server answer, not a network drop: do not fake a demo note */
        setStatus(
          out.body.error || "The wall had a problem (code " + out.status + "). Your note was not saved.",
          "error"
        );
      })
      .catch(function (err) {
        if (err && err.name === "AbortError") {
          setStatus("The wall took too long to answer. Your note was not saved.", "error");
          return;
        }
        /* network only: show it, say clearly that nothing was saved */
        var empty = list.querySelector(".wall-empty");
        if (empty) empty.remove();
        list.insertAdjacentHTML("afterbegin", noteHTML({ name: who, message: text }, "demo"));
        setStatus("Demo only: the wall has no database right now, so this note is not saved.", "error");
        form.reset();
        if (count) count.textContent = "0";
      })
      .then(function () {
        submit.disabled = false;
      });
  });

  /* Do not fetch the wall while it is far below the fold. */
  var started = false;
  function start() {
    if (started) return;
    started = true;
    load();
  }

  if (refresh) {
    refresh.addEventListener("click", function () {
      started = true;
      load();
    });
  }

  var box = document.getElementById("guestbook");
  if (box && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i += 1) {
          if (entries[i].isIntersecting) {
            start();
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "500px 0px", threshold: 0 }
    );
    io.observe(box);
  } else {
    start();
  }
})();
