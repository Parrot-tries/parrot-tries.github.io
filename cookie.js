/* ------------------------------------------------------------------
   Cookie banner. One choice, saved in localStorage ("cookie-consent"):
   "accepted" or "declined". Accepting turns on the page counters in
   analytics.js; declining leaves them off. Changing your mind is one
   click in the footer ("Cookie settings").
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  var KEY = "cookie-consent";
  var banner = document.getElementById("cookieBanner");
  if (!banner) return;
  var accept = document.getElementById("cookieAccept");
  var decline = document.getElementById("cookieDecline");
  var reopen = document.getElementById("cookieSettings");

  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch (err) {
      return null;
    }
  }

  function save(value) {
    try {
      localStorage.setItem(KEY, value);
    } catch (err) {}
    banner.hidden = true;
    document.documentElement.classList.remove("has-cookie-banner");
    try {
      document.dispatchEvent(new CustomEvent("site:consent", { detail: value }));
    } catch (err) {}
  }

  if (!stored()) {
    banner.hidden = false;
    document.documentElement.classList.add("has-cookie-banner");
  } else {
    banner.hidden = true;
  }

  if (accept) accept.addEventListener("click", function () { save("accepted"); });
  if (decline) decline.addEventListener("click", function () { save("declined"); });
  if (reopen) {
    reopen.addEventListener("click", function () {
      banner.hidden = false;
      document.documentElement.classList.add("has-cookie-banner");
      if (accept) accept.focus();
    });
  }
})();
