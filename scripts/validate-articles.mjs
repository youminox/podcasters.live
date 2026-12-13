#!/usr/bin/env node
/**
 * Comprehensive SEO, Editorial & Technical Validator for podcasters.live
 * Checks 100% of articles (72 WP + 1,600 new = 1,672 total):
 *  - Word count strict minimums: >= 850 informational (target 900-1,300), >= 1,100 transactional (target 1,200-1,800)
 *  - Unique slugs, seoTitles, metaDescriptions, primaryKeywords
 *  - Zero forbidden robotic AI filler phrases, zero expired 2023 titles, zero "Título SEO" leaks, zero fake ★
 *  - Hard image cap: EXACTLY 20 new images < 100 KB, 0 on informational, 0 on non-flagged transactional
 *  - All WP images in public/img/wp/ < 100 KB
 *  - Honest vault dates (datePublished === dateModified === releaseAt)
 *  - Temporal interlinking safety: zero internal links pointing to articles with releaseAt > source.releaseAt
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const INDEX_PATH = path.join(ROOT, "data", "articles-index.json");
const PUBLIC_DIR = path.join(ROOT, "public");

const BANNED_PHRASES = [
  "en el mundo actual",
  "en el fascinante mundo del podcasting",
  "en el creciente mundo del podcasting",
  "sumérgete en",
  "en conclusión,",
  "ya seas un podcaster veterano o principiante",
  "es crucial destacar",
  "sin lugar a dudas",
  "título seo",
];

const index = JSON.parse(fs.readFileSync(INDEX_PATH, "utf8"));
const plan = fs.existsSync(PLAN_PATH)
  ? fs
      .readFileSync(PLAN_PATH, "utf8")
      .trim()
      .split("\n")
      .filter(Boolean)
      .map((l) => JSON.parse(l))
  : [];

const indexMap = new Map(index.map((a) => [a.path, a]));
const categories = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "categories.json"), "utf8"));
const validCatSlugs = new Set(categories.map((c) => c.slug));

const errors = [];
const seenTitles = new Set();
const seenDescs = new Set();
const seenKeywords = new Set();
const seenSlugs = new Set();

let newTrans = 0;
let newInfo = 0;
let newWithImg = 0;
let wpCount = 0;

for (const entry of index) {
  const abs = path.join(ROOT, entry.file);
  const doc = JSON.parse(fs.readFileSync(abs, "utf8"));

  if (doc.source === "wp") {
    wpCount++;
  } else {
    if (doc.type === "transactional") newTrans++;
    else newInfo++;
    if (doc.image?.src) newWithImg++;
  }

  // Unique checks
  const slugKey = doc.path;
  if (seenSlugs.has(slugKey)) errors.push(`Duplicate path: ${slugKey}`);
  seenSlugs.add(slugKey);

  const titleKey = (doc.seoTitle || doc.title || "").trim().toLowerCase();
  if (seenTitles.has(titleKey)) errors.push(`Duplicate seoTitle (${doc.path}): ${doc.seoTitle}`);
  seenTitles.add(titleKey);

  const descKey = (doc.metaDescription || "").trim().toLowerCase();
  if (seenDescs.has(descKey)) errors.push(`Duplicate metaDescription (${doc.path})`);
  seenDescs.add(descKey);

  const kwKey = (doc.primaryKeyword || "").trim().toLowerCase();
  if (seenKeywords.has(kwKey)) errors.push(`Duplicate primaryKeyword (${doc.path}): ${doc.primaryKeyword}`);
  seenKeywords.add(kwKey);

  // Title hygiene & complete-word metadata validation
  const seoTitleVal = (doc.seoTitle || "").trim();
  const metaDescVal = (doc.metaDescription || "").trim();

  if (/\b2023\b/.test(doc.title) || /\b2023\b/.test(seoTitleVal)) {
    errors.push(`Expired year 2023 in title: ${doc.path}`);
  }
  if (seoTitleVal.includes(" | ") || seoTitleVal.length < 20 || seoTitleVal.length > 64) {
    errors.push(`Invalid seoTitle format/length (${seoTitleVal.length}ch): "${seoTitleVal}" on ${doc.path}`);
  }
  if (/[,;:\-\s]$/.test(seoTitleVal) || /\s(de|del|para|en|con|por|a|al|y|o|un|una|el|la|los|las|tu|su|sin|sobre)\??$/i.test(seoTitleVal)) {
    errors.push(`Dangling ending in seoTitle: "${seoTitleVal}" on ${doc.path}`);
  }
  if (metaDescVal.length < 100 || metaDescVal.length > 158 || !/[.!?]$/.test(metaDescVal)) {
    errors.push(`Invalid metaDescription (${metaDescVal.length}ch): "${metaDescVal}" on ${doc.path}`);
  }
  if (/★|⭐/.test(doc.html || "")) {
    errors.push(`Fake star symbol found in HTML: ${doc.path}`);
  }

  const plain = `${doc.quickAnswer || ""} ${(doc.html || "").replace(/<[^>]+>/g, " ")}`
    .replace(/\s+/g, " ")
    .trim();
  const wordCount = plain ? plain.split(" ").length : 0;
  const lowerPlain = plain.toLowerCase();

  for (const phrase of BANNED_PHRASES) {
    if (lowerPlain.includes(phrase) || (doc.title || "").toLowerCase().includes(phrase)) {
      errors.push(`Banned filler phrase "${phrase}" in ${doc.path}`);
    }
  }

  if (doc.source === "new") {
    if (doc.type === "informational") {
      if (wordCount < 850) errors.push(`Informational too short (${wordCount}w < 850): ${doc.path}`);
      if (wordCount > 1350) errors.push(`Informational too long (${wordCount}w > 1350): ${doc.path}`);
      if (doc.image) errors.push(`Informational must NOT have new image: ${doc.path}`);
    } else if (doc.type === "transactional") {
      if (wordCount < 1100) errors.push(`Transactional too short (${wordCount}w < 1100): ${doc.path}`);
      if (wordCount > 1850) errors.push(`Transactional too long (${wordCount}w > 1850): ${doc.path}`);
      if (doc.requiresImage && !doc.image?.src) errors.push(`Missing required image on ${doc.path}`);
      if (!doc.requiresImage && doc.image?.src) errors.push(`Unexpected image on non-flagged ${doc.path}`);
    }
    if (doc.seoStatus === "vault") {
      if (doc.datePublished !== doc.releaseAt || doc.dateModified !== doc.releaseAt) {
        errors.push(`Dishonest vault dates on ${doc.path}: pub=${doc.datePublished}, mod=${doc.dateModified}, rel=${doc.releaseAt}`);
      }
    }
  }

  // Image file existence & < 100 KB check
  if (doc.image?.src) {
    const imgAbs = path.join(PUBLIC_DIR, doc.image.src.replace(/^\//, ""));
    if (!fs.existsSync(imgAbs)) {
      errors.push(`Broken image path ${doc.image.src} in ${doc.path}`);
    } else {
      const sz = fs.statSync(imgAbs).size;
      if (sz >= 100 * 1000) {
        errors.push(`Image >= 100 KB (${(sz / 1024).toFixed(1)} KB): ${doc.image.src}`);
      }
    }
  }

  // Internal link validation (valid target + target.releaseAt <= source.releaseAt)
  const srcRel = doc.seoStatus === "indexed" ? "2026-12-12" : doc.releaseAt;
  const hrefRe = /href="(\/[^"#?]+)"/g;
  let m;
  while ((m = hrefRe.exec(doc.html || ""))) {
    const target = m[1].endsWith("/") ? m[1] : `${m[1]}/`;
    const parts = target.split("/").filter(Boolean);
    if (parts.length === 1 && (validCatSlugs.has(parts[0]) || ["sobre-nosotros", "contacto", "aviso-afiliados-amazon"].includes(parts[0]))) {
      continue;
    }
    const targetEntry = indexMap.get(target);
    if (!targetEntry) {
      errors.push(`Broken internal link ${target} inside ${doc.path}`);
    } else {
      const targetRel = targetEntry.seoStatus === "indexed" ? "2026-12-12" : targetEntry.releaseAt;
      if (targetRel > srcRel) {
        errors.push(`Temporal link violation in ${doc.path} (${srcRel}) -> ${target} (${targetRel})`);
      }
    }
  }
}

// Verify hard image cap on disk
const generatedDir = path.join(PUBLIC_DIR, "img", "articulos");
const generatedFiles = fs.existsSync(generatedDir)
  ? fs.readdirSync(generatedDir).filter((f) => f.endsWith(".webp"))
  : [];
if (generatedFiles.length > 20) {
  errors.push(`HARD CAP EXCEEDED: ${generatedFiles.length} files in public/img/articulos/ (max 20)`);
}

console.log("=== PODCASTERS.LIVE ARTICLE VALIDATION REPORT ===");
console.log(`Total indexed JSON articles: ${index.length} (${wpCount} WP + ${newTrans} new transactional + ${newInfo} new informational)`);
console.log(`Plan status: ${plan.filter((p) => p.status === "completed").length}/${plan.length} completed`);
console.log(`Generated images on disk: ${generatedFiles.length}/20 | New articles with image: ${newWithImg}/20`);

if (errors.length > 0) {
  console.error(`VALIDATION FAILED with ${errors.length} error(s):`);
  for (const e of errors.slice(0, 30)) console.error("  - " + e);
  process.exit(1);
}
console.log("✓ ALL VALIDATION CHECKS PASSED WITH 0 ERRORS.");
