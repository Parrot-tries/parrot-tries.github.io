/* ------------------------------------------------------------------
   Serves the static site and runs the guestbook API.

   API
   GET  /api/guestbook                  notes on the wall, newest first
   POST /api/guestbook                  add a note (shows on the wall right away)
   POST /api/guestbook/moderate         list, hide, restore or delete a note
                                        header: x-key: <MODERATE_KEY>

   Storage: D1 binding DB. The tables are made on the first request.
   Notes publish themselves; set MODERATE_KEY in Sites to take one down
   later or delete it.
------------------------------------------------------------------ */

const MAX_NAME = 40;
const MAX_NOTE = 140;
const PER_HOUR = 5;
const MOD_PER_HOUR = 30;

const SECURITY_HEADERS = {
  "content-security-policy":
    "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com https://www.youtube.com https://s.ytimg.com; worker-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https:; media-src 'self'; frame-src https://www.youtube.com https://www.youtube-nocookie.com; connect-src 'self' https://api.open-meteo.com https://archive-api.open-meteo.com https://air-quality-api.open-meteo.com https://api.lanyard.rest https://cloudflareinsights.com; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()"
};

/* Keep redirects on the live Pages origin until sugat.is-a.dev (or the
   sugat.is-a.bot mirror) resolves. Both domains are already on the API
   origin allow-list. */
const PAGES = "https://parrot-tries.github.io";

const ALLOWED_ORIGINS = [
  "https://sugat.is-a.dev",
  "https://sugat.is-a.bot",
  "https://parrot-tries.github.io",
  "https://sugat-portfolio-mxyr2f.freebuff.site"
];

function corsHeaders(origin) {
  const allow = ALLOWED_ORIGINS.indexOf(origin) !== -1 ? origin : ALLOWED_ORIGINS[0];
  return {
    "access-control-allow-origin": allow,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type, accept, x-key",
    "access-control-max-age": "86400",
    vary: "origin"
  };
}

function withCors(res, origin) {
  const out = new Headers(res.headers);
  const extra = corsHeaders(origin);
  Object.keys(extra).forEach((k) => out.set(k, extra[k]));
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: out });
}

