import "server-only";
import fs from "node:fs";
import path from "node:path";
import { PER_PAGE } from "@/lib/site";

export interface Category {
  slug: string;
  name: string;
  short: string;
  intro: string;
  order: number;
  color: "amber" | "cyan" | "coral" | "indigo";
  icon: string;
}

export interface ArticleImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface ArticleIndexEntry {
  path: string;
  slug: string;
  category: string;
  displayCategory?: string;
  source: "wp" | "new";
  type: "informational" | "transactional";
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  requiresImage?: boolean;
  title: string;
  seoTitle: string;
  excerpt: string;
  image: ArticleImage | null;
  datePublished: string;
  dateModified: string;
  words: number;
  readingMinutes: number;
  primaryKeyword: string;
  file: string;
}

export interface ComparisonData {
  columns: string[];
  rows: string[][];
}

export interface ArticleProduct {
  name: string;
  badge?: string;
  query?: string;
  queryES?: string;
  queryUS?: string;
  asinES?: string;
  asinUS?: string;
  specs?: Record<string, string>;
  idealFor?: string;
  summary?: string;
  pros?: string[];
  cons?: string[];
}

export interface ArticleFaq {
  q: string;
  a: string;
}

export interface ArticleDoc {
  source: "wp" | "new";
  type: "informational" | "transactional";
  seoStatus: "indexed" | "vault";
  releaseAt: string;
  requiresImage?: boolean;
  slug: string;
  category: string;
  displayCategory?: string;
  path: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  datePublished: string;
  dateModified: string;
  image: ArticleImage | null;
  quickAnswer: string;
  keyPoints?: string[];
  comparison?: ComparisonData;
  products?: ArticleProduct[];
  html: string;
  toc?: { id: string; text: string }[];
  faqs?: ArticleFaq[];
  words: number;
  readingMinutes: number;
  indexable?: boolean;
}

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const PUBLIC_DIR = path.join(ROOT, "public");

let categoriesCache: Category[] | null = null;
let indexCache: ArticleIndexEntry[] | null = null;
let relatedCache: Record<string, string[]> | null = null;
const docCache = new Map<string, ArticleDoc>();

function readJsonFile<T>(absPath: string, fallback: T): T {
  try {
    return JSON.parse(fs.readFileSync(absPath, "utf8")) as T;
  } catch {
    return fallback;
  }
}

export function getTodayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/**
 * Core ISR Vault gate (server-only, cost $0 on Vercel with revalidate = 86400).
 * - Day-1 "indexed" articles (100% approved WP + 20% initial wave new articles) are always published.
 * - "vault" articles unlock automatically once todayIso >= releaseAt
 *   unless VAULT_DRIP_DISABLED === "true" or todayIso < VAULT_PAUSE_UNTIL.
 */
export function isArticlePublished(
  article: { seoStatus?: string; releaseAt?: string },
  now: Date = new Date()
): boolean {
  const status = article.seoStatus ?? "indexed";
  if (status === "indexed") return true;
  if (status !== "vault" || !article.releaseAt) return false;
  if (process.env.VAULT_DRIP_DISABLED === "true") return false;
  const todayIso = getTodayIso(now);
  const pauseUntil = (process.env.VAULT_PAUSE_UNTIL || "").trim();
  if (pauseUntil && todayIso < pauseUntil) return false;
  return todayIso >= article.releaseAt;
}

export function verifyImage(img: ArticleImage | null | undefined): ArticleImage | null {
  if (!img || !img.src) return null;
  const rel = img.src.startsWith("/") ? img.src.slice(1) : img.src;
  const abs = path.join(PUBLIC_DIR, rel);
  if (!fs.existsSync(abs)) return null;
  return {
    src: img.src.startsWith("/") ? img.src : `/${img.src}`,
    alt: img.alt || "",
    width: img.width || 1200,
    height: img.height || 675,
  };
}

export function getCategories(): Category[] {
  if (categoriesCache) return categoriesCache;
  const raw = readJsonFile<Category[]>(path.join(DATA_DIR, "categories.json"), []);
  categoriesCache = raw.slice().sort((a, b) => (a.order || 99) - (b.order || 99));
  return categoriesCache;
}

export function getCategory(slug: string): Category | undefined {
  return getCategories().find((c) => c.slug === slug);
}

export function getAllArticlesIndex(): ArticleIndexEntry[] {
  if (indexCache) return indexCache;
  const raw = readJsonFile<ArticleIndexEntry[]>(path.join(DATA_DIR, "articles-index.json"), []);
  indexCache = raw.map((item) => ({
    ...item,
    image: verifyImage(item.image),
  }));
  return indexCache;
}

export function getPublishedArticles(now: Date = new Date()): ArticleIndexEntry[] {
  return getAllArticlesIndex().filter((a) => isArticlePublished(a, now));
}

export function getPublishedByCategory(catSlug: string, now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now).filter(
    (a) => (a.displayCategory || a.category) === catSlug || a.category === catSlug
  );
}

export function getCategoryPageCount(catSlug: string, now: Date = new Date()): number {
  const count = getPublishedByCategory(catSlug, now).length;
  return Math.max(1, Math.ceil(count / PER_PAGE));
}

export function getCategoryPageItems(
  catSlug: string,
  page: number,
  now: Date = new Date()
): { items: ArticleIndexEntry[]; total: number; totalPages: number; currentPage: number } {
  const list = getPublishedByCategory(catSlug, now);
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * PER_PAGE;
  return {
    items: list.slice(start, start + PER_PAGE),
    total: list.length,
    totalPages,
    currentPage,
  };
}

/**
 * Returns ONLY verified transactional articles with real generated .webp images (< 100 KB)
 * active from Day 1 for the mandatory Home Photo Gallery (zero empty placeholders).
 */
export function getFeaturedVisualArticles(now: Date = new Date()): ArticleIndexEntry[] {
  return getPublishedArticles(now).filter(
    (a) => a.source === "new" && a.type === "transactional" && a.requiresImage && Boolean(a.image)
  );
}

export function getArticleDoc(category: string, slug: string): ArticleDoc | null {
  const key = `/${category}/${slug}/`;
  const cached = docCache.get(key);
  if (cached) return cached;

  const index = getAllArticlesIndex();
  const entry = index.find((a) => a.path === key);
  if (!entry) return null;

  const abs = path.join(ROOT, entry.file);
  if (!fs.existsSync(abs)) return null;
  const doc = readJsonFile<ArticleDoc | null>(abs, null);
  if (!doc) return null;

  const hydrated: ArticleDoc = {
    ...doc,
    image: verifyImage(doc.image),
  };
  docCache.set(key, hydrated);
  return hydrated;
}

export function getRelatedArticles(
  articlePath: string,
  now: Date = new Date()
): ArticleIndexEntry[] {
  if (!relatedCache) {
    relatedCache = readJsonFile<Record<string, string[]>>(path.join(DATA_DIR, "related.json"), {});
  }
  const paths = relatedCache[articlePath] || [];
  if (paths.length === 0) return [];
  const publishedMap = new Map(getPublishedArticles(now).map((a) => [a.path, a]));
  return paths.map((p) => publishedMap.get(p)).filter(Boolean) as ArticleIndexEntry[];
}
