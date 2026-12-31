/* ------------------------------------------------------------------
   Consent-gated analytics.

   Nothing is requested until the visitor accepts the cookie banner.
   No cookies are set, no IDs are stored: each event is one count on
   a public counter, labelled by page path and event name.

   Providers (SITE_CONFIG.analytics.provider):
     counter     hits.sh badge counter, no account
     cloudflare  Cloudflare Web Analytics beacon (needs token)
     plausible   Plausible script (needs domain)
     goatcounter GoatCounter script (needs code)

   Public API:
     window.SiteAnalytics.track("cta_click", { where: "header" })
     window.SiteAnalytics.pageview()
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var SITE = typeof SITE_CONFIG !== "undefined" ? SITE_CONFIG : window.SITE_CONFIG;
  var cfg = (SITE && SITE.analytics) || {};
  var CONSENT_KEY = "cookie-consent";
  var loaded = false;
  var provider = cfg.provider || "counter";

  function consent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch (err) {
      return null;
    }
  }

  function slug(text) {
    return String(text || "")
      .replace(/^https?:\/\/[^/]+/i, "")
      .replace(/\.html$/i, "")
      .replace(/[^a-z0-9]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase()
      .slice(0, 60) || "home";
  }

  function hit(countPath, eventName) {
    var counter = cfg.counter || {};
    var base = String(counter.base || "").replace(/\/+$/, "");
    var site = counter.site || "parrot-tries.github.io";
    if (!base || !site || !countPath) return;
    var parts = String(countPath).split("/").filter(Boolean);
    var url = base + "/" + site + "/" + parts.map(encodeURIComponent).join("/") + ".svg";
    try {
      /* hits.sh answers with an SVG badge; an Image request needs no CORS. */
      var img = new Image();
      img.alt = "";
      img.width = 1;
      img.height = 1;
      img.src = url;
    } catch (err) {}
    if (window.console && window.console.debug) {
      window.console.debug("[analytics]", eventName || "pageview", countPath);
    }
  }

  function loadScript(src, attrs) {
    var s = document.createElement("script");
    s.src = src;
    s.async = true;
    s.defer = true;
    Object.keys(attrs || {}).forEach(function (k) {
      s.setAttribute(k, attrs[k]);
    });
    document.head.appendChild(s);
  }

  function loadProvider() {
    if (loaded) return;
    loaded = true;
    if (provider === "cloudflare") {
      var token = (cfg.cloudflare && cfg.cloudflare.token) || "";
      if (!token) return;
      loadScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: token })
      });
      return;
    }
    if (provider === "plausible") {
      var p = cfg.plausible || {};
      if (!p.domain) return;
      loadScript(p.src || "https://plausible.io/js/script.js", { "data-domain": p.domain });
      return;
    }
    if (provider === "goatcounter") {
      var code = (cfg.goatcounter && cfg.goatcounter.code) || "";
      if (!code) return;
      loadScript("https://gc.zgo.at/count.js", { "data-goatcounter": "https://" + code + ".goatcounter.com/count" });
      return;
    }
    /* counter: page-path hits through hits.sh, no third-party script */
    hit("page/" + slug(location.pathname), "pageview");
  }

  function track(name, data) {
    if (consent() !== "accepted") return;
    var label = slug(name + (data && data.where ? "-" + data.where : ""));
    if (provider === "counter") {
      hit("event/" + label, name);
    } else if (window.plausible && typeof window.plausible === "function") {
      window.plausible(name, { props: data || {} });
    } else if (window.goatcounter && typeof window.goatcounter.count === "function") {
      window.goatcounter.count({ path: "event/" + label, title: name, event: true });
    }
    if (window.console && window.console.debug) {
      window.console.debug("[analytics] event", label);
    }
  }

  function pageview() {
    if (consent() === "accepted" && !loaded) loadProvider();
  }

  window.SiteAnalytics = { track: track, pageview: pageview, provider: provider };

  /* Auto events: CTA clicks and outbound mail links. */
  document.addEventListener(
    "click",
    function (ev) {
      var link = ev.target && ev.target.closest ? ev.target.closest("a,button") : null;
      if (!link) return;
      if (link.classList.contains("bar-cta") || link.classList.contains("m-cta") || link.classList.contains("btn-hero")) {
        track("cta_click", { where: link.classList.contains("m-cta") ? "mobile-bar" : link.classList.contains("bar-cta") ? "header" : "hero" });
      } else if (link.getAttribute("href") && /^mailto:/i.test(link.getAttribute("href"))) {
        track("mail_click", { where: link.id || "link" });
      } else if (link.closest && link.closest(".wk-window, .wk-reel")) {
        track("project_open", { where: link.getAttribute("aria-label") || "tile" });
      }
    },
    true
  );

  document.addEventListener("site:consent", function (ev) {
    if (ev.detail === "accepted") loadProvider();
  });

  if (consent() === "accepted") loadProvider();
})();
