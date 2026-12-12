"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { buildAmazonUrl, detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";

type Hosts = "1" | "2" | "4";
type Room = "untreated" | "treated" | "mobile";
type Format = "audio" | "remote" | "video";
type Budget = "starter" | "pro" | "broadcast";

export default function PodcastSetupConfigurator() {
  const [hosts, setHosts] = useState<Hosts>("1");
  const [room, setRoom] = useState<Room>("untreated");
  const [format, setFormat] = useState<Format>("audio");
  const [budget, setBudget] = useState<Budget>("pro");
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");

  useEffect(() => {
    setRegion(detectUserAmazonRegion());
  }, []);

  // Deterministic acoustic engineering recommendation
  const mic =
    room === "mobile"
      ? {
          name: "DJI Mic 2 / Rode Wireless Pro (Lavalier 32-bit float)",
          queryES: "Rode Wireless Pro microfono inalambrico lavalier",
          queryUS: "Rode Wireless Pro 32-bit float wireless microphone",
          capsule: "Condensador omnidireccional inalámbrico con grabación interna 32-bit",
          gain: "Autonivelado 32-bit float (sin clipping)",
          preamp: "No requiere preamp externo",
        }
      : budget === "starter"
      ? {
          name: hosts === "1" ? "Samson Q2U o FIFINE AmpliGame AM8" : "Pack 2× Behringer XM8500 + cables XLR",
          queryES: hosts === "1" ? "Samson Q2U microfono dinamico USB XLR" : "Behringer XM8500 microfono dinamico XLR",
          queryUS: hosts === "1" ? "Samson Q2U dynamic USB XLR microphone" : "Behringer XM8500 dynamic cardioid microphone",
          capsule: "Dinámica cardioide (ideal para rechazar eco doméstico)",
          gain: "52–58 dB requeridos",
          preamp: "No obligatorio con interfaz moderna (≥ 56 dB)",
        }
      : budget === "pro"
      ? {
          name:
            room === "treated" && hosts === "1"
              ? "Rode NT1 5ª Gen (Condensador XLR/USB-C)"
              : "Shure MV7+ o Rode PodMic USB",
          queryES:
            room === "treated" && hosts === "1"
              ? "Rode NT1 5a generacion microfono estudio"
              : "Shure MV7+ microfono podcast USB XLR",
          queryUS:
            room === "treated" && hosts === "1"
              ? "Rode NT1 5th Generation studio condenser microphone"
              : "Shure MV7+ podcast dynamic microphone",
          capsule:
            room === "treated" && hosts === "1"
              ? "Condensador diafragma grande (4 dBA ruido propio)"
              : "Dinámica cardioide broadcast (rechazo lateral elevado)",
          gain: room === "treated" && hosts === "1" ? "30–38 dB + 48V Phantom" : "55–62 dB limpios",
          preamp: "Integrado por USB-C o directo a Scarlett 4ª Gen",
        }
      : {
          name: "Shure SM7dB (preamp activo integrado) o Electro-Voice RE20",
          queryES: "Shure SM7dB microfono dinamico podcast",
          queryUS: "Shure SM7dB dynamic vocal microphone built-in preamp",
          capsule: "Dinámica broadcast de referencia con blindaje electromagnético",
          gain: "SM7dB incluye +28 dB activos (basta interfaz de 40 dB)",
          preamp: "Integrado en SM7dB (o Cloudlifter CL-1 si usas SM7B clásico)",
        };

  const iface =
    hosts === "1" && budget === "starter" && room !== "mobile"
      ? {
          name: "Conexión directa USB-C (sin interfaz obligatoria al inicio)",
          queryES: "brazo articulado microfono podcast escritorio",
          queryUS: "podcast microphone boom arm desk",
          detail: "Monitoreo directo por jack 3.5 mm del propio micrófono.",
        }
      : hosts === "4"
      ? {
          name: budget === "broadcast" ? "Rodecaster Pro II (4 XLR + 76 dB)" : "Zoom PodTrak P4 (4 XLR portátil)",
          queryES: budget === "broadcast" ? "Rodecaster Pro II consola podcast" : "Zoom PodTrak P4 grabadora podcast",
          queryUS: budget === "broadcast" ? "Rode Rodecaster Pro II podcast console" : "Zoom PodTrak P4 multitrack podcast recorder",
          detail: "4 pistas XLR independientes + 4 salidas de auriculares + mix-minus.",
        }
      : hosts === "2"
      ? {
          name: budget === "broadcast" ? "Rodecaster Duo (2 XLR + Bluetooth)" : "Focusrite Scarlett 2i2 4ª Gen (69 dB)",
          queryES: budget === "broadcast" ? "Rodecaster Duo consola podcast" : "Focusrite Scarlett 2i2 4a generacion",
          queryUS: budget === "broadcast" ? "Rode Rodecaster Duo studio" : "Focusrite Scarlett 2i2 4th Gen",
          detail: "Dos entradas XLR balanceadas independientes para evitar fugas y desfase.",
        }
      : {
          name: "Focusrite Scarlett Solo 4ª Gen o Universal Audio Volt 1",
          queryES: "Focusrite Scarlett Solo 4a generacion interfaz",
          queryUS: "Focusrite Scarlett Solo 4th Gen USB audio interface",
          detail: "Preamplificador ultralimpio (69 dB) + Loopback integrado para llamadas.",
        };

  const extra =
    format === "video"
      ? "Añade cámara Sony ZV-E10 II + capturadora Elgato Cam Link 4K + luz COB 60W con softbox y brazo de perfil bajo."
      : format === "remote"
      ? "Graba pistas locales separadas en WAV 48 kHz mediante Riverside.fm y usa auriculares cerrados Sony MDR-7506."
      : "Usa auriculares cerrados Sony MDR-7506 / ATH-M40x y normaliza tu máster final a -16 LUFS (-1.0 dBTP).";

  return (
    <section id="configurador-estudio" className="py-14 bg-slate-50 border-y border-slate-200">
      <div className="wrap">
        <div className="max-w-2xl mb-8">
          <div className="xrule mb-3" />
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-2">
            Configurador Interactivo de Estudio de Podcast
          </h2>
          <p className="text-slate-600 text-base">
            Ajusta tu número de voces, acústica real y formato para calcular la cadena de señal
            exacta sin gastar dinero en equipos incompatibles.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                1. Número de locutores simultáneos
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["1", "1 Voz (Solo)"],
                    ["2", "2 Voces (Dúo)"],
                    ["4", "3–4 Voces (Mesa)"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setHosts(val)}
                    className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold border transition-all ${
                      hosts === val
                        ? "bg-[#0b111b] text-amber-400 border-[#0b111b] shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                2. Acústica de tu espacio
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["untreated", "Cuarto con eco"],
                    ["treated", "Estudio tratado"],
                    ["mobile", "Calle / Móvil"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setRoom(val)}
                    className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold border transition-all ${
                      room === val
                        ? "bg-[#0b111b] text-amber-400 border-[#0b111b] shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                3. Formato de producción
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["audio", "Solo Audio"],
                    ["remote", "Entrevistas Remotas"],
                    ["video", "Video Podcast 4K"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFormat(val)}
                    className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold border transition-all ${
                      format === val
                        ? "bg-[#0b111b] text-amber-400 border-[#0b111b] shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                4. Nivel de presupuesto
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["starter", "Inicio ($80–$200)"],
                    ["pro", "Intermedio ($300–$750)"],
                    ["broadcast", "Broadcast ($1,000+)"],
                  ] as const
                ).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setBudget(val)}
                    className={`rounded-xl px-3 py-2.5 text-xs sm:text-sm font-bold border transition-all ${
                      budget === val
                        ? "bg-[#0b111b] text-amber-400 border-[#0b111b] shadow-sm"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-amber-400"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-3xl bg-[#0b111b] text-white p-6 sm:p-7 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400">
                Diagnóstico de Cadena de Audio
              </span>
              <span className="text-xs font-mono text-cyan-300">
                {region === "ES" ? "Amazon.es" : "Amazon.com"}
              </span>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase font-bold text-amber-400 mb-1">
                  Micrófono Recomendado
                </div>
                <div className="text-lg font-extrabold text-white mb-1">{mic.name}</div>
                <p className="text-xs text-slate-300">{mic.capsule}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-[11px] font-mono text-cyan-300">
                  <span className="bg-white/5 px-2 py-0.5 rounded">Ganancia: {mic.gain}</span>
                  <span className="bg-white/5 px-2 py-0.5 rounded">{mic.preamp}</span>
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="text-[11px] uppercase font-bold text-cyan-400 mb-1">
                  Interfaz / Consola Multipista
                </div>
                <div className="text-base font-extrabold text-white mb-1">{iface.name}</div>
                <p className="text-xs text-slate-300">{iface.detail}</p>
              </div>

              <div className="rounded-2xl bg-amber-500/10 border border-amber-400/30 p-4 text-xs text-amber-100 leading-relaxed">
                <strong className="text-amber-300">Consejo de estudio: </strong>
                {extra}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={buildAmazonUrl({ queryES: mic.queryES, queryUS: mic.queryUS }, region)}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="btn btn-amber shine !py-2.5 !px-4 text-xs sm:text-sm"
              >
                Ver micrófono en Amazon →
              </a>
              <a
                href={buildAmazonUrl({ queryES: iface.queryES, queryUS: iface.queryUS }, region)}
                target="_blank"
                rel="nofollow sponsored noopener noreferrer"
                className="btn btn-glass !py-2.5 !px-4 text-xs sm:text-sm"
              >
                Ver interfaz / accesorio
              </a>
              <Link
                href="/microfonos/"
                className="btn btn-glass !py-2.5 !px-4 text-xs sm:text-sm"
              >
                Explorar guías
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
