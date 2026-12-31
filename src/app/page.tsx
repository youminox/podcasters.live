import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReadingProgress from "@/components/ReadingProgress";
import ArticleCard from "@/components/ArticleCard";
import SplitHeading from "@/components/SplitHeading";
import { JsonLd } from "@/components/Breadcrumbs";
import Hero from "@/components/home/Hero";
import PodcastSetupConfigurator from "@/components/home/PodcastSetupConfigurator";
import SignalChainOrbit from "@/components/home/SignalChainOrbit";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import { DEFAULT_PODCAST_CATALOG } from "@/lib/amazon";
import type { ArticleProduct } from "@/lib/content";
import {
  getCategories,
  getFeaturedVisualArticles,
  getPublishedArticles,
  getPublishedByCategory,
} from "@/lib/content";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

const HOME_TITLE = `${SITE_NAME} — Mejores Micrófonos para Podcast, Interfaces y Estudios`;
const HOME_DESC =
  "Guías técnicas y comparativas reales de micrófonos dinámicos y de condensador XLR/USB-C, interfaces de audio, consolas Rodecaster, acústica y video podcast.";
const HOME_OG_IMAGE = `${SITE_URL}${DEFAULT_OG_IMAGE}`;

export const metadata: Metadata = {
  title: { absolute: HOME_TITLE },
  description: HOME_DESC,
  alternates: { canonical: `${SITE_URL}/` },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    title: HOME_TITLE,
    description: HOME_DESC,
    images: [{ url: HOME_OG_IMAGE, width: 1200, height: 675, alt: HOME_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESC,
    images: [HOME_OG_IMAGE],
  },
};

const MARQUEE_1 = [
  "Micrófonos Dinámicos XLR/USB-C",
  "Ganancia Limpia 60–76 dB",
  "Normalización -16 LUFS",
  "Rechazo de Eco Off-Axis",
  "Interfaces 24-bit / 48 kHz",
  "Auriculares Cerrados Sin Fuga",
  "Preamplificadores In-Line",
  "Video Podcast 4K Multicámara",
];

const MARQUEE_2 = [
  "Shure SM7dB & MV7+",
  "Rode PodMic USB & Rodecaster",
  "Focusrite Scarlett 4ª Gen",
  "Zoom PodTrak P4/P8",
  "Sony MDR-7506 & DT 770 Pro",
  "Tratamiento Acústico RT60",
  "OBS Studio & Riverside.fm",
  "Cero Estrellas Inventadas",
];

const HOME_FAQS = [
  {
    q: "¿Es mejor un micrófono dinámico o de condensador para grabar podcast en casa?",
    a: "Si grabas en una habitación doméstica sin tratamiento acústico profesional, elige siempre un micrófono dinámico cardioide (como Shure MV7+, Rode PodMic USB o Samson Q2U) a 6–10 cm de la boca. Los de condensador capturan más detalle agudo, pero también amplifican eco, ventiladores y ruido exterior.",
  },
  {
    q: "¿Cuándo necesito una interfaz de audio XLR o consola multipista?",
    a: "Necesitas una interfaz XLR (Focusrite Scarlett 2i2, MOTU M2) o una consola (Rodecaster Duo/Pro II, Zoom PodTrak P4) cuando grabas con dos o más micrófonos presenciales, buscas escalabilidad profesional o quieres monitoreo directo sin latencia y preamplificadores silenciosos.",
  },
  {
    q: "¿Todos los micrófonos dinámicos XLR necesitan Cloudlifter o FetHead?",
    a: "No. Solo necesitas un preamplificador in-line (+25/+28 dB) cuando combinas un micrófono de muy baja sensibilidad (como el Shure SM7B clásico de -59 dBV) con una interfaz económica que ofrece menos de 55 dB de ganancia limpia. Interfaces modernas como Scarlett 4ª Gen (69 dB) o Rodecaster (76 dB) ya lo mueven sin accesorios extra.",
  },
  {
    q: "¿A qué nivel de volumen LUFS debo exportar un podcast para Spotify y YouTube?",
    a: "Exporta el máster estéreo a -16 LUFS integrados (o -19 LUFS en pista mono) con techo True Peak de -1.0 dBTP para Spotify y Apple Podcasts. Para episodios en formato video podcast en YouTube, apunta a -14 LUFS integrados.",
  },
];

const HOME_SHOWCASE_PRODUCTS: ArticleProduct[] = [
  DEFAULT_PODCAST_CATALOG.SHURE_MV7_PLUS,
  DEFAULT_PODCAST_CATALOG.RODE_PODMIC_USB,
  DEFAULT_PODCAST_CATALOG.SCARLETT_2I2_GEN4,
].map((item) => ({
  name: item.title,
  badge: item.badge,
  summary: item.subtitle,
  idealFor: item.features[0],
  queryES: item.queryES,
  queryUS: item.queryUS,
  asinES: item.asinES,
  asinUS: item.asinUS,
}));

export default function HomePage() {
  const categories = getCategories();
  const published = getPublishedArticles();
  const allVisualGuides = getFeaturedVisualArticles();
  const featuredVisuals = allVisualGuides.slice(0, 8);
  const catMap = new Map(categories.map((c) => [c.slug, c.name]));

  // Latest active guides (mixing high-value WP boosted + Day-1 new articles)
  const latest = published
    .filter((a) => !featuredVisuals.some((v) => v.path === a.path))
    .slice(0, 9);

  return (
    <>
      <ReadingProgress />
      <Header variant="dark" />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${SITE_URL}/#website`,
              url: `${SITE_URL}/`,
              name: SITE_NAME,
              inLanguage: "es",
            },
            {
              "@type": "Organization",
              "@id": `${SITE_URL}/#organization`,
              name: SITE_NAME,
              url: `${SITE_URL}/`,
            },
            {
              "@type": "FAQPage",
              mainEntity: HOME_FAQS.map((f) => ({
                "@type": "Question",
                name: f.q,
                acceptedAnswer: { "@type": "Answer", text: f.a },
              })),
            },
          ],
        }}
      />

      <main>
        <Hero activeCount={published.length} visualCount={allVisualGuides.length} />

        {/* Dual acoustic standards marquee (prunex1.com effect at 60fps) */}
        <div className="border-b border-slate-200 bg-white py-4 space-y-2.5 overflow-hidden">
          <div className="marquee">
            <div className="marquee-track">
              {[...MARQUEE_1, ...MARQUEE_1].map((t, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-xs font-extrabold text-slate-800 whitespace-nowrap"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {t}
                </span>
              ))}
            </div>
          </div>
          <div className="marquee">
            <div className="marquee-track rev">
              {[...MARQUEE_2, ...MARQUEE_2].map((t, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200/70 px-4 py-1.5 text-xs font-bold text-amber-950 whitespace-nowrap"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* MANDATORY HOME VISUAL GALLERY: strictly verified generated .webp photos (< 100 KB) */}
        {featuredVisuals.length > 0 && (
          <section id="galeria-destacada" className="py-14 bg-white">
            <div className="wrap">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                <div className="max-w-2xl">
                  <div className="xrule mb-3" />
                  <SplitHeading as="h2" className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-2">
                    Comparativas Insignia de Equipamiento de Estudio
                  </SplitHeading>
                  <p className="text-slate-600">
                    Selección destacada de nuestras {allVisualGuides.length} guías visuales de compra
                    con tablas técnicas, mediciones de ganancia y alternativas verificadas en Amazon España y USA.
                  </p>
                </div>
                <Link
                  href="/microfonos/"
                  className="text-sm font-extrabold text-amber-700 hover:text-slate-950 shrink-0"
                >
                  Ver las {allVisualGuides.length} comparativas con análisis →
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {featuredVisuals.map((art) => (
                  <ArticleCard
                    key={art.path}
                    article={art}
                    categoryName={catMap.get(art.displayCategory || art.category)}
                    showPhoto={true}
                  />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Interactive Podcast Studio Configurator */}
        <PodcastSetupConfigurator />

        {/* Live Amazon ES Showcase — Top 3 Studio Gear Picks */}
        <section className="py-8 bg-white">
          <div className="wrap">
            <AmazonAffiliateBox
              variant="showcase"
              columns={3}
              compact={true}
              heading="Top 3 Equipos de Podcast Estrella en Amazon"
              products={HOME_SHOWCASE_PRODUCTS}
            />
          </div>
        </section>

        {/* Interactive 6-Node Signal Chain Orbit */}
        <SignalChainOrbit />

        {/* 10 Strategic Silos Directory (<= 1 click from Home) */}
        <section className="py-14 bg-slate-50 border-y border-slate-200">
          <div className="wrap">
            <div className="max-w-2xl mb-8">
              <div className="xrule mb-3" />
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-950 mb-2">
                Explora los 10 Silos de Ingeniería y Podcasting
              </h2>
              <p className="text-slate-600">
                Arquitectura limpia sin canibalización: cada categoría agrupa comparativas de
                hardware, guías de configuración y acústica práctica.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {categories.map((cat) => {
                const count = getPublishedByCategory(cat.slug).length;
                return (
                  <Link
                    key={cat.slug}
                    href={`/${cat.slug}/`}
                    data-reveal=""
                    className="group rounded-2xl bg-white border border-slate-200 hover:border-amber-400 p-5 flex flex-col justify-between gap-3 hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                          Silo {String(cat.order).padStart(2, "0")}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {count} guías
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-950 group-hover:text-amber-700 mb-1.5">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">
                        {cat.intro}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-slate-900 group-hover:text-amber-700">
                      Entrar al Hub →
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Recent Active Guides */}
        <section className="py-14 bg-white">
          <div className="wrap">
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <div className="xrule mb-3" />
                <h2 className="text-3xl font-extrabold text-slate-950">
                  Últimos Análisis y Guías Técnicas Publicadas
                </h2>
              </div>
              <Link href="/guia/" className="text-sm font-extrabold text-amber-700 hover:underline">
                Explorar archivo →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {latest.map((art) => (
                <ArticleCard
                  key={art.path}
                  article={art}
                  categoryName={catMap.get(art.displayCategory || art.category)}
                  showPhoto={Boolean(art.image)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Home FAQs */}
        <section className="py-12 bg-slate-50 border-t border-slate-200">
          <div className="wrap max-w-4xl">
            <div className="xrule mb-3" />
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mb-6">
              Preguntas Frecuentes sobre Equipamiento de Podcast
            </h2>
            <div className="space-y-3">
              {HOME_FAQS.map((f, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 open:border-amber-400"
                >
                  <summary className="cursor-pointer list-none font-extrabold text-slate-950 flex items-center justify-between gap-4">
                    <span>{f.q}</span>
                    <span className="text-amber-600 text-lg group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-sm text-slate-700 leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