function harden(res) {
  const out = new Headers(res.headers);
  Object.keys(SECURITY_HEADERS).forEach((k) => out.set(k, SECURITY_HEADERS[k]));
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers: out
  });
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS notes (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     name TEXT NOT NULL,
     message TEXT NOT NULL,
     created_at TEXT NOT NULL,
     approved INTEGER NOT NULL DEFAULT 0,
     ip TEXT NOT NULL DEFAULT ''
   )`,
  `CREATE INDEX IF NOT EXISTS notes_approved ON notes (approved, id DESC)`,
  `CREATE INDEX IF NOT EXISTS notes_ip ON notes (ip, created_at)`,
  `CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)`
];

let schemaReady = false;

/* Notes used to wait for an approval key that was never set, so the wall
   stayed empty. Publish them once, then let new notes publish on write. */
const MIGRATION = "auto_publish_v1";

async function ensureSchema(db) {
  if (schemaReady) return;
  for (const sql of SCHEMA) {
    await db.prepare(sql).run();
  }
  const done = await db.prepare("SELECT v FROM meta WHERE k = ?").bind(MIGRATION).first();
  if (!done) {
    await db.prepare("UPDATE notes SET approved = 1 WHERE approved = 0").run();
    await db
      .prepare("INSERT OR REPLACE INTO meta (k, v) VALUES (?, ?)")
      .bind(MIGRATION, new Date().toISOString())
      .run();
  }
  schemaReady = true;
}

function json(body, status, extra) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: Object.assign(
      {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "no-store"
      },
      SECURITY_HEADERS,
      extra || {}
    )
  });
}

/* Keep letters, numbers and normal punctuation. Drop control characters.
   The client escapes text again before it goes into the page. */
function clean(value, max) {
  return String(value == null ? "" : value)
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

async function ipKey(request, env) {
  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "unknown";
  const salt = (env && env.IP_SALT) || "sugat-portfolio-dev";
  const data = new TextEncoder().encode(salt + "|" + ip.split(",")[0].trim());
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function safeEqual(a, b) {
  const enc = new TextEncoder();
  const [da, db] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(String(a))),
    crypto.subtle.digest("SHA-256", enc.encode(String(b)))
  ]);
  const va = new Uint8Array(da);
  const vb = new Uint8Array(db);
  let diff = 0;
  for (let i = 0; i < va.length; i += 1) diff |= va[i] ^ vb[i];
  return diff === 0;
}

/* simple per-isolate moderation throttle */
const modHits = new Map();

function modAllowed(ip) {
  const now = Date.now();
  const windowStart = now - 60 * 60 * 1000;
  const list = (modHits.get(ip) || []).filter((t) => t > windowStart);
  if (list.length >= MOD_PER_HOUR) {
    modHits.set(ip, list);
    return false;
  }
  list.push(now);
  modHits.set(ip, list);
  return true;
}

async function listHandler(db) {
  await ensureSchema(db);
  const rows = await db
    .prepare(
      "SELECT id, name, message, created_at FROM notes WHERE approved = 1 ORDER BY id DESC LIMIT 50"
    )
    .all();
  return json({ notes: rows.results || [] });
}

async function addHandler(request, db, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "That was not valid JSON." }, 400);
  }

  if (!body || typeof body !== "object") return json({ error: "Bad request." }, 400);
  if (body.website) return json({ error: "Spam check failed." }, 400);

  const name = clean(body.name, MAX_NAME) || "Anonymous";
  const message = clean(body.message, MAX_NOTE);

  if (message.length < 2) return json({ error: "Write a short note first." }, 400);
  if (String(body.message || "").length > MAX_NOTE + 20) {
    return json({ error: `Keep it under ${MAX_NOTE} characters.` }, 400);
  }

  await ensureSchema(db);
  const key = await ipKey(request, env);
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const recent = await db
    .prepare("SELECT COUNT(*) AS n FROM notes WHERE ip = ? AND created_at > ?")
    .bind(key, since)
    .first();

  if (recent && recent.n >= PER_HOUR) {
    return json({ error: "Too many notes from here in one hour. Try again later." }, 429);
  }

  const createdAt = new Date().toISOString();
  const out = await db
    .prepare("INSERT INTO notes (name, message, created_at, approved, ip) VALUES (?, ?, ?, 1, ?)")
    .bind(name, message, createdAt, key)
    .run();

  return json(
    {
      ok: true,
      message: "Thanks. Your note is on the wall.",
      note: {
        id: out.meta && out.meta.last_row_id,
        name,
        message,
        created_at: createdAt
      }
    },
    201
  );
}

async function moderateHandler(request, db, env) {
  const key = env.MODERATE_KEY;
  if (!key) {
    return json({ error: "Moderation is off. Add a MODERATE_KEY secret in Sites." }, 503);
  }
  const given = request.headers.get("x-key") || "";
  if (!(await safeEqual(given, key))) {
    return json({ error: "Wrong key." }, 401);
  }

  const ip =
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for") ||
    "unknown";
  if (!modAllowed(ip.split(",")[0].trim())) {
    return json({ error: "Too many moderation calls. Try again later." }, 429);
  }

  await ensureSchema(db);
  let body;
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const action = body.action || "list";

  if (action === "list") {
    const [pending, approved] = await Promise.all([
      db.prepare("SELECT id, name, message, created_at, approved FROM notes WHERE approved = 0 ORDER BY id DESC LIMIT 100").all(),
      db.prepare("SELECT id, name, message, created_at, approved FROM notes WHERE approved = 1 ORDER BY id DESC LIMIT 100").all()
    ]);
    return json({ pending: pending.results || [], approved: approved.results || [] });
  }

  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0) return json({ error: "Bad id." }, 400);

  if (action === "approve") {
    await db.prepare("UPDATE notes SET approved = 1 WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }
  if (action === "hide") {
    await db.prepare("UPDATE notes SET approved = 0 WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }
  if (action === "delete") {
    await db.prepare("DELETE FROM notes WHERE id = ?").bind(id).run();
    return json({ ok: true });
  }

  return json({ error: "Unknown action." }, 400);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const origin = request.headers.get("origin") || "";

    if (url.pathname.startsWith("/api/")) {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: corsHeaders(origin) });
      }
      if (!env.DB) {
        return withCors(json({ error: "The guestbook database is not connected yet." }, 503), origin);
      }
      let res;
      try {
        if (url.pathname === "/api/guestbook/moderate" && request.method === "POST") {
          res = await moderateHandler(request, env.DB, env);
        } else if (url.pathname === "/api/guestbook") {
          if (request.method === "GET") res = await listHandler(env.DB);
          else if (request.method === "POST") res = await addHandler(request, env.DB, env);
          else res = json({ error: "Method not allowed." }, 405);
        } else {
          res = json({ error: "Not found." }, 404);
        }
      } catch (err) {
        res = json({ error: "The guestbook had a problem. Try again." }, 500);
      }
      return withCors(res, origin);
    }

    /* The site itself lives on GitHub Pages now. The short link and the
       old freebuff URLs land here first, so pass them on. The moderation
       page stays because it talks to this Worker. */
    if (url.pathname !== "/moderate" && url.pathname !== "/moderate.html") {
      const path = url.pathname.replace(/\/index\.html$/, "/");
      return harden(Response.redirect(PAGES + path + url.search, 301));
    }

    if (url.pathname === "/robots.txt") {
      return harden(
        new Response(
          "User-agent: *\nAllow: /\nDisallow: /moderate\nDisallow: /api/\nSitemap: " + PAGES + "/sitemap.xml\n",
          {
            headers: { "content-type": "text/plain; charset=utf-8" }
          }
        )
      );
    }

    if (url.pathname === "/sitemap.xml") {
      const lastmod = "2026-12-15";
      const body =
        '<?xml version="1.0" encoding="UTF-8"?>' +
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        `<url><loc>${PAGES}/</loc><lastmod>${lastmod}</lastmod><priority>1.0</priority></url>` +
        `<url><loc>${PAGES}/demos/weather.html</loc><lastmod>${lastmod}</lastmod><priority>0.7</priority></url>` +
        `<url><loc>${PAGES}/demos/monsoon.html</loc><lastmod>${lastmod}</lastmod><priority>0.7</priority></url>` +
        `<url><loc>${PAGES}/demos/air.html</loc><lastmod>${lastmod}</lastmod><priority>0.7</priority></url>` +
        `<url><loc>${PAGES}/demos/sunline.html</loc><lastmod>${lastmod}</lastmod><priority>0.7</priority></url>` +
        `<url><loc>${PAGES}/demos/game-stats.html</loc><lastmod>${lastmod}</lastmod><priority>0.7</priority></url>` +
        "</urlset>";
      return harden(
        new Response(body, {
          headers: { "content-type": "application/xml; charset=utf-8" }
        })
      );
    }

    const res = await env.ASSETS.fetch(request);
    const type = res.headers.get("content-type") || "";
    if (type.includes("text/html")) {
      const copy = new Response(res.body, res);
      copy.headers.set("cache-control", "public, max-age=0, must-revalidate");
      return harden(copy);
    }
    return harden(res);
  }
};
