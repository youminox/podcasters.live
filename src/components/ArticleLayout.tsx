import Image from "next/image";
import Link from "next/link";
import type { ArticleDoc, ArticleIndexEntry, Category } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReadingProgress from "@/components/ReadingProgress";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import AdSlot from "@/components/AdSlot";
import ArticleCard from "@/components/ArticleCard";
import OpenChatButton from "@/components/OpenChatButton";

export default function ArticleLayout({
  article,
  category,
  related,
}: {
  article: ArticleDoc;
  category: Category;
  related: ArticleIndexEntry[];
}) {
  const canonical = `${SITE_URL}${article.path}`;
  const hasImage = Boolean(article.image?.src);

  const articleLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.metaDescription,
    inLanguage: "es",
    mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
    datePublished: article.datePublished,
    dateModified: article.dateModified,
    author: {
      "@type": "Organization",
      name: `Equipo de Ingeniería de Audio — ${SITE_NAME}`,
      url: `${SITE_URL}/sobre-nosotros/`,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
    ...(hasImage && article.image ? { image: [`${SITE_URL}${article.image.src}`] } : {}),
  };

  const itemListLd =
    article.type === "transactional" && article.products && article.products.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: article.title,
          itemListElement: article.products.map((p, idx) => ({
            "@type": "ListItem",
            position: idx + 1,
            name: p.name,
            description: p.idealFor || p.summary || article.metaDescription,
          })),
        }
      : null;

  const faqLd =
    article.faqs && article.faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: article.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }
      : null;

  return (
    <>
      <ReadingProgress />
      <Header variant="light" />
      <JsonLd data={articleLd} />
      {itemListLd && <JsonLd data={itemListLd} />}
      {faqLd && <JsonLd data={faqLd} />}

      <main className="py-8 sm:py-10">
        <div className="wrap max-w-4xl">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: category.name, href: `/${category.slug}/` },
              { label: article.title },
            ]}
          />

          {/* Header Variant A (With verified .webp photo) vs Variant B (Editorial Typographic without empty image boxes) */}
          {hasImage && article.image ? (
            <header className="mb-8">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-3">
                <Link
                  href={`/${category.slug}/`}
                  className="rounded-full bg-amber-100 text-amber-900 px-3 py-1 hover:bg-amber-200 transition-colors"
                >
                  {category.name}
                </Link>
                <span className="rounded-full bg-slate-900 text-amber-400 px-3 py-1">
                  {article.type === "transactional" ? "Comparativa y Análisis" : "Guía de Audio"}
                </span>
                <span className="text-slate-500">
                  Actualizado: {article.dateModified} · {article.readingMinutes} min lectura
                </span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-950 leading-[1.1] mb-5">
                {article.title}
              </h1>

              <figure className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-950 shadow-md">
                <Image
                  src={article.image.src}
                  alt={article.image.alt || article.title}
                  width={article.image.width || 1200}
                  height={article.image.height || 675}
                  priority
                  sizes="(max-width: 900px) 100vw, 896px"
                  className="w-full h-auto aspect-[16/9] object-cover"
                />
              </figure>
            </header>
          ) : (
            <header className="mb-8 rounded-3xl bg-[#0b111b] text-white p-6 sm:p-9 border border-slate-800 relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-amber-500/15 blur-3xl pointer-events-none"
              />
              <div className="relative z-10">
                <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider mb-4">
                  <Link
                    href={`/${category.slug}/`}
                    className="rounded-full bg-amber-400 text-[#0b111b] px-3 py-1 hover:bg-amber-300 transition-colors"
                  >
                    {category.name}
                  </Link>
                  <span className="rounded-full bg-white/10 text-cyan-300 px-3 py-1 border border-white/10">
                    {article.type === "transactional" ? "Guía de Compra Técnica" : "Ingeniería de Sonido"}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-[1.12] mb-4">
                  {article.title}
                </h1>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 pt-3 border-t border-white/10">
                  <span>🎙️ Equipo de Ingeniería de Audio · {SITE_NAME}</span>
                  <span>📅 Publicado: {article.datePublished}</span>
                  <span>⏱️ {article.readingMinutes} min · {article.words} palabras</span>
                  <span>🎚️ Estándar 24-bit / 48 kHz · -16 LUFS</span>
                </div>
              </div>
            </header>
          )}

          {/* Direct Featured-Snippet Quick Answer & Key Takeaways */}
          <section className="rounded-2xl bg-slate-50 border border-slate-200 p-5 sm:p-6 mb-7">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 mb-2">
              <span className="inline-block h-2 w-2 rounded-full bg-red-500" />
              <span>Veredicto Rápido de Ingeniería</span>
            </div>
            <p className="text-slate-800 text-base leading-relaxed font-medium">
              {article.quickAnswer}
            </p>
            {article.keyPoints && article.keyPoints.length > 0 && (
              <ul className="mt-4 pt-4 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                {article.keyPoints.map((kp, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-600 font-black mt-0.5">✓</span>
                    <span>{kp}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Table of Contents */}
          {article.toc && article.toc.length >= 2 && (
            <nav
              aria-label="Tabla de contenidos"
              className="rounded-2xl border border-slate-200 bg-white p-5 mb-7"
            >
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
                Índice de Contenidos
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
                {article.toc.map((item, idx) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-slate-700 hover:text-amber-700 font-medium inline-flex items-baseline gap-2"
                    >
                      <span className="text-xs font-bold text-amber-600">{idx + 1}.</span>
                      <span>{item.text}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {/* Top Scannable Technical Comparison Table */}
          {article.comparison && article.comparison.rows.length > 0 && (
            <section className="mb-8">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-950 mb-3">
                Tabla Comparativa Técnica
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <thead>
                    <tr className="bg-[#0b111b] text-white">
                      {article.comparison.columns.map((col, idx) => (
                        <th key={idx} className="px-4 py-3 font-bold whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {article.comparison.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className={rIdx % 2 === 0 ? "bg-white" : "bg-slate-50"}
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-4 py-3 border-t border-slate-200 ${
                              cIdx === 0 ? "font-bold text-slate-950" : "text-slate-700"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* High-viewability In-Article AdSense Slot 1 (real numeric slot 5970091293, lazy-pushed) */}
          <AdSlot variant="in-article" className="my-6" />

          {/* Main Rich HTML Body */}
          <div
            className="article-prose"
            dangerouslySetInnerHTML={{ __html: article.html }}
          />

          {/* Geolocated Amazon Affiliate Recommendations */}
          {article.products && article.products.length > 0 && (
            <AmazonAffiliateBox
              products={article.products}
              heading={
                article.type === "transactional"
                  ? "Modelos analizados y enlaces directos en Amazon"
                  : "Equipamiento de audio relacionado en Amazon"
              }
              compact={article.type === "informational"}
              variant={article.type === "transactional" ? "verdict" : "default"}
            />
          )}

          {/* Interactive Advisor CTA */}
          <div className="my-8 rounded-2xl bg-[#0b111b] text-white p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-white mb-1">
                ¿Dudas con la compatibilidad de tu estudio o interfaz?
              </h3>
              <p className="text-sm text-slate-300">
                Nuestro Asesor de Ingeniería de Audio IA calcula tu ganancia en dB y te recomienda la
                configuración exacta para tu habitación.
              </p>
            </div>
            <OpenChatButton label="Preguntar al Asesor IA" className="btn btn-amber shine shrink-0 text-sm" />
          </div>

          {/* High-viewability In-Article AdSense Slot 2 (separated from Amazon cards by Advisor CTA) */}
          <AdSlot variant="in-article" className="my-6" />

          {/* Expandable FAQs */}
          {article.faqs && article.faqs.length > 0 && (
            <section className="my-10">
              <h2 className="text-2xl font-extrabold text-slate-950 mb-4">
                Preguntas Frecuentes
              </h2>
              <div className="space-y-3">
                {article.faqs.map((faq, idx) => (
                  <details
                    key={idx}
                    open={idx === 0}
                    className="group rounded-xl border border-slate-200 bg-white p-4 open:border-amber-400"
                  >
                    <summary className="cursor-pointer list-none font-bold text-slate-950 flex items-center justify-between gap-3">
                      <span>{faq.q}</span>
                      <span className="text-amber-600 font-black group-open:rotate-45 transition-transform">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-sm text-slate-700 leading-relaxed">{faq.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* E-E-A-T Editorial Transparency & Author Box */}
          <aside className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 flex flex-col sm:flex-row gap-4 items-start">
            <div className="h-12 w-12 rounded-2xl bg-[#0b111b] text-amber-400 flex items-center justify-center font-black text-xl shrink-0">
              🎚️
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="font-extrabold text-slate-950">
                Equipo Editorial de Ingeniería de Audio — {SITE_NAME}
              </div>
              <p className="text-slate-600 leading-relaxed">
                Cada análisis y guía técnica se redacta verificando hojas de especificaciones reales
                (sensibilidad en dBV, impedancia, EIN de preamplificadores, patrón polar y respuesta
                en frecuencia), sin reseñas inventadas ni puntuaciones manipuladas.
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs font-bold">
                <Link href="/sobre-nosotros/" className="text-amber-700 underline">
                  Nuestra metodología técnica →
                </Link>
                <Link href="/aviso-afiliados-amazon/" className="text-slate-600 underline">
                  Transparencia de afiliados
                </Link>
              </div>
            </div>
          </aside>

          {/* Temporally Safe Related Articles */}
          {related.length > 0 && (
            <section className="mt-12 pt-8 border-t border-slate-200">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-2xl font-extrabold text-slate-950">
                  Continúa explorando {category.name}
                </h2>
                <Link
                  href={`/${category.slug}/`}
                  className="text-sm font-bold text-amber-700 hover:underline"
                >
                  Ver todo el silo →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {related.slice(0, 6).map((item) => (
                  <ArticleCard
                    key={item.path}
                    article={item}
                    categoryName={category.name}
                    showPhoto={Boolean(item.image)}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
