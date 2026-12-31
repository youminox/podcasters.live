"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
import {
  CHAT_ANON_KEY,
  CHAT_DEFAULT_WELCOME,
  CHAT_ENDPOINT,
  CHAT_STARTER_OPTIONS,
} from "@/lib/chat-constants";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface RecommendedProduct {
  id: string;
  name: string;
  badge?: string;
  subtitle?: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  fetched_at?: string | null;
  region?: AmazonStoreRegion;
  url_es: string;
  url_us: string;
  cta_label?: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommended?: RecommendedArticle[];
  products?: RecommendedProduct[];
  options?: string[];
}

function renderMarkdownLinks(text: string) {
  const parts = text.split(/(\[[^\]]+\]\(https?:\/\/[^)]+\))/g);
  return parts.map((part, idx) => {
    const m = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (m) {
      return (
        <a
          key={idx}
          href={m[2]}
          className="font-bold text-amber-700 underline hover:text-slate-950"
        >
          {m[1]}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("pd-visitor");
  const [brokenProductImages, setBrokenProductImages] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: CHAT_DEFAULT_WELCOME,
      options: CHAT_STARTER_OPTIONS,
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
    const stored = localStorage.getItem("pd_visitor_id");
    if (stored) {
      setVisitorId(stored);
    } else {
      const id = `pd-${Math.random().toString(36).slice(2, 10)}`;
      localStorage.setItem("pd_visitor_id", id);
      setVisitorId(id);
    }
    const handler = () => setOpen(true);
    window.addEventListener("pd-open-chat", handler);
    return () => window.removeEventListener("pd-open-chat", handler);
  }, []);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(CHAT_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: CHAT_ANON_KEY,
          Authorization: `Bearer ${CHAT_ANON_KEY}`,
        },
        body: JSON.stringify({
          mode: "chat",
          message: clean,
          region,
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: window.location.href,
          history: nextMessages.slice(-8).map((m) => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            data.reply ||
            "No pude procesar la consulta en este momento. Explora nuestras guías de micrófonos e interfaces.",
          recommended: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          products: Array.isArray(data.recommended_products) ? data.recommended_products : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          content:
            "Hubo un corte temporal de conexión. Puedes intentarlo de nuevo o explorar las guías de Podcasters.live.",
          options: ["Intentar de nuevo"],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function trackClick(art: RecommendedArticle) {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CHAT_ANON_KEY,
        Authorization: `Bearer ${CHAT_ANON_KEY}`,
      },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: art.slug,
        article_title: art.title,
        category: art.category,
        target_url: art.url,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  }

  function trackProductClick(prod: RecommendedProduct, href: string) {
    fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: CHAT_ANON_KEY,
        Authorization: `Bearer ${CHAT_ANON_KEY}`,
      },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: `product:${prod.id}`,
        article_title: prod.name,
        category: "amazon-product",
        target_url: href,
        page_url: window.location.href,
      }),
    }).catch(() => {});
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    sendMessage(input);
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div
          role="dialog"
          aria-label="Asesor de Audio IA de Podcasters.live"
          className="w-[calc(100vw-2.2rem)] max-w-[400px] h-[560px] max-h-[84vh] rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        >
          <div className="bg-[#0b111b] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-amber-400 text-[#0b111b] flex items-center justify-center font-black">
                🎙️
              </span>
              <div>
                <div className="text-sm font-extrabold leading-tight">Asesor de Audio IA</div>
                <div className="text-[11px] text-amber-400 font-semibold">
                  Podcasters.live · {region === "ES" ? "Amazon.es" : "Amazon.com"}
                </div>
              </div>
            </div>
            <button
              type="button"
              aria-label="Cerrar chat"
              onClick={() => setOpen(false)}
              className="h-8 w-8 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white flex items-center justify-center font-bold"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-[#0b111b] text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-xs"
                  }`}
                >
                  {m.role === "assistant" ? renderMarkdownLinks(m.content) : m.content}
                </div>

                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-full max-w-[94%] space-y-2">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 px-1">
                      Equipamiento recomendado ({region === "ES" ? "Amazon.es" : "Amazon.com"})
                    </div>
                    {m.products.map((prod) => {
                      const href = region === "ES" ? prod.url_es : prod.url_us;
                      const showLiveEsPrice =
                        region === "ES" && Boolean(prod.live) && Boolean(prod.price_display);
                      const imgKey = `${m.id}-${prod.id}`;
                      const showImg = Boolean(prod.image_url) && !brokenProductImages[imgKey];

                      return (
                        <div
                          key={prod.id}
                          className="rounded-xl border border-slate-200 bg-white p-2.5 shadow-2xs hover:border-amber-400 transition-colors"
                        >
                          <div className="flex items-start gap-2.5">
                            {showImg && prod.image_url ? (
                              <div className="h-16 w-16 rounded-lg bg-white border border-slate-100 p-1 flex items-center justify-center shrink-0">
                                <img
                                  src={prod.image_url}
                                  alt={prod.name}
                                  loading="lazy"
                                  decoding="async"
                                  onError={() =>
                                    setBrokenProductImages((prev) => ({
                                      ...prev,
                                      [imgKey]: true,
                                    }))
                                  }
                                  className="h-full w-full object-contain"
                                />
                              </div>
                            ) : null}

                            <div className="flex-1 min-w-0">
                              {prod.badge && (
                                <span className="inline-block text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-full bg-slate-900 text-amber-400 mb-1">
                                  {prod.badge}
                                </span>
                              )}
                              <div className="text-xs font-extrabold text-slate-950 leading-snug line-clamp-2">
                                {prod.name}
                              </div>

                              {showLiveEsPrice ? (
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span className="text-sm font-black text-slate-950">
                                    {prod.price_display}
                                  </span>
                                  {prod.list_price_display &&
                                    prod.list_price_display !== prod.price_display && (
                                      <span className="text-[11px] text-slate-400 line-through">
                                        {prod.list_price_display}
                                      </span>
                                    )}
                                  {prod.savings_percentage && prod.savings_percentage > 0 ? (
                                    <span className="rounded-full bg-emerald-600 text-white text-[10px] font-extrabold px-1.5 py-0.5">
                                      -{prod.savings_percentage}%
                                    </span>
                                  ) : null}
                                  {prod.is_out_of_stock ? (
                                    <span className="text-[10px] font-bold text-amber-700">
                                      Sin stock
                                    </span>
                                  ) : prod.in_stock ? (
                                    <span className="text-[10px] font-bold text-emerald-700">
                                      ✓ En stock
                                    </span>
                                  ) : null}
                                </div>
                              ) : region === "ES" && prod.live && prod.is_out_of_stock ? (
                                <div className="mt-1 text-[10px] font-bold text-amber-700">
                                  ⚠ Temporalmente sin stock
                                </div>
                              ) : null}

                              <a
                                href={href}
                                target="_blank"
                                rel="nofollow sponsored noopener noreferrer"
                                onClick={() => trackProductClick(prod, href)}
                                className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] px-3 py-1 transition-colors"
                              >
                                <span>
                                  {region === "ES"
                                    ? "Ver en Amazon.es"
                                    : "Ver en Amazon.com"}
                                </span>
                                <span aria-hidden="true">→</span>
                              </a>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {m.recommended && m.recommended.length > 0 && (
                  <div className="mt-2 w-full max-w-[92%] space-y-1.5">
                    {m.recommended.map((art) => (
                      <a
                        key={art.slug}
                        href={art.url}
                        onClick={() => trackClick(art)}
                        className="block rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/70 p-2.5 transition-colors"
                      >
                        <div className="text-[10px] font-extrabold uppercase text-amber-800">
                          {art.categoryName} · {art.readTime}
                        </div>
                        <div className="text-xs font-bold text-slate-950 line-clamp-2">
                          {art.title}
                        </div>
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 max-w-[95%]">
                    {m.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="text-left text-xs font-semibold px-2.5 py-1.5 rounded-full bg-white border border-slate-300 hover:border-amber-500 hover:text-amber-800 transition-colors"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="text-xs text-slate-500 font-semibold px-2">
                Analizando tu setup de audio…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={onSubmit} className="p-2.5 bg-white border-t border-slate-200 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: ¿Qué micro XLR para cuarto con eco?"
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-amber-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-[#0b111b] font-extrabold px-3.5 py-2 text-sm transition-colors"
            >
              Enviar
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Abrir Asesor de Audio IA"
          className="btn btn-dark shine shadow-2xl border border-amber-400/50 !px-4 !py-3 text-sm"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
          <span>Asesor de Audio IA</span>
        </button>
      )}
    </div>
  );
}
