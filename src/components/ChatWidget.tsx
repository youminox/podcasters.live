"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommended?: RecommendedArticle[];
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
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState<string>("pd-visitor");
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
          className="w-[calc(100vw-2.2rem)] max-w-[390px] h-[540px] max-h-[82vh] rounded-2xl bg-white shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
        >
          <div className="bg-[#0b111b] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="h-8 w-8 rounded-lg bg-amber-400 text-[#0b111b] flex items-center justify-center font-black">
                🎙️
              </span>
              <div>
                <div className="text-sm font-extrabold leading-tight">Asesor de Audio IA</div>
                <div className="text-[11px] text-amber-400 font-semibold">
                  Podcasters.live · En línea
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
