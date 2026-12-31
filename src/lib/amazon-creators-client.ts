import { AMAZON_TAG_ES } from "@/lib/site";

export const AMAZON_PRODUCTS_ENDPOINT =
  "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/amazon-products";

const ASIN_RE = /^[A-Z0-9]{10}$/;
const CACHE_TTL_MS = 15 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 8000;

export interface AmazonLiveItem {
  asin: string;
  country: string;
  partner_tag: string;
  marketplace: string;
  title: string | null;
  detail_page_url: string | null;
  image_large_url: string | null;
  image_medium_url: string | null;
  price_amount: number | null;
  price_currency: string | null;
  price_display: string | null;
  savings_amount: number | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  availability_type: string | null;
  availability_message: string | null;
  is_buy_box_winner: boolean | null;
  merchant_name: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
  fetched_at: string;
  expires_at: string;
}

export interface AmazonVariation {
  asin: string;
  title: string | null;
  label: string;
  attributes: Record<string, string>;
  detail_page_url: string;
  image_url: string | null;
  price_amount: number | null;
  price_display: string | null;
  savings_percentage: number | null;
  list_price_display: string | null;
  in_stock: boolean;
  is_out_of_stock: boolean;
}

export interface AmazonBundleRequest {
  asins?: string[];
  searchQueries?: string[];
  variationAsin?: string;
  country?: "ES" | "US";
  partnerTag?: string;
}

