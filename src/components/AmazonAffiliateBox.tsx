"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import {
  fetchAmazonBundle,
  fetchAmazonSearch,
  fetchAmazonVariations,
  formatAmazonFetchedAt,
  type AmazonBundleResponse,
  type AmazonLiveItem,
  type AmazonVariation,
} from "@/lib/amazon-creators-client";
import type { ArticleProduct } from "@/lib/content";

export type AmazonAffiliateVariant = "default" | "verdict" | "vs" | "showcase";

interface ResolvedProductState {
  liveItem: AmazonLiveItem | null;
  alternatives: AmazonLiveItem[];
  variations: AmazonVariation[];
}

function getQueryForProduct(prod: ArticleProduct): string {
  return (prod.queryES || prod.query || prod.name || "").trim();
}

export default function AmazonAffiliateBox({
  products,
  heading = "Equipamiento recomendado en Amazon",
  compact = false,
  columns,
  variant = "default",
}: {
  products: ArticleProduct[];
  heading?: string;
  compact?: boolean;
  columns?: 1 | 2 | 3;
  variant?: AmazonAffiliateVariant;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [bundle, setBundle] = useState<AmazonBundleResponse | null>(null);
  const [extraVariations, setExtraVariations] = useState<Record<string, AmazonVariation[]>>({});
  const [extraAlternatives, setExtraAlternatives] = useState<Record<string, AmazonLiveItem[]>>({});
  const [selectedVariations, setSelectedVariations] = useState<Record<number, string>>({});
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  const productsKey = useMemo(
    () =>
      (products || [])
        .map((p) => `${p.asinES || ""}|${getQueryForProduct(p)}`)
        .join(";;"),
    [products]
  );

  useEffect(() => {
    if (region !== "ES" || !products || products.length === 0) return;

    let cancelled = false;
    const asins = products
      .map((p) => (p.asinES || "").trim().toUpperCase())
      .filter((a) => /^[A-Z0-9]{10}$/.test(a));

    const searchQueries = Array.from(
      new Set(
        products
          .filter((p) => !p.asinES)
          .map((p) => getQueryForProduct(p))
          .filter(Boolean)
      )
    ).slice(0, 6);

    const primaryVariationAsin = asins[0];

    fetchAmazonBundle({
      asins,
      searchQueries,
      variationAsin: primaryVariationAsin,
      country: "ES",
    }).then(async (res) => {
      if (cancelled) return;
      setBundle(res);

      if (!res.live) return;

      // Resolve variations for up to 3 resolved ASINs (when not already fetched via bundle)
      const resolvedAsins: string[] = [];
      const oosAsinQueries: Array<{ asin: string; query: string }> = [];

      for (const prod of products) {
        const asinKey = (prod.asinES || "").trim().toUpperCase();
        const q = getQueryForProduct(prod);
        const searchHits = q ? res.searches[q] || [] : [];
        const item =
          (asinKey && res.items[asinKey]) ||
          searchHits.find((h) => h.in_stock && h.price_display) ||
          searchHits[0] ||
          null;

        if (item?.asin) {
          if (item.asin !== primaryVariationAsin && !resolvedAsins.includes(item.asin)) {
            resolvedAsins.push(item.asin);
          }
          if (item.is_out_of_stock && asinKey && q && searchHits.length === 0) {
            oosAsinQueries.push({ asin: item.asin, query: q });
          }
        }
      }

      if (resolvedAsins.length > 0) {
        const varTargets = resolvedAsins.slice(0, 3);
        const varResults = await Promise.all(
          varTargets.map(async (asin) => ({
            asin,
            res: await fetchAmazonVariations(asin, "ES"),
          }))
        );
        if (!cancelled) {
          const nextVars: Record<string, AmazonVariation[]> = {};
          for (const entry of varResults) {
            if (entry.res.variations.length > 1) {
              nextVars[entry.asin] = entry.res.variations;
            }
          }
          if (Object.keys(nextVars).length > 0) {
            setExtraVariations((prev) => ({ ...prev, ...nextVars }));
          }
        }
      }

      if (oosAsinQueries.length > 0) {
        const altResults = await Promise.all(
          oosAsinQueries.slice(0, 2).map(async ({ asin, query }) => ({
            asin,
            res: await fetchAmazonSearch(query, 3, "ES"),
          }))
        );
        if (!cancelled) {
          const nextAlts: Record<string, AmazonLiveItem[]> = {};
          for (const entry of altResults) {
            const inStockAlts = entry.res.results
              .filter((r) => r.asin !== entry.asin && r.in_stock && !r.is_out_of_stock)
              .slice(0, 2);
            if (inStockAlts.length > 0) {
              nextAlts[entry.asin] = inStockAlts;
            }
          }
          if (Object.keys(nextAlts).length > 0) {
            setExtraAlternatives((prev) => ({ ...prev, ...nextAlts }));
          }
        }
      }
    });

    return () => {
      cancelled = true;
    };
  }, [region, productsKey, products]);

  const resolvedList: ResolvedProductState[] = useMemo(() => {
    if (!products || products.length === 0) return [];
    const isEsLive = region === "ES" && Boolean(bundle?.live);
    const firstAsin = products
      .map((p) => (p.asinES || "").trim().toUpperCase())
      .find((a) => /^[A-Z0-9]{10}$/.test(a));

    return products.map((prod) => {
      if (!isEsLive || !bundle) {
        return { liveItem: null, alternatives: [], variations: [] };
      }

      const asinKey = (prod.asinES || "").trim().toUpperCase();
      const q = getQueryForProduct(prod);
      const searchHits = q ? bundle.searches[q] || [] : [];

      const liveItem =
        (asinKey && bundle.items[asinKey]) ||
        searchHits.find((h) => h.in_stock && h.price_display) ||
        searchHits[0] ||
        null;

      const alternatives =
        liveItem && liveItem.is_out_of_stock
          ? [
              ...searchHits.filter(
                (h) => h.asin !== liveItem.asin && h.in_stock && !h.is_out_of_stock
              ),
              ...(extraAlternatives[liveItem.asin] || []),
            ].slice(0, 2)
          : [];

      let variations: AmazonVariation[] = [];
      if (liveItem?.asin) {
        if (firstAsin && liveItem.asin === firstAsin && bundle.variations.length > 1) {
          variations = bundle.variations;
        } else if (extraVariations[liveItem.asin]?.length > 1) {
          variations = extraVariations[liveItem.asin];
        }
      }

      return { liveItem, alternatives, variations };
    });
  }, [products, region, bundle, extraVariations, extraAlternatives]);

  if (!products || products.length === 0) return null;

  const showViewToggle =
    (variant === "verdict" || variant === "vs" || variant === "showcase") ||
    products.length >= 2;

  const latestFetchedAt = useMemo(() => {
    if (region !== "ES") return null;
    let latest: string | null = null;
    for (const r of resolvedList) {
      if (r.liveItem?.fetched_at) {
        if (!latest || r.liveItem.fetched_at > latest) {
          latest = r.liveItem.fetched_at;
        }
      }
    }
    return formatAmazonFetchedAt(latest);
  }, [region, resolvedList]);

  const gridColsClass =
    columns === 3 || (variant === "showcase" && !columns)
      ? "grid-cols-1 md:grid-cols-3"
      : columns === 2 || (variant === "vs" && !columns)
      ? "grid-cols-1 md:grid-cols-2"
      : columns === 1
      ? "grid-cols-1"
      : compact
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1";

  const isHorizontalCard = !columns && !compact && variant !== "showcase" && variant !== "vs";

  const getActiveState = (prod: ArticleProduct, idx: number) => {
    const resolved = resolvedList[idx] || { liveItem: null, alternatives: [], variations: [] };
    const liveItem = resolved.liveItem;
    const variations = resolved.variations;
    const selectedVarAsin = selectedVariations[idx];
    const activeVar = selectedVarAsin
      ? variations.find((v) => v.asin === selectedVarAsin) || null
      : null;

    const isEsLive = region === "ES" && Boolean(bundle?.live) && Boolean(liveItem);

    const photoUrl = isEsLive
      ? activeVar?.image_url || liveItem?.image_large_url || liveItem?.image_medium_url || null
      : null;

    const priceDisplay = isEsLive
      ? activeVar?.price_display ?? liveItem?.price_display ?? null
      : null;

    const listPriceDisplay = isEsLive
      ? activeVar?.list_price_display ?? liveItem?.list_price_display ?? null
      : null;

    const savingsPct = isEsLive
      ? activeVar?.savings_percentage ?? liveItem?.savings_percentage ?? null
      : null;

    const inStock = isEsLive
      ? activeVar
        ? activeVar.in_stock
        : Boolean(liveItem?.in_stock)
      : false;

    const isOutOfStock = isEsLive
      ? activeVar
        ? activeVar.is_out_of_stock
        : Boolean(liveItem?.is_out_of_stock)
      : false;

    const href =
      isEsLive && (activeVar?.detail_page_url || liveItem?.detail_page_url)
        ? (activeVar?.detail_page_url || liveItem?.detail_page_url)!
        : buildAmazonUrl(prod, region);

    return {
      isEsLive,
      liveItem,
      variations,
      activeVar,
      alternatives: resolved.alternatives,
      photoUrl,
      priceDisplay,
      listPriceDisplay,
      savingsPct,
      inStock,
      isOutOfStock,
      href,
    };
  };

  return (
    <section className="my-8 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-slate-50 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-5 pb-3 border-b border-amber-200/60">
        <div>
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full mb-1">
            {variant === "showcase"
              ? "Equipamiento Estrella de Estudio"
              : variant === "vs"
              ? "Cara a Cara Técnico"
              : "Selección Técnica Verificada"}
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{heading}</h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {showViewToggle && (
            <div
              role="group"
              aria-label="Cambiar vista de productos"
              className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 p-1 text-xs font-bold shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setViewMode("cards")}
                className={`px-3 py-1 rounded-full transition-colors ${
                  viewMode === "cards"
                    ? "bg-slate-900 text-amber-400"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Tarjetas
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`px-3 py-1 rounded-full transition-colors ${
                  viewMode === "table"
                    ? "bg-slate-900 text-amber-400"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                Tabla Comparativa
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-1 rounded-full bg-slate-900 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setRegion("ES")}
              className={`px-3 py-1 rounded-full transition-colors ${
                region === "ES" ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              🇪🇸 Amazon.es
            </button>
            <button
              type="button"
              onClick={() => setRegion("US")}
              className={`px-3 py-1 rounded-full transition-colors ${
                region === "US" ? "bg-amber-400 text-slate-950" : "text-slate-300 hover:text-white"
              }`}
            >
              🌎 Amazon.com
            </button>
          </div>
        </div>
      </div>

      {viewMode === "table" && showViewToggle ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-[#0b111b] text-white">
                <th className="px-4 py-3 font-bold">Equipo</th>
                <th className="px-4 py-3 font-bold">Perfil / Specs</th>
                <th className="px-4 py-3 font-bold whitespace-nowrap">
                  {region === "ES" ? "Precio / Stock" : "Disponibilidad"}
                </th>
                <th className="px-4 py-3 font-bold text-right">Enlace</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod, idx) => {
                const state = getActiveState(prod, idx);
                const imgKey = `${idx}-${state.photoUrl || ""}`;
                const showImg = Boolean(state.photoUrl) && !brokenImages[imgKey];
                const specPairs = prod.specs ? Object.entries(prod.specs).slice(0, 3) : [];

                return (
                  <tr
                    key={`${prod.name}-row-${idx}`}
                    className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/70"}
                  >
                    <td className="px-4 py-3 border-t border-slate-200 align-top">
                      <div className="flex items-center gap-3 min-w-[200px]">
                        <div className="h-14 w-14 rounded-lg bg-white border border-slate-200 p-1.5 flex items-center justify-center shrink-0">
                          {showImg && state.photoUrl ? (
                            <img
                              src={state.photoUrl}
                              alt={prod.name}
                              loading="lazy"
                              decoding="async"
                              onError={() =>
                                setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                              }
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <span className="text-lg" aria-hidden="true">
                              🎙️
                            </span>
                          )}
                        </div>
                        <div>
                          {prod.badge && (
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-900 text-amber-400 mb-1">
                              {prod.badge}
                            </span>
                          )}
                          <div className="font-extrabold text-slate-950 leading-snug">
                            {prod.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3 border-t border-slate-200 align-top text-slate-700 max-w-xs">
                      {prod.idealFor && (
                        <div className="text-xs font-semibold text-amber-800 mb-1">
                          {prod.idealFor}
                        </div>
                      )}
                      {specPairs.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {specPairs.map(([k, v]) => (
                            <span
                              key={k}
                              className="inline-block rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[11px] font-semibold text-slate-800"
                            >
                              {k}: {v}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 border-t border-slate-200 align-top whitespace-nowrap">
                      {state.isEsLive && state.isOutOfStock ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 text-amber-900 border border-amber-300 px-2.5 py-0.5 text-[11px] font-bold">
                          ⚠ Temporalmente sin stock
                        </span>
                      ) : state.isEsLive && state.priceDisplay ? (
                        <div className="space-y-1">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-base font-black text-slate-950">
                              {state.priceDisplay}
                            </span>
                            {state.listPriceDisplay &&
                              state.listPriceDisplay !== state.priceDisplay && (
                                <span className="text-xs text-slate-400 line-through">
                                  {state.listPriceDisplay}
                                </span>
                              )}
                            {state.savingsPct && state.savingsPct > 0 ? (
                              <span className="rounded-full bg-emerald-600 text-white text-[10px] font-extrabold px-1.5 py-0.5">
                                -{state.savingsPct}%
                              </span>
                            ) : null}
                          </div>
                          {state.inStock && (
                            <div className="text-[11px] font-bold text-emerald-700">✓ En stock</div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">
                          {region === "ES" ? "Ver en Amazon.es" : "Ver en Amazon.com"}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 border-t border-slate-200 align-top text-right">
                      <a
                        href={state.href}
                        target="_blank"
                        rel="nofollow sponsored noopener noreferrer"
                        className="btn btn-amber !py-1.5 !px-3.5 text-xs"
                      >
                        Ver oferta →
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={`grid gap-4 ${gridColsClass}`}>
          {products.map((prod, idx) => {
            const state = getActiveState(prod, idx);
            const imgKey = `${idx}-${state.photoUrl || ""}`;
            const showImg = Boolean(state.photoUrl) && !brokenImages[imgKey];

            return (
              <article
                key={`${prod.name}-${idx}`}
                className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-amber-400 transition-colors"
              >
                <div
                  className={
                    isHorizontalCard
                      ? "flex flex-col sm:flex-row gap-4 sm:gap-5 items-start"
                      : "flex flex-col gap-3.5"
                  }
                >
                  {/* White-framed Official Amazon HD Photo with graceful studio fallback */}
                  <a
                    href={state.href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className={`rounded-xl bg-white border border-slate-200/90 p-3 flex items-center justify-center shrink-0 overflow-hidden group ${
                      isHorizontalCard ? "w-full sm:w-44 h-44" : "w-full h-44"
                    }`}
                  >
                    {showImg && state.photoUrl ? (
                      <img
                        src={state.photoUrl}
                        alt={prod.name}
                        loading="lazy"
                        decoding="async"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                        }
                        className="max-h-36 w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center gap-1.5 text-slate-400">
                        <span className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center text-2xl">
                          🎙️
                        </span>
                        <span className="text-[11px] font-bold text-slate-500">
                          {region === "ES" ? "Amazon España" : "Amazon Internacional"}
                        </span>
                      </div>
                    )}
                  </a>

                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <h4 className="text-base sm:text-lg font-extrabold text-slate-950">
                        {prod.name}
                      </h4>
                      {prod.badge && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-400">
                          {prod.badge}
                        </span>
                      )}
                    </div>

                    {/* Live ES Price / Savings / Stock Block (NEVER shown for US or live:false) */}
                    {state.isEsLive && state.isOutOfStock ? (
                      <div className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                          <span aria-hidden="true">⚠️</span>
                          <span>Temporalmente sin stock en Amazon.es</span>
                        </div>
                        {state.alternatives.length > 0 && (
                          <div className="mt-2.5 space-y-1.5">
                            <div className="text-[11px] font-bold text-amber-800">
                              Alternativas en stock ahora mismo:
                            </div>
                            <div className="grid grid-cols-1 gap-1.5">
                              {state.alternatives.map((alt) => (
                                <a
                                  key={alt.asin}
                                  href={
                                    alt.detail_page_url ||
                                    buildAmazonUrl({ asinES: alt.asin }, "ES")
                                  }
                                  target="_blank"
                                  rel="nofollow sponsored noopener noreferrer"
                                  className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 hover:border-amber-400 px-2.5 py-1.5 text-xs transition-colors"
                                >
                                  <span className="font-bold text-slate-900 line-clamp-1">
                                    {alt.title || alt.asin}
                                  </span>
                                  <span className="shrink-0 font-extrabold text-emerald-700">
                                    {alt.price_display ? `${alt.price_display} · ` : ""}✓ En stock →
                                  </span>
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ) : state.isEsLive && state.priceDisplay ? (
                      <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 border border-slate-200/80 px-3 py-2">
                        <span className="text-xl font-black text-slate-950 tracking-tight">
                          {state.priceDisplay}
                        </span>
                        {state.listPriceDisplay &&
                          state.listPriceDisplay !== state.priceDisplay && (
                            <span className="text-xs font-semibold text-slate-400 line-through">
                              {state.listPriceDisplay}
                            </span>
                          )}
                        {state.savingsPct && state.savingsPct > 0 ? (
                          <span className="rounded-full bg-emerald-600 text-white text-[11px] font-extrabold px-2 py-0.5">
                            -{state.savingsPct}%
                          </span>
                        ) : null}
                        {state.inStock && (
                          <span className="ml-auto text-[11px] font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-full px-2 py-0.5">
                            ✓ En stock
                          </span>
                        )}
                      </div>
                    ) : null}

                    {/* Interactive Variant Selector (GetVariations) when variations.length > 1 */}
                    {state.isEsLive && state.variations.length > 1 && (
                      <div className="mb-3">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Opciones disponibles ({state.variations.length}):
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {state.variations.slice(0, 6).map((v) => {
                            const activeAsin = state.activeVar?.asin || state.liveItem?.asin;
                            const isSelected = activeAsin === v.asin;
                            return (
                              <button
                                key={v.asin}
                                type="button"
                                onClick={() =>
                                  setSelectedVariations((prev) => ({ ...prev, [idx]: v.asin }))
                                }
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                                  isSelected
                                    ? "bg-slate-900 text-amber-400 border-slate-900"
                                    : "bg-white text-slate-700 border-slate-200 hover:border-amber-400"
                                }`}
                              >
                                <span>{v.label}</span>
                                {v.price_display ? (
                                  <span className="ml-1 opacity-80">· {v.price_display}</span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {prod.idealFor && (
                      <p className="text-xs font-semibold text-amber-800 mb-2">
                        Ideal para: {prod.idealFor}
                      </p>
                    )}

                    {prod.summary && (
                      <p className="text-sm text-slate-600 mb-3 leading-relaxed">{prod.summary}</p>
                    )}

                    {prod.specs && Object.keys(prod.specs).length > 0 && (
                      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3 bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                        {Object.entries(prod.specs).map(([k, v]) => (
                          <div key={k}>
                            <dt className="text-[10px] uppercase font-bold text-slate-500">{k}</dt>
                            <dd className="text-xs font-bold text-slate-900">{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {!compact && (prod.pros?.length || prod.cons?.length) ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mt-2">
                        {prod.pros && prod.pros.length > 0 && (
                          <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/70 p-3">
                            <div className="font-extrabold text-emerald-900 mb-1.5">
                              Puntos fuertes
                            </div>
                            <ul className="space-y-1 text-emerald-950">
                              {prod.pros.map((p, i) => (
                                <li key={i} className="flex gap-1.5">
                                  <span className="text-emerald-600 font-bold">+</span>
                                  <span>{p}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {prod.cons && prod.cons.length > 0 && (
                          <div className="rounded-lg bg-rose-50/70 border border-rose-200/70 p-3">
                            <div className="font-extrabold text-rose-900 mb-1.5">A considerar</div>
                            <ul className="space-y-1 text-rose-950">
                              {prod.cons.map((c, i) => (
                                <li key={i} className="flex gap-1.5">
                                  <span className="text-rose-600 font-bold">−</span>
                                  <span>{c}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500">
                    Tienda activa:{" "}
                    {region === "ES" ? "Amazon España" : "Amazon USA / Internacional"}
                  </span>
                  <a
                    href={state.href}
                    target="_blank"
                    rel="nofollow sponsored noopener noreferrer"
                    className="btn btn-amber shine !py-2 !px-4 text-xs sm:text-sm"
                  >
                    <span>
                      {state.isEsLive && state.priceDisplay
                        ? `Ver en Amazon.es (${state.priceDisplay})`
                        : region === "ES"
                        ? "Consultar precio en Amazon.es"
                        : "Consultar precio en Amazon.com"}
                    </span>
                    <span aria-hidden="true">→</span>
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
        {region === "ES" && latestFetchedAt
          ? `Precios y disponibilidad verificados en Amazon.es el ${latestFetchedAt} (hora de España). Los precios y la disponibilidad de los productos son precisos a la fecha/hora indicada y están sujetos a cambios en la ficha oficial del vendedor. En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen los requisitos aplicables.`
          : "Enlaces de afiliado de Amazon (España y EE. UU.). Los precios y la disponibilidad se actualizan directamente en la ficha oficial del vendedor."}
      </p>
    </section>
  );
}
