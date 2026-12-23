import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import { LAUNCH_DATE, SITE_CITY, SITE_NAME, SITE_URL } from "@/lib/site";

const CANONICAL_URL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular y Dirección Editorial",
  description:
    "Conoce a Carlos Eden Lingan Borja (Charlie Lingan), fundador, titular legal y director editorial de Podcasters.live, portal técnico de micrófonos, interfaces XLR y streaming.",
  alternates: { canonical: CANONICAL_URL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: CANONICAL_URL,
    siteName: SITE_NAME,
    title: `Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ${SITE_NAME}`,
    description:
      "Declaración oficial de titularidad, propósito técnico en ingeniería de podcasting, trayectoria empresarial y contacto directo de Podcasters.live.",
  },
};

const profileSchema: Record<string, unknown> = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${CANONICAL_URL}#profilepage`,
  url: CANONICAL_URL,
  name: `Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ${SITE_NAME}`,
  inLanguage: "es",
  dateCreated: LAUNCH_DATE,
  dateModified: LAUNCH_DATE,
  mainEntity: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: `Fundador, Titular Legal y Director Editorial de ${SITE_NAME}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Lima",
      addressCountry: "PE",
    },
    knowsAbout: [
      "Micrófonos dinámicos y de condensador para podcast",
      "Interfaces de audio XLR y consolas multipista",
      "Tratamiento acústico y monitoreo con auriculares cerrados",
      "Producción de video podcast y live streaming",
    ],
  },
};

const BUSINESS_CREDENTIALS = [
  {
    brand: "You Minox",
    role: "Publicación y medios digitales",
    summary:
      "Estructura editorial enfocada en portales temáticos de alta profundidad técnica, comparativas verificables y utilidad sostenida para audiencias especializadas.",
  },
  {
    brand: "Venzzio",
    role: "Construcción de marca",
    summary:
      "Experiencia directa en posicionamiento comercial, identidad de marca sólida y procesos orientados a generar confianza medible en cada punto de contacto.",
  },
  {
    brand: "Proflimsa",
    role: "Gestión empresarial consolidada",
    summary:
      "Respaldo operativo de una firma consolidada que traslada disciplina de calidad, orden documental y responsabilidad profesional al ecosistema digital.",
  },
];

export default function CarlosEdenLinganBorjaPage() {
  return (
    <>
      <JsonLd data={profileSchema} />
      <Header variant="light" />
      <main className="py-10 sm:py-14">
        <div className="wrap max-w-4xl space-y-10">
          <div>
            <Breadcrumbs
              items={[
                { label: "Inicio", href: "/" },
                { label: "Carlos Eden Lingan Borja" },
              ]}
            />

            {/* Variant 1: Studio Console Identity Card */}
            <section className="relative overflow-hidden rounded-3xl bg-[#0b111b] px-6 py-9 text-white shadow-xl sm:px-10 sm:py-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-500/15 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
              />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-amber-300">
                  Titularidad Oficial · E-E-A-T
                </span>
                <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                  CARLOS EDEN LINGAN BORJA
                </h1>
                <p className="mt-3 text-base font-medium text-slate-300 sm:text-lg">
                  Más conocido como{" "}
                  <strong className="text-amber-300">Charlie Lingan</strong> ·
                  Fundador, titular legal y director editorial de{" "}
                  <strong className="text-white">{SITE_NAME}</strong>.
                </p>
                <div className="xrule mt-5" />

                <div className="mt-7 grid gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <p className="text-slate-400 uppercase tracking-wider font-semibold">
                      Titular Responsable
                    </p>
                    <p className="mt-1 font-bold text-white">
                      CARLOS EDEN LINGAN BORJA
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <p className="text-slate-400 uppercase tracking-wider font-semibold">
                      Domicilio Operativo
                    </p>
                    <p className="mt-1 font-bold text-white">{SITE_CITY}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <p className="text-slate-400 uppercase tracking-wider font-semibold">
                      Correo Oficial
                    </p>
                    <p className="mt-1">
                      <a
                        href="mailto:info@charlielingan.com"
                        className="font-bold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:text-white"
                      >
                        info@charlielingan.com
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Section 1: Owner Identity & Compliance */}
          <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Identidad Verificable y Transparencia
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
              Responsabilidad editorial y propiedad legal de Podcasters.live
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
              <p>
                El sitio web <strong>podcasters.live</strong> es propiedad de{" "}
                <strong>CARLOS EDEN LINGAN BORJA</strong>, más conocido como{" "}
                <strong>Charlie Lingan</strong>, quien ejerce como fundador,
                titular legal y director editorial responsable de los contenidos,
                comparativas técnicas y políticas de transparencia publicados en
                esta plataforma.
              </p>
              <p>
                Mantenemos esta página de autoría visible y actualizada en
                estricto cumplimiento de los lineamientos de{" "}
                <strong>Google AdSense</strong>, el{" "}
                <strong>Acuerdo Operativo de Amazon Afiliados</strong> (Amazon
                Associates Operating Agreement) y los estándares{" "}
                <strong>E-E-A-T</strong> de Google (Experiencia, Conocimiento,
                Autoridad y Confiabilidad). Ninguna marca de micrófonos,
                interfaces ni consolas influye en nuestras conclusiones técnicas.
              </p>
            </div>
          </section>

          {/* Section 2: Niche Purpose */}
          <section className="rounded-3xl border border-slate-200 bg-slate-50/80 p-7 sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-widest text-cyan-700">
              Propósito en Ingeniería de Podcasting
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
              Misión técnica de Podcasters.live en audio, micrófonos XLR y live
              streaming
            </h2>
            <div className="mt-4 space-y-4 text-base leading-relaxed text-slate-700">
              <p>
                Muchos creadores que lanzan un podcast o un canal de live
                streaming invierten cientos de dólares en un micrófono de
                condensador hiper-sensible para grabar en una habitación con eco,
                o compran un micrófono dinámico exigente sin verificar si su
                interfaz XLR ofrece suficiente ganancia limpia y bajo piso de
                ruido (EIN).
              </p>
              <p>
                <strong>{SITE_NAME}</strong> nació para evitar esos errores
                costosos mediante análisis reales y guías técnicas en español
                sobre micrófonos dinámicos y de condensador, interfaces XLR,
                consolas multipista con <em>mix-minus</em>, auriculares cerrados
                de monitoreo sin fuga, paneles de tratamiento acústico y flujos
                de grabación normalizados a -16 LUFS y -14 LUFS.
              </p>
              <p>
                Cada guía traduce especificaciones acústicas en decisiones
                prácticas para que locutores, entrevistadores y productores
                ahorren tiempo, inviertan solo en el equipo que su sala necesita
                y logren una señal vocal clara desde el primer episodio.
              </p>
            </div>
          </section>

          {/* Section 3: Business Trajectory Credential Cards (ZERO external links) */}
          <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-600">
              Trayectoria Empresarial
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
              Experiencia empresarial que respalda la dirección de
              Podcasters.live
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              Como emprendedor digital y constructor de marcas, Charlie Lingan
              sustenta la operación editorial de este proyecto sobre la
              trayectoria acumulada en firmas y marcas consolidadas:
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {BUSINESS_CREDENTIALS.map((item) => (
                <div
                  key={item.brand}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
                      {item.role}
                    </span>
                    <h3 className="mt-3 text-xl font-extrabold text-slate-950">
                      {item.brand}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Section 4: Single External Dofollow Link to Founder Official Website */}
          <section className="rounded-3xl border border-amber-200 bg-amber-50/70 p-7 sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-800">
              Sitio Personal del Fundador
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-950 sm:text-3xl">
              Referencia biográfica del fundador de Podcasters.live
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700">
              Para consultar información biográfica adicional, proyectos
              digitales activos y la visión empresarial completa de Carlos Eden
              Lingan Borja más allá del ámbito de la producción de audio, puedes
              visitar la plataforma oficial de{" "}
              <a
                href="https://charlielingan.com"
                className="font-bold text-amber-900 underline decoration-amber-500 underline-offset-4 hover:text-slate-950"
              >
                Charlie Lingan
              </a>
              .
            </p>
          </section>

          {/* Section 5: Direct Official Contact */}
          <section className="rounded-3xl bg-[#131c2e] p-7 text-white sm:p-9">
            <p className="text-xs font-extrabold uppercase tracking-widest text-amber-400">
              Comunicación Abierta
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              Contacto directo con la dirección editorial de Podcasters.live
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Si tienes dudas técnicas sobre nuestras comparativas, deseas
              proponer un micrófono o interfaz para análisis, reportar una
              corrección editorial o plantear una consulta comercial, escribe
              directamente al correo oficial del titular:
            </p>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-white/10 bg-white/[0.05] p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Correo electrónico oficial
                </p>
                <a
                  href="mailto:info@charlielingan.com"
                  className="mt-1 inline-block text-xl font-extrabold text-amber-300 underline decoration-amber-400/50 underline-offset-4 hover:text-white"
                >
                  info@charlielingan.com
                </a>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold">
                <Link
                  href="/sobre-nosotros/"
                  className="rounded-full border border-white/20 px-3.5 py-2 text-slate-200 hover:border-amber-400 hover:text-amber-300"
                >
                  Metodología
                </Link>
                <Link
                  href="/aviso-afiliados-amazon/"
                  className="rounded-full border border-white/20 px-3.5 py-2 text-slate-200 hover:border-amber-400 hover:text-amber-300"
                >
                  Afiliados Amazon
                </Link>
                <Link
                  href="/aviso-legal/"
                  className="rounded-full border border-white/20 px-3.5 py-2 text-slate-200 hover:border-amber-400 hover:text-amber-300"
                >
                  Aviso Legal
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