export interface AmazonBundleResponse {
  ok: boolean;
  live: boolean;
  country: "ES" | "US";
  partner_tag: string;
  reason?: string;
  items: Record<string, AmazonLiveItem>;
  searches: Record<string, AmazonLiveItem[]>;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonVariationsResponse {
  ok: boolean;
  live: boolean;
  asin: string;
  dimensions: string[];
  variations: AmazonVariation[];
}

export interface AmazonSearchResponse {
  ok: boolean;
  live: boolean;
  results: AmazonLiveItem[];
}

interface CacheEntry<T> {
  expiresAt: number;
  value: T;
}

const bundleCache = new Map<string, CacheEntry<AmazonBundleResponse>>();
const bundleInFlight = new Map<string, Promise<AmazonBundleResponse>>();

const variationsCache = new Map<string, CacheEntry<AmazonVariationsResponse>>();
const variationsInFlight = new Map<string, Promise<AmazonVariationsResponse>>();

const searchCache = new Map<string, CacheEntry<AmazonSearchResponse>>();
const searchInFlight = new Map<string, Promise<AmazonSearchResponse>>();

async function postJson<T>(payload: Record<string, unknown>): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(AMAZON_PRODUCTS_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchAmazonBundle(
  req: AmazonBundleRequest
): Promise<AmazonBundleResponse> {
  const country: "ES" | "US" = req.country === "US" ? "US" : "ES";
  const partnerTag = (req.partnerTag || AMAZON_TAG_ES).trim().toLowerCase();

  const asins = Array.from(
    new Set(
      (req.asins || [])
        .map((a) => String(a || "").trim().toUpperCase())
        .filter((a) => ASIN_RE.test(a))
    )
  )
    .sort()
    .slice(0, 10);

  const searchQueries = Array.from(
    new Set(
      (req.searchQueries || [])
        .map((q) => String(q || "").trim())
        .filter(Boolean)
    )
  ).slice(0, 6);

  const variationAsinRaw = String(req.variationAsin || "")
    .trim()
    .toUpperCase();
  const variationAsin = ASIN_RE.test(variationAsinRaw) ? variationAsinRaw : undefined;

  const empty: AmazonBundleResponse = {
    ok: false,
    live: false,
    country,
    partner_tag: partnerTag,
    items: {},
    searches: {},
    dimensions: [],
    variations: [],
  };

  if (asins.length === 0 && searchQueries.length === 0 && !variationAsin) {
    return empty;
  }

  const key = JSON.stringify({
    c: country,
    t: partnerTag,
    a: asins,
    q: [...searchQueries].sort(),
    v: variationAsin || "",
  });

  const cached = bundleCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  const existing = bundleInFlight.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonBundleResponse> => {
    try {
      const data = await postJson<Partial<AmazonBundleResponse>>({
        action: "bundle",
        country,
        partner_tag: partnerTag,
        asins,
        search_queries: searchQueries,
        ...(variationAsin ? { variation_asin: variationAsin } : {}),
      });
      const normalized: AmazonBundleResponse = {
        ok: Boolean(data?.ok),
        live: Boolean(data?.live),
        country,
        partner_tag: data?.partner_tag || partnerTag,
        reason: data?.reason,
        items: data?.items && typeof data.items === "object" ? data.items : {},
        searches: data?.searches && typeof data.searches === "object" ? data.searches : {},
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };
      bundleCache.set(key, { value: normalized, expiresAt: Date.now() + CACHE_TTL_MS });
      return normalized;
    } catch {
      return empty;
    } finally {
      bundleInFlight.delete(key);
    }
  })();

  bundleInFlight.set(key, promise);
  return promise;
}

export async function fetchAmazonVariations(
  asinRaw: string,
  country: "ES" | "US" = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonVariationsResponse> {
  const asin = String(asinRaw || "").trim().toUpperCase();
  const empty: AmazonVariationsResponse = {
    ok: false,
    live: false,
    asin,
    dimensions: [],
    variations: [],
  };
  if (!ASIN_RE.test(asin)) return empty;

  const key = `${country}:${partnerTag}:${asin}`;
  const cached = variationsCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  const existing = variationsInFlight.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonVariationsResponse> => {
    try {
      const data = await postJson<Partial<AmazonVariationsResponse>>({
        action: "variations",
        country,
        partner_tag: partnerTag,
        asin,
      });
      const normalized: AmazonVariationsResponse = {
        ok: Boolean(data?.ok),
        live: Boolean(data?.live),
        asin,
        dimensions: Array.isArray(data?.dimensions) ? data.dimensions : [],
        variations: Array.isArray(data?.variations) ? data.variations : [],
      };
      variationsCache.set(key, { value: normalized, expiresAt: Date.now() + CACHE_TTL_MS });
      return normalized;
    } catch {
      return empty;
    } finally {
      variationsInFlight.delete(key);
    }
  })();

  variationsInFlight.set(key, promise);
  return promise;
}

export async function fetchAmazonSearch(
  keywords: string,
  limit = 3,
  country: "ES" | "US" = "ES",
  partnerTag: string = AMAZON_TAG_ES
): Promise<AmazonSearchResponse> {
  const clean = String(keywords || "").trim();
  const empty: AmazonSearchResponse = { ok: false, live: false, results: [] };
  if (!clean) return empty;

  const key = `${country}:${partnerTag}:${limit}:${clean.toLowerCase()}`;
  const cached = searchCache.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }
  const existing = searchInFlight.get(key);
  if (existing) return existing;

  const promise = (async (): Promise<AmazonSearchResponse> => {
    try {
      const data = await postJson<Partial<AmazonSearchResponse>>({
        action: "search",
        country,
        partner_tag: partnerTag,
        keywords: clean,
        limit,
      });
      const normalized: AmazonSearchResponse = {
        ok: Boolean(data?.ok),
        live: Boolean(data?.live),
        results: Array.isArray(data?.results) ? data.results : [],
      };
      searchCache.set(key, { value: normalized, expiresAt: Date.now() + CACHE_TTL_MS });
      return normalized;
    } catch {
      return empty;
    } finally {
      searchInFlight.delete(key);
    }
  })();

  searchInFlight.set(key, promise);
  return promise;
}

export function formatAmazonFetchedAt(iso?: string | null): string | null {
  if (!iso) return null;
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return new Intl.DateTimeFormat("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Europe/Madrid",
    }).format(d);
  } catch {
    return null;
  }
}
