#!/usr/bin/env node
/* ------------------------------------------------------------------
   Submit every URL in sitemap.xml to IndexNow.

   IndexNow tells Bing, Yandex, Seznam and Naver that a page changed,
   usually within minutes instead of waiting for the next crawl.
   Google does not take part in IndexNow; use Search Console for Google.

   Run after deploying the site:

     node scripts/ping-indexnow.mjs

   If the site moves to a custom domain, update SITE_HOST here and the
   URLs in sitemap.xml first (the key file stays valid because it is in
   the site root and gets deployed with everything else).
------------------------------------------------------------------ */

import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KEY = "8527bf7b0f33c38e67b03a29bf13d091";
const SITE_HOST = process.env.SITE_HOST || "parrot-tries.github.io";
const SITE_ORIGIN = `https://${SITE_HOST}`;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sitemap = await readFile(path.join(root, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((match) => match[1].trim())
  .filter((url) => url.startsWith(`${SITE_ORIGIN}/`));

if (!urls.length) {
  console.error(`No URLs starting with ${SITE_ORIGIN}/ found in sitemap.xml.`);
  process.exit(1);
}

const payload = {
  host: SITE_HOST,
  key: KEY,
  keyLocation: `${SITE_ORIGIN}/${KEY}.txt`,
  urlList: urls
};

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload)
});

console.log(`IndexNow: submitted ${urls.length} URLs for ${SITE_HOST} (HTTP ${response.status})`);
if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
