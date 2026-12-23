import Link from "next/link";
import { SITE_CITY, SITE_EMAIL, SITE_NAME } from "@/lib/site";

const SILO_LINKS = [
  { href: "/microfonos/", label: "Micrófonos para Podcast" },
  { href: "/interfaces-y-consolas/", label: "Interfaces y Consolas XLR" },
  { href: "/resenas/", label: "Reseñas y Comparativas" },
  { href: "/accesorios/", label: "Brazos, Preamps y Accesorios" },
  { href: "/auriculares-y-monitoreo/", label: "Auriculares Cerrados" },
  { href: "/acustica-y-estudio/", label: "Tratamiento Acústico" },
  { href: "/video-podcast-streaming/", label: "Video Podcast y Streaming" },
  { href: "/configuracion/", label: "Software, DAWs y -16 LUFS" },
  { href: "/trucos/", label: "Técnica Vocal y Grabación" },
  { href: "/guia/", label: "Guías, RSS y Monetización" },
];

const LEGAL_LINKS = [
  { href: "/carlos-eden-lingan-borja/", label: "Titular del Sitio" },
  { href: "/sobre-nosotros/", label: "Sobre Nosotros y Metodología" },
  { href: "/contacto/", label: "Contacto" },
  { href: "/aviso-afiliados-amazon/", label: "Aviso de Afiliados de Amazon" },
  { href: "/aviso-legal/", label: "Aviso Legal" },
  { href: "/politica-privacidad/", label: "Política de Privacidad" },
  { href: "/politica-de-cookies/", label: "Política de Cookies" },
  { href: "/terminos-y-condiciones/", label: "Términos y Condiciones" },
];

export default function Footer() {
  return (
    <footer className="bg-[#0b111b] text-slate-300 border-t border-white/10 mt-16">
      <div className="wrap py-12 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-4 space-y-4">
          <Link href="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-red-500 text-[#0b111b] font-black">
              🎙️
            </span>
            <span className="font-extrabold text-lg tracking-tight">{SITE_NAME}</span>
          </Link>
          <p className="text-sm text-slate-400 leading-relaxed">
            Publicación técnica especializada en micrófonos de podcasting, interfaces XLR, consolas
            multipista, acústica doméstica y producción de audio y video streaming en español.
          </p>
          <p className="text-xs text-slate-400 leading-relaxed border-l-2 border-amber-500/60 pl-3">
            En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que
            cumplen los requisitos aplicables sin coste extra para el comprador.
          </p>
        </div>

        <div className="md:col-span-5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-3">
            Silos Técnicos de Estudio
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-sm">
            {SILO_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-amber-300 transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 mb-3">
            Transparencia y Legal
          </h3>
          <ul className="space-y-2 text-sm">
            {LEGAL_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-amber-300 transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="wrap py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {SITE_NAME} — Esta web es Propiedad de{" "}
            <Link
              href="/carlos-eden-lingan-borja/"
              className="font-semibold text-white underline decoration-amber-400/60 underline-offset-2 hover:text-amber-300"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            . ({SITE_CITY}) ·{" "}
            <a href={`mailto:${SITE_EMAIL}`} className="underline hover:text-amber-300">
              {SITE_EMAIL}
            </a>
          </p>
          <p>Ingeniería de audio editorial · Sin reseñas inventadas</p>
        </div>
      </div>
    </footer>
  );
}
