#!/usr/bin/env node
/**
 * Image Generation Pipeline with HARD CAP = 20 images (podcasters.live)
 * - Only items in data/seo-plan.json with requiresImage === true
 * - Calls Supabase Edge Function podcasters-images (gpt-image-2.5-flare, quality: "low", output_format: "webp")
 * - Local + remote hard safety lock: NEVER generates more than 20 images
 * - Compresses with sharp to 1200x675 .webp < 95 KB in public/img/articulos/{slug}.webp
 * - Logs prompts and visual signatures in data/used-image-prompts.json
 *
 * Usage:
 *   node scripts/generate-image.mjs --slug <slug>
 *   node scripts/generate-image.mjs --limit 4
 *   node scripts/generate-image.mjs --all
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const ROOT = process.cwd();
const MAX_TOTAL_IMAGES = 20;
const MAX_BYTES = 95 * 1000;
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/podcasters-images";
const OUT_DIR = path.join(ROOT, "public", "img", "articulos");
const LOG_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const envFile = path.join(ROOT, ".env.local");
const env = fs.existsSync(envFile)
  ? Object.fromEntries(
      fs
        .readFileSync(envFile, "utf8")
        .split("\n")
        .filter((l) => l.includes("="))
        .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])
    )
  : {};

const TOKEN = process.env.PD_IMG_TOKEN || env.PD_IMG_TOKEN;
if (!TOKEN) throw new Error("Falta PD_IMG_TOKEN en .env.local");

fs.mkdirSync(OUT_DIR, { recursive: true });

const log = fs.existsSync(LOG_PATH)
  ? JSON.parse(fs.readFileSync(LOG_PATH, "utf8"))
  : { max: MAX_TOTAL_IMAGES, apiCalls: 0, images: [] };

const saveLog = () => fs.writeFileSync(LOG_PATH, JSON.stringify(log, null, 2));

const plan = fs
  .readFileSync(PLAN_PATH, "utf8")
  .trim()
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l));

const flagged = plan.filter((i) => i.requiresImage === true);
if (flagged.length > MAX_TOTAL_IMAGES) {
  throw new Error(`El plan marca ${flagged.length} imágenes, excediendo el tope de ${MAX_TOTAL_IMAGES}`);
}

const SETTINGS = [
  "a warm modern home podcast studio desk crafted from walnut wood with matte acoustic panels behind",
  "a dark charcoal broadcast control room with subtle amber desk lamp rim lighting",
  "a sunlit minimalist creator office desk with soft daylight from a side window",
  "a dedicated two-person interview podcast table with matte black acoustic diffuser wall",
  "an intimate vocal recording corner lined with ribbed oak acoustic slat panels",
  "a sleek contemporary radio studio desk with brushed aluminum hardware accents",
  "a cozy apartment recording desk next to heavy velvet acoustic curtains",
  "a clean monochrome architectural audio booth with warm tungsten accent glow",
  "a dual-host video podcast studio table with softbox key lighting off-camera",
  "a compact mobile creator workspace with matte concrete wall and subtle warm backlight",
  "a spacious professional post-production studio desk with natural wood diffuser panels",
  "a nocturnal streaming desk with understated warm practical lamp lighting",
  "a clean Scandinavian-style home office with light birch desk and felt acoustic tiles",
  "a refined sound engineer workstation with braided XLR cabling neatly routed",
  "a live broadcasting table configured for multi-guest talk radio production",
  "a dark slate audio workbench with soft cool overhead softbox illumination",
  "an acoustic-treated bedroom studio desk with dark navy sound-absorbing panels",
  "a minimalist glass-and-oak studio desk in soft overcast morning light",
  "a boutique independent radio studio with warm wood paneling and clean desk layout",
  "a contemporary creator loft studio with subtle warm amber accent lighting",
];

const LIGHT = [
  "soft natural daylight from side window",
  "warm tungsten studio key light with gentle rim highlight",
  "balanced overcast diffused studio lighting",
  "cinematic moody warm-amber and cool-cyan studio lighting",
  "crisp editorial softbox illumination",
];

const ANGLES = [
  "three-quarter eye-level editorial close-up with shallow depth of field",
  "slight 30-degree hero angle showcasing hardware craftsmanship and desk setup",
  "clean front-three-quarter studio perspective highlighting textures and cabling",
  "slightly elevated studio overview framing the full audio workstation",
  "tight macro-editorial perspective focusing on metal grille, mount, and controls",
];

const hash = (s) => parseInt(crypto.createHash("md5").update(s).digest("hex").slice(0, 8), 16);

function buildPrompt(item) {
  const usedSettings = new Set(log.images.map((i) => i.setting));
  const usedSigs = new Set(log.images.map((i) => i.signature));
  let h = hash(item.slug);
  for (let k = 0; k < 200; k++, h++) {
    const setting = SETTINGS[h % SETTINGS.length];
    if (usedSettings.has(setting) && usedSettings.size < SETTINGS.length) continue;
    const light = LIGHT[(h >>> 3) % LIGHT.length];
    const angle = ANGLES[(h >>> 5) % ANGLES.length];
    const signature = `${setting}|${light}|${angle}`;
    if (usedSigs.has(signature)) continue;
    const subject =
      item.imageSubject ||
      `professional matte-black broadcast podcast microphone on an articulated boom arm and compact audio interface`;
    const prompt = `Editorial studio photograph of ${subject}, placed in ${setting}, ${angle}, ${light}`;
    const alt = item.imageAltBase || `${item.suggestedTitle} — estudio profesional de podcasting`;
    return { prompt, setting, light, angle, subject, signature, alt };
  }
  throw new Error("No quedan combinaciones visuales únicas");
}

async function generateOne(item) {
  const outAbs = path.join(OUT_DIR, `${item.slug}.webp`);
  if (fs.existsSync(outAbs) && fs.statSync(outAbs).size > 2000 && fs.statSync(outAbs).size < 100000) {
    console.log(`  = Already exists (<100KB): public/img/articulos/${item.slug}.webp`);
    return;
  }

  // HARD LOCAL SAFETY LOCK
  const existingFiles = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith(".webp"));
  if (log.apiCalls >= MAX_TOTAL_IMAGES || existingFiles.length >= MAX_TOTAL_IMAGES) {
    throw new Error(
      `TOPE LOCAL ALCANZADO: apiCalls=${log.apiCalls}, files=${existingFiles.length}, max=${MAX_TOTAL_IMAGES}`
    );
  }

  const meta = buildPrompt(item);
  console.log(`  -> Generating [${log.apiCalls + 1}/${MAX_TOTAL_IMAGES}] ${item.slug}...`);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-pd-token": TOKEN,
    },
    body: JSON.stringify({ slug: item.slug, prompt: meta.prompt }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.b64) {
    throw new Error(`Image API error for ${item.slug} (HTTP ${res.status}): ${data.error || JSON.stringify(data)}`);
  }

  const rawBuf = Buffer.from(data.b64, "base64");
  let quality = 78;
  let outBuf = await sharp(rawBuf)
    .resize(1200, 675, { fit: "cover", position: "attention" })
    .webp({ quality, effort: 5 })
    .toBuffer();

  while (outBuf.length > MAX_BYTES && quality > 35) {
    quality -= 8;
    outBuf = await sharp(rawBuf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality, effort: 5 })
      .toBuffer();
  }
  if (outBuf.length > 98000) {
    outBuf = await sharp(rawBuf)
      .resize(960, 540, { fit: "cover", position: "attention" })
      .webp({ quality: 58, effort: 5 })
      .toBuffer();
  }

  fs.writeFileSync(outAbs, outBuf);
  log.apiCalls++;
  log.images.push({
    slug: item.slug,
    file: `/img/articulos/${item.slug}.webp`,
    bytes: outBuf.length,
    quality,
    model: data.model || "gpt-image-2.5-flare",
    alt: meta.alt,
    setting: meta.setting,
    light: meta.light,
    angle: meta.angle,
    signature: meta.signature,
    prompt: meta.prompt,
    createdAt: new Date().toISOString(),
  });
  saveLog();

  // Also patch article JSON if it already exists on disk
  const artPath = path.join(ROOT, "content", "new", `${item.slug}.json`);
  if (fs.existsSync(artPath)) {
    const doc = JSON.parse(fs.readFileSync(artPath, "utf8"));
    doc.image = {
      src: `/img/articulos/${item.slug}.webp`,
      alt: meta.alt,
      width: 1200,
      height: 675,
    };
    fs.writeFileSync(artPath, JSON.stringify(doc, null, 2));
  }

  console.log(`  ✓ Saved ${item.slug}.webp (${(outBuf.length / 1024).toFixed(1)} KB, q=${quality})`);
}

async function main() {
  const args = process.argv.slice(2);
  let targets = [];
  if (args.includes("--all")) {
    targets = flagged;
  } else if (args.includes("--slug")) {
    const slug = args[args.indexOf("--slug") + 1];
    const found = flagged.find((i) => i.slug === slug);
    if (!found) throw new Error(`Slug ${slug} is not flagged requiresImage: true`);
    targets = [found];
  } else if (args.includes("--limit")) {
    const limit = parseInt(args[args.indexOf("--limit") + 1], 10) || 4;
    targets = flagged.slice(0, limit);
  } else {
    console.log("Usage:\n  node scripts/generate-image.mjs --slug <slug>\n  node scripts/generate-image.mjs --limit N\n  node scripts/generate-image.mjs --all");
    process.exit(1);
  }

  for (const item of targets) {
    await generateOne(item);
  }
  console.log(`Image pipeline finished. Total generated: ${log.images.length}/${MAX_TOTAL_IMAGES}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
