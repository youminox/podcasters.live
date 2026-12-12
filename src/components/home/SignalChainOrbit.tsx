"use client";

import { useState } from "react";
import Link from "next/link";

const NODES = [
  {
    id: "capsula",
    icon: "🎙️",
    name: "Cápsula y Patrón Polar",
    metric: "Cardioide / Hipercardioide",
    desc: "Determina cuánto ruido de sala entra antes de tocar el ordenador. En habitaciones sin paneles, una cápsula dinámica a 6–10 cm reduce hasta 12 dB de eco respecto a un condensador lejano.",
    href: "/microfonos/",
  },
  {
    id: "montura",
    icon: "🦾",
    name: "Brazo, Shock Mount y Antipop",
    metric: "< 80 Hz aislados",
    desc: "Desacopla golpes del escritorio y frena plosivas (P, B, T). Un brazo de perfil bajo libera la cámara en video podcasts y mantiene una distancia constante.",
    href: "/accesorios/",
  },
  {
    id: "preamp",
    icon: "🎛️",
    name: "Preamp XLR y Conversor ADC",
    metric: "60–76 dB · EIN -129 dBu",
    desc: "Un preamplificador silencioso evita el siseo al levantar micrófonos dinámicos exigentes. Si tu interfaz da menos de 55 dB, un preamp in-line FetHead o Cloudlifter resuelve el piso de ruido.",
    href: "/interfaces-y-consolas/",
  },
  {
    id: "monitoreo",
    icon: "🎧",
    name: "Monitoreo Cerrado 0 ms",
    metric: "Sin fuga hacia cápsula",
    desc: "Escucharte en tiempo real detecta rozaduras, plosivas y distancia incorrecta mientras grabas. Usa siempre auriculares cerrados circumaurales para evitar que la voz se cuele en el micro.",
    href: "/auriculares-y-monitoreo/",
  },
  {
    id: "acustica",
    icon: "🧱",
    name: "Acústica de Habitación",
    metric: "RT60 < 0.35 s",
    desc: "Controlar primeras reflexiones con lana de roca, cortinas pesadas y trampas de graves mejora más la voz que cambiar a un micrófono del doble de precio.",
    href: "/acustica-y-estudio/",
  },
  {
    id: "dsp",
    icon: "🎚️",
    name: "Cadena DSP y -16 LUFS",
    metric: "-16 LUFS · -1.0 dBTP",
    desc: "Filtro paso alto a 80 Hz, ecualización sustractiva, de-esser, compresión 3:1 y normalización a -16 LUFS estéreo (-14 LUFS en YouTube) para sonar consistente en cualquier plataforma.",
    href: "/configuracion/",
  },
];

export default function SignalChainOrbit() {
  const [active, setActive] = useState(0);
  const current = NODES[active];

  return (
    <section className="py-14 bg-white">
      <div className="wrap">
        <div className="max-w-2xl mb-8">
          <div className="xrule mb-3" />
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-2">
            Anatomía de una Cadena Vocal Broadcast
          </h2>
          <p className="text-slate-600">
            Haz clic en cada eslabón de la ruta de señal para revisar su impacto acústico real.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {NODES.map((node, idx) => (
              <button
                key={node.id}
                type="button"
                onClick={() => setActive(idx)}
                className={`text-left rounded-2xl p-4 border transition-all duration-200 ${
                  active === idx
                    ? "bg-[#0b111b] text-white border-amber-400 shadow-lg -translate-y-0.5"
                    : "bg-slate-50 text-slate-900 border-slate-200 hover:border-amber-400"
                }`}
              >
                <div className="text-2xl mb-2">{node.icon}</div>
                <div className="text-sm font-extrabold leading-snug mb-1">{node.name}</div>
                <div
                  className={`text-[11px] font-mono ${
                    active === idx ? "text-amber-400" : "text-slate-500"
                  }`}
                >
                  {node.metric}
                </div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#0b111b] to-[#162136] text-white p-7 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <span className="h-12 w-12 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-2xl">
                {current.icon}
              </span>
              <div>
                <div className="text-xs font-mono text-amber-400 uppercase">{current.metric}</div>
                <h3 className="text-xl font-extrabold text-white">{current.name}</h3>
              </div>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{current.desc}</p>
            <Link href={current.href} className="btn btn-amber shine !py-2.5 !px-5 text-sm">
              <span>Ir a guías de {current.name.split(" ")[0]}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
