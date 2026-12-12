import Link from "next/link";
import OpenChatButton from "@/components/OpenChatButton";
import SplitHeading from "@/components/SplitHeading";

export default function Hero({
  activeCount,
  visualCount,
}: {
  activeCount: number;
  visualCount: number;
}) {
  return (
    <section className="relative overflow-hidden bg-[#0b111b] text-white border-b border-white/10">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.18),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(6,182,212,0.15),transparent_50%)] pointer-events-none"
      />
      <div className="wrap relative z-10 py-14 sm:py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-bold text-amber-300">
            <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span>ON AIR · Ingeniería de Audio y Equipamiento de Podcasting</span>
          </div>

          <SplitHeading
            as="h1"
            className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-white leading-[1.06]"
          >
            Micrófonos, Interfaces y Estudios de Podcast con Criterio Técnico Real
          </SplitHeading>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
            Compara micrófonos dinámicos y de condensador XLR/USB-C, consolas multipista,
            preamplificadores, auriculares cerrados y kits de video podcast sin humo comercial ni
            estrellas inventadas.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/#galeria-destacada" data-magnetic className="btn btn-amber shine text-sm sm:text-base">
              <span>Ver {visualCount} Guías Destacadas</span>
              <span aria-hidden="true">↓</span>
            </Link>
            <Link href="/#configurador-estudio" className="btn btn-glass text-sm sm:text-base">
              <span>Configurar mi Estudio</span>
            </Link>
            <OpenChatButton label="Preguntar al Ingeniero IA" className="btn btn-glass text-sm" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="text-xl font-extrabold text-amber-400">{activeCount}+</div>
              <div className="text-[11px] text-slate-400 font-semibold">Guías activas hoy</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="text-xl font-extrabold text-cyan-400">-16 LUFS</div>
              <div className="text-[11px] text-slate-400 font-semibold">Estándar Spotify/Apple</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="text-xl font-extrabold text-white">24-bit</div>
              <div className="text-[11px] text-slate-400 font-semibold">Captura a 48 kHz</div>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-3">
              <div className="text-xl font-extrabold text-emerald-400">ES / US</div>
              <div className="text-[11px] text-slate-400 font-semibold">Amazon geolocalizado</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-3xl bg-[#131c2e] border border-white/15 p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Monitor de Cadena Broadcast
              </span>
              <span className="text-[11px] font-mono text-emerald-400">● 48.0 kHz · 0 ms</span>
            </div>

            <div className="space-y-3 text-sm">
              {[
                { label: "1. Cápsula", val: "Dinámica Cardioide", meter: "92%", color: "bg-amber-400" },
                { label: "2. Ganancia Preamp", val: "+60 dB · EIN -129 dBu", meter: "86%", color: "bg-cyan-400" },
                { label: "3. Rechazo de Eco", val: "Sala sin tratar · 8 cm", meter: "88%", color: "bg-emerald-400" },
                { label: "4. Master Final", val: "-16 LUFS · -1.0 dBTP", meter: "95%", color: "bg-red-400" },
              ].map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-white">{row.label}</span>
                    <span className="font-mono text-slate-300">{row.val}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: row.meter }} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                href="/microfonos/"
                className="rounded-xl bg-white/5 hover:bg-amber-400/15 border border-white/10 p-3 text-xs font-bold text-slate-200 hover:text-amber-300 transition-colors"
              >
                🎙️ Micrófonos XLR/USB →
              </Link>
              <Link
                href="/interfaces-y-consolas/"
                className="rounded-xl bg-white/5 hover:bg-cyan-400/15 border border-white/10 p-3 text-xs font-bold text-slate-200 hover:text-cyan-300 transition-colors"
              >
                🎛️ Interfaces y Consolas →
              </Link>
              <Link
                href="/acustica-y-estudio/"
                className="rounded-xl bg-white/5 hover:bg-amber-400/15 border border-white/10 p-3 text-xs font-bold text-slate-200 hover:text-amber-300 transition-colors"
              >
                🧱 Acústica Casera →
              </Link>
              <Link
                href="/video-podcast-streaming/"
                className="rounded-xl bg-white/5 hover:bg-red-400/15 border border-white/10 p-3 text-xs font-bold text-slate-200 hover:text-red-300 transition-colors"
              >
                🎬 Video Podcast 4K →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
