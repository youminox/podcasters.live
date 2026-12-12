import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

const NAV_LINKS = [
  { href: "/microfonos/", label: "Micrófonos" },
  { href: "/interfaces-y-consolas/", label: "Interfaces y Consolas" },
  { href: "/resenas/", label: "Reseñas" },
  { href: "/auriculares-y-monitoreo/", label: "Auriculares" },
  { href: "/acustica-y-estudio/", label: "Acústica" },
  { href: "/video-podcast-streaming/", label: "Video Podcast" },
  { href: "/configuracion/", label: "Software & DAWs" },
];

export default function Header({ variant = "light" }: { variant?: "dark" | "light" }) {
  const isDark = variant === "dark";

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isDark
          ? "bg-[#0b111b]/90 border-white/10 text-white"
          : "bg-white/95 border-slate-200 text-slate-900"
      }`}
    >
      <div className="wrap h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-red-500 text-[#0b111b] font-black text-base shadow-md">
            🎙️
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-extrabold tracking-tight text-base sm:text-lg">{SITE_NAME}</span>
            <span
              className={`text-[10px] font-semibold uppercase tracking-widest ${
                isDark ? "text-amber-400" : "text-amber-600"
              }`}
            >
              Audio Broadcast Pro
            </span>
          </span>
        </Link>

        <nav aria-label="Navegación principal" className="hidden lg:flex items-center gap-1">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                isDark
                  ? "text-slate-200 hover:text-amber-400 hover:bg-white/5"
                  : "text-slate-700 hover:text-amber-700 hover:bg-slate-100"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/#configurador-estudio"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-[#0b111b] px-3.5 py-1.5 text-xs font-extrabold transition-colors"
          >
            <span>⚡</span>
            <span>Configurar Estudio</span>
          </Link>
          <Link
            href="/guia/"
            className={`lg:hidden px-3 py-1.5 rounded-lg text-xs font-bold border ${
              isDark ? "border-white/20 text-white" : "border-slate-300 text-slate-800"
            }`}
          >
            Guías
          </Link>
        </div>
      </div>

      {/* Mobile horizontal category strip (<= 2 taps to any silo) */}
      <div
        className={`lg:hidden border-t overflow-x-auto no-scrollbar ${
          isDark ? "border-white/10 bg-[#0b111b]/95" : "border-slate-100 bg-slate-50/90"
        }`}
      >
        <div className="wrap flex items-center gap-2 py-2 whitespace-nowrap text-xs font-semibold">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-2.5 py-1 rounded-full ${
                isDark
                  ? "bg-white/10 text-slate-100 hover:bg-amber-400 hover:text-[#0b111b]"
                  : "bg-white border border-slate-200 text-slate-700 hover:border-amber-400"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
