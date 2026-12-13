"use client";

import { useEffect, useState } from "react";
import {
  buildAmazonUrl,
  detectUserAmazonRegion,
  type AmazonStoreRegion,
} from "@/lib/amazon";
import type { ArticleProduct } from "@/lib/content";

export default function AmazonAffiliateBox({
  products,
  heading = "Equipamiento recomendado en Amazon",
  compact = false,
  columns,
}: {
  products: ArticleProduct[];
  heading?: string;
  compact?: boolean;
  columns?: 1 | 2 | 3;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  if (!products || products.length === 0) return null;

  const gridColsClass =
    columns === 3
      ? "grid-cols-1 md:grid-cols-3"
      : columns === 2
      ? "grid-cols-1 md:grid-cols-2"
      : columns === 1
      ? "grid-cols-1"
      : compact
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1";

  return (
    <section className="my-8 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-slate-50 p-5 sm:p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b border-amber-200/60">
        <div>
          <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full mb-1">
            Selección Técnica Verificada
          </span>
          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900">{heading}</h3>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full bg-slate-900 p-1 text-xs font-bold self-start sm:self-auto">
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

      <div className={`grid gap-4 ${gridColsClass}`}>
        {products.map((prod, idx) => {
          const href = buildAmazonUrl(prod, region);
          return (
            <article
              key={`${prod.name}-${idx}`}
              className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col justify-between gap-4 hover:border-amber-400 transition-colors"
            >
              <div>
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
                        <div className="font-extrabold text-emerald-900 mb-1.5">Puntos fuertes</div>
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

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-[11px] text-slate-500">
                  Tienda activa: {region === "ES" ? "Amazon España" : "Amazon USA / Internacional"}
                </span>
                <a
                  href={href}
                  target="_blank"
                  rel="nofollow sponsored noopener noreferrer"
                  className="btn btn-amber shine !py-2 !px-4 text-xs sm:text-sm"
                >
                  <span>Consultar precio en Amazon</span>
                  <span aria-hidden="true">→</span>
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-3 text-[11px] text-slate-500">
        Enlaces de afiliado de Amazon (España y EE. UU.). Los precios y la disponibilidad se
        actualizan directamente en la ficha oficial del vendedor.
      </p>
    </section>
  );
}
