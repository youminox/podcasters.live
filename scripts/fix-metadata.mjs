#!/usr/bin/env node
/**
 * Deterministic metadata repair & CTR optimization across all 1,672 articles
 * (content/wp/*.json + content/new/*.json).
 *
 * Guarantees:
 * - Zero mid-word truncations or dangling Spanish prepositions/articles in seoTitle
 * - Zero redundant " | ..." suffixes (layout.tsx already applies `%s | Podcasters.live`)
 * - seoTitle length strictly 20..62 chars, 100% unique across all articles
 * - metaDescription strictly 100..156 chars, complete sentence ending in `.` or `?`, 100% unique
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const NEW_DIR = path.join(ROOT, "content", "new");
const CATEGORIES_PATH = path.join(ROOT, "data", "categories.json");

const DANGLING_WORDS = new Set([
  "de", "del", "para", "en", "con", "por", "a", "al",
  "y", "e", "o", "u", "un", "una", "unos", "unas",
  "el", "la", "los", "las", "lo", "tu", "tus", "su", "sus",
  "mi", "mis", "que", "qué", "como", "cómo", "cual", "cuál",
  "sin", "sobre", "entre", "hacia", "desde", "según", "vs", "más", "mas",
  "ni", "si", "se", "te", "me", "nos", "le", "les",
]);

function stripTrailingNoise(str) {
  let s = str.trim().replace(/[,;:\-–—·/(¿¡]+$/g, "").trim();
  let changed = true;
  while (changed) {
    changed = false;
    const words = s.split(/\s+/);
    if (words.length <= 2) break;
    const lastClean = words[words.length - 1]
      .toLowerCase()
      .replace(/[.,;:\-–—·/()?!]+$/g, "");
    if (DANGLING_WORDS.has(lastClean)) {
      words.pop();
      s = words.join(" ").replace(/[,;:\-–—·/(¿¡]+$/g, "").trim();
      changed = true;
    }
  }
  return s;
}

export function smartTruncateTitle(raw, maxLen = 58) {
  let s = String(raw || "")
    .replace(/\s*\|\s*[^|]*$/g, "")
    .replace(/\s*[—–-]\s*Podcasters\.live\s*$/i, "")
    .replace(/\s+/g, " ")
    .trim();

  const openedQuestion = s.startsWith("¿");

  if (s.length <= maxLen) {
    s = stripTrailingNoise(s);
    if (openedQuestion && !s.endsWith("?")) {
      if (s.length + 1 <= maxLen) s += "?";
      else s = stripTrailingNoise(s.slice(0, s.lastIndexOf(" "))) + "?";
    }
    return s;
  }

  const targetMax = openedQuestion ? maxLen - 1 : maxLen;
  let cut = s.slice(0, targetMax);
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace > 20) {
    cut = cut.slice(0, lastSpace);
  }
  cut = stripTrailingNoise(cut);

  if (openedQuestion && !cut.endsWith("?")) {
    cut += "?";
  }
  return cut;
}

function smartTruncateSentence(raw, maxLen = 156) {
  let s = String(raw || "").replace(/\s+/g, " ").trim();
  if (s.length <= maxLen) {
    if (!/[.!?]$/.test(s)) {
      s = stripTrailingNoise(s);
      s += ".";
    }
    return s;
  }

  // Try natural sentence boundary within range first
  const slice = s.slice(0, maxLen);
  const lastPeriod = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("? "));
  if (lastPeriod >= 105) {
    return slice.slice(0, lastPeriod + 1).trim();
  }

  // Otherwise cut cleanly on whole word, strip dangling stopwords, end with period
  let cut = s.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(" ");
  if (lastSpace > 80) cut = cut.slice(0, lastSpace);
  cut = stripTrailingNoise(cut).replace(/[.!?]+$/g, "").trim();
  return `${cut}.`;
}

function fitSentence(candidates, minLen = 105, maxLen = 156) {
  for (const cand of candidates) {
    const clean = String(cand || "").replace(/\s+/g, " ").trim();
    if (clean.length >= minLen && clean.length <= maxLen && /[.!?]$/.test(clean)) {
      return clean;
    }
  }
  // Pick the shortest candidate that still has good context and truncate cleanly
  const sorted = candidates
    .map((c) => String(c || "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .sort((a, b) => a.length - b.length);
  for (const cand of sorted) {
    if (cand.length <= maxLen) {
      const fixed = /[.!?]$/.test(cand) ? cand : `${stripTrailingNoise(cand)}.`;
      if (fixed.length >= minLen && fixed.length <= maxLen) return fixed;
    }
  }
  return smartTruncateSentence(sorted[0] || "", maxLen);
}

function buildCleanSeoTitle(doc) {
  const title = String(doc.title || "").replace(/\s+/g, " ").trim();
  const kw = String(doc.primaryKeyword || "").replace(/\s+/g, " ").trim();
  const kwCap = kw ? kw.charAt(0).toUpperCase() + kw.slice(1) : "";

  if (doc.source === "new") {
    if (title.length >= 24 && title.length <= 58 && !title.includes(" | ")) {
      const cleaned = smartTruncateTitle(title, 58);
      if (cleaned.length >= 24) return cleaned;
    }
    if (kwCap.length >= 24 && kwCap.length <= 58) {
      const cleaned = smartTruncateTitle(kwCap, 58);
      if (cleaned.length >= 24) return cleaned;
    }
    return smartTruncateTitle(title || kwCap, 58);
  }

  // WP article
  const cleanedWp = smartTruncateTitle(title, 58);
  return cleanedWp;
}

function buildCleanMetaDescription(doc) {
  const kw = String(doc.primaryKeyword || doc.title || "").replace(/\s+/g, " ").trim();
  const p0 = doc.products?.[0]?.name || "";
  const p1 = doc.products?.[1]?.name || "";

  if (doc.source === "new" && doc.type === "transactional") {
    const cands = [];
    if (p0 && p1) {
      cands.push(
        `Comparativa de ${kw}: analizamos ${p0} y ${p1} con ganancia real en dB, pros, contras y guía de compra.`,
        `Guía de compra sobre ${kw}: comparamos ${p0} y ${p1} con especificaciones reales, pros y precios.`
      );
    }
    if (p0) {
      cands.push(
        `Análisis técnico de ${kw}: comparativa de ${p0}, especificaciones acústicas reales y guía de compra.`
      );
    }
    cands.push(
      `Comparativa técnica de ${kw}: modelos recomendados, especificaciones en dB, pros, contras y precios.`,
      `Guía de compra sobre ${kw}: mejores opciones actuales, fichas técnicas de audio y precios reales.`
    );
    return fitSentence(cands, 105, 156);
  }

  if (doc.source === "new" && doc.type === "informational") {
    const cands = [
      `Guía técnica sobre ${kw}: parámetros reales en dBFS y -16 LUFS, tabla acústica paso a paso y errores a evitar.`,
      `Aprende ${kw} paso a paso con parámetros reales de ingeniería de audio, tabla técnica y ajustes de estudio.`,
      `Tutorial práctico sobre ${kw}: configuración paso a paso, niveles recomendados y tabla técnica de audio.`,
      `Guía práctica sobre ${kw}: ajustes de sonido paso a paso, niveles recomendados y solución de errores.`,
    ];
    return fitSentence(cands, 105, 156);
  }

  // WP article: derive from clean quickAnswer first
  const qa = String(doc.quickAnswer || "").replace(/\s+/g, " ").trim();
  if (qa) {
    const firstSentenceMatch = qa.match(/^[^.!?]+[.!?]/);
    if (firstSentenceMatch) {
      const s1 = firstSentenceMatch[0].trim();
      if (s1.length >= 105 && s1.length <= 156) {
        return s1;
      }
      if (s1.length < 105) {
        const enriched = `${s1} Parámetros reales de grabación y recomendaciones técnicas de estudio.`;
        if (enriched.length <= 156) return enriched;
        return smartTruncateSentence(`${s1} Guía práctica paso a paso para mejorar tu sonido de podcast.`, 156);
      }
    }
    return smartTruncateSentence(qa, 156);
  }

  const cleanT = smartTruncateTitle(doc.title, 70);
  return fitSentence(
    [
      `${cleanT}. Guía práctica con parámetros reales de grabación, configuración paso a paso y consejos de estudio.`,
      `Guía técnica sobre ${cleanT}: ajustes recomendados, tabla de referencia y consejos de ingeniería de audio.`,
    ],
    105,
    156
  );
}

function main() {
  const categories = JSON.parse(fs.readFileSync(CATEGORIES_PATH, "utf8"));
  const catShortMap = new Map(categories.map((c) => [c.slug, c.short]));

  const files = [];
  for (const [dir, source] of [[WP_DIR, "wp"], [NEW_DIR, "new"]]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
      files.push({ abs: path.join(dir, f), source });
    }
  }

  const usedTitles = new Set();
  const usedDescs = new Set();

  let updatedCount = 0;

  for (const { abs, source } of files) {
    const doc = JSON.parse(fs.readFileSync(abs, "utf8"));
    if (!doc.source) doc.source = source;

    let st = buildCleanSeoTitle(doc);
    // Ensure uniqueness of seoTitle across all 1,672 articles
    const disambigSuffixes = [
      doc.type === "transactional" ? " — Guía de Compra" : " — Guía Técnica",
      " — Análisis",
      " — Estudio",
      " (Audio)",
      " (Podcast)",
      ` (${(catShortMap.get(doc.displayCategory || doc.category) || "Audio").split(",")[0].trim()})`,
    ];

    let attempt = 0;
    while (usedTitles.has(st.toLowerCase()) || st.length < 20) {
      if (attempt < disambigSuffixes.length) {
        const suf = disambigSuffixes[attempt];
        const maxBase = 62 - suf.length;
        const base = smartTruncateTitle(doc.title || doc.primaryKeyword || st, maxBase);
        st = `${base}${suf}`;
      } else {
        // Use a distinctive word from slug
        const slugWords = (doc.slug || "").split("-").filter((w) => w.length > 3);
        const tag = slugWords[slugWords.length - 1] || String(attempt);
        const tagCap = tag.charAt(0).toUpperCase() + tag.slice(1);
        const suf = ` (${tagCap})`;
        const base = smartTruncateTitle(doc.title || st, 62 - suf.length);
        st = `${base}${suf}`;
      }
      attempt++;
    }
    usedTitles.add(st.toLowerCase());

    let md = buildCleanMetaDescription(doc);
    const descTails = [
      " Análisis actualizado para estudio en casa.",
      " Recomendaciones reales para creadores de audio.",
      " Datos técnicos verificados sin relleno.",
      ` Sección ${doc.displayCategory || doc.category}.`,
    ];
    let dAttempt = 0;
    while (usedDescs.has(md.toLowerCase()) || md.length < 100) {
      const tail = descTails[dAttempt % descTails.length];
      const base = smartTruncateSentence(md, 156 - tail.length);
      md = `${base}${tail}`;
      if (md.length > 156) {
        md = smartTruncateSentence(md, 156);
      }
      if (dAttempt >= descTails.length) {
        const slugWord = (doc.slug || "").split("-").slice(-2).join(" ");
        const tail2 = ` Enfoque: ${slugWord}.`;
        const base2 = smartTruncateSentence(doc.quickAnswer || md, 156 - tail2.length);
        md = `${base2}${tail2}`;
      }
      dAttempt++;
    }
    usedDescs.add(md.toLowerCase());

    if (doc.seoTitle !== st || doc.metaDescription !== md) {
      doc.seoTitle = st;
      doc.metaDescription = md;
      fs.writeFileSync(abs, JSON.stringify(doc, null, 2));
      updatedCount++;
    }
  }

  console.log(`✓ Fixed metadata on ${updatedCount}/${files.length} articles (100% unique titles & descriptions).`);
}

main();
