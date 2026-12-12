#!/usr/bin/env node
/**
 * Verifies 100% of historical WordPress URLs from data/wp-migration-decisions.json
 * Static checks:
 *   - All 642 WordPress posts/pages + 8 legacy categories accounted for
 *   - 0 redirect chains, 0 loops, 0 redirects pointing to 410
 *   - All 72 surviving WP article JSON files exist on disk under content/wp/
 * Live HTTP checks (--live http://localhost:3099):
 *   - Verifies exact HTTP status codes (200, 301 1-hop -> destination, 410) for all 642 URLs
 *     + 8 categories + 10 active Hubs + legal pages + ads.txt + sitemap-index.xml + legacy WP junk
 *   - Confirms 0 accidental 404s.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const decisionsData = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "wp-migration-decisions.json"), "utf8"));
const redirects = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "redirects.json"), "utf8"));
const gone410 = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, "data", "gone-410.json"), "utf8")));
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "categories.json"), "utf8"));

const { decisions, categoryDecisions, counts } = decisionsData;

console.log("=== STATIC WP MIGRATION VERIFICATION (podcasters.live) ===");
const total = decisions.length;
if (total !== 642) {
  throw new Error(`Expected 642 WordPress items, got ${total}`);
}
console.log(`✓ Total audited WordPress posts & pages: ${total}`);
console.log("✓ Counts:", counts);

const redirMap = new Map(redirects.map((r) => [r.source, r.destination]));
let chains = 0;
let loops = 0;
let bad410 = 0;
for (const [src, dst] of redirMap.entries()) {
  if (src === dst) loops++;
  if (redirMap.has(dst)) chains++;
  if (gone410.has(dst)) bad410++;
}
if (chains > 0 || loops > 0 || bad410 > 0) {
  throw new Error(`Redirect integrity failure: chains=${chains}, loops=${loops}, pointsTo410=${bad410}`);
}
console.log(`✓ Redirect graph clean: ${redirects.length} direct 1-hop 301s, 0 chains, 0 loops`);

const wpFiles = new Set(fs.readdirSync(path.join(ROOT, "content", "wp")).filter((f) => f.endsWith(".json")));
const survivingPaths = decisions
  .filter((d) => d.type === "post" && (d.action === "keep_and_boost" || d.action === "change_url_301"))
  .map((d) => d.targetPath);

let missingDocs = 0;
for (const p of survivingPaths) {
  const m = p.match(/^\/([^/]+)\/([^/]+)\/$/);
  if (!m || !wpFiles.has(`${m[1]}__${m[2]}.json`)) {
    console.error("Missing WP doc for:", p);
    missingDocs++;
  }
}
if (missingDocs > 0) {
  throw new Error(`Missing ${missingDocs} surviving WP article JSON files`);
}
console.log(`✓ All ${survivingPaths.length} surviving WP article JSON files verified on disk.`);

const liveIdx = process.argv.indexOf("--live");
if (liveIdx === -1) {
  console.log("Static verification PASSED. Pass --live http://localhost:3099 to run live HTTP verification.");
  process.exit(0);
}

const base = process.argv[liveIdx + 1].replace(/\/$/, "");
console.log(`\n=== LIVE HTTP VERIFICATION AGAINST ${base} ===`);

async function checkUrl(urlPath, expectedStatus, expectedLocation = null) {
  const res = await fetch(`${base}${urlPath}`, { redirect: "manual" });
  if (res.status !== expectedStatus) {
    return `FAIL ${urlPath}: expected ${expectedStatus}, got ${res.status} (loc=${res.headers.get("location")})`;
  }
  if (expectedStatus === 301 && expectedLocation) {
    const loc = res.headers.get("location") || "";
    const normLoc = loc.replace(/^https?:\/\/[^/]+/, "");
    if (normLoc !== expectedLocation) {
      return `FAIL ${urlPath}: expected 301->${expectedLocation}, got 301->${normLoc}`;
    }
  }
  return null;
}

const failures = [];
const queue = [];

for (const d of decisions) {
  if (d.status === 200) {
    queue.push(() => checkUrl(d.sourcePath, 200));
  } else if (d.status === 301) {
    queue.push(() => checkUrl(d.sourcePath, 301, d.targetPath));
  } else if (d.status === 410) {
    queue.push(() => checkUrl(d.sourcePath, 410));
  }
}
for (const c of categoryDecisions) {
  queue.push(() => checkUrl(c.sourcePath, c.status, c.targetPath));
}
for (const c of categories) {
  queue.push(() => checkUrl(`/${c.slug}/`, 200));
}
for (const p of [
  "/sobre-nosotros/",
  "/terminos-y-condiciones/",
  "/aviso-afiliados-amazon/",
  "/contacto/",
  "/ads.txt",
  "/sitemap-index.xml",
  "/robots.txt",
]) {
  queue.push(() => checkUrl(p, 200));
}
for (const junk of ["/wp-admin/", "/wp-login.php", "/xmlrpc.php", "/wp-json/", "/feed/", "/comments/feed/"]) {
  queue.push(() => checkUrl(junk, 410));
}
queue.push(() => checkUrl("/wp-sitemap.xml", 301, "/sitemap-index.xml"));
queue.push(() => checkUrl("/curiosidades/", 301, "/guia/"));
queue.push(() => checkUrl("/spotify/", 301, "/guia/"));

const CONCURRENCY = 20;
let checked = 0;

async function worker() {
  while (queue.length > 0) {
    const task = queue.shift();
    if (!task) break;
    const err = await task();
    checked++;
    if (err) failures.push(err);
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

console.log(`Checked ${checked} live HTTP routes.`);
if (failures.length > 0) {
  console.error(`FAILED (${failures.length}):`);
  for (const f of failures.slice(0, 25)) console.error("  " + f);
  process.exit(1);
}
console.log("✓ ALL LIVE HTTP MIGRATION CHECKS PASSED (0 accidental 404s, 0 redirect chains).");
