import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs, { JsonLd } from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import AmazonAffiliateBox from "@/components/AmazonAffiliateBox";
import AdSlot from "@/components/AdSlot";
import { getCategories, getCategory, getCategoryPageItems } from "@/lib/content";
import { CATEGORY_TOP_PICKS } from "@/lib/category-picks";
import { CATEGORY_OG_IMAGES, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getCategories().map((c) => ({ categoria: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string }>;
}): Promise<Metadata> {
  const { categoria } = await params;
  const cat = getCategory(categoria);
  if (!cat) return {};
  const ogImg = `${SITE_URL}${CATEGORY_OG_IMAGES[cat.slug] || DEFAULT_OG_IMAGE}`;
  return {
    title: `${cat.name} — Guías Técnicas y Comparativas`,
    description: cat.intro,
    alternates: { canonical: `${SITE_URL}/${cat.slug}/` },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      title: `${cat.name} | ${SITE_NAME}`,
      description: cat.intro,
      url: `${SITE_URL}/${cat.slug}/`,
      images: [{ url: ogImg, width: 1200, height: 675, alt: cat.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cat.name} | ${SITE_NAME}`,
      description: cat.intro,
      images: [ogImg],
    },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ categoria: string }>;
}) {
  const { categoria } = await params;
  const cat = getCategory(categoria);
  if (!cat) notFound();

  const { items, total, totalPages, currentPage } = getCategoryPageItems(cat.slug, 1);
  const picks = CATEGORY_TOP_PICKS[cat.slug] || [];
  const canonical = `${SITE_URL}/${cat.slug}/`;

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: cat.name,
    description: cat.intro,
    url: canonical,
    inLanguage: "es",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: total,
      itemListElement: items.map((art, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${SITE_URL}${art.path}`,
        name: art.title,
      })),
    },
  };

  return (
    <>
      <Header variant="light" />
      <JsonLd data={collectionLd} />
      <main className="py-10">
        <div className="wrap">
          <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: cat.name }]} />

          <header className="rounded-3xl bg-[#0b111b] text-white p-7 sm:p-10 mb-8 border border-slate-800">
            <span className="inline-block rounded-full bg-amber-400 text-[#0b111b] px-3 py-1 text-xs font-extrabold uppercase tracking-wider mb-3">
              Silo {String(cat.order).padStart(2, "0")} · {total} artículos activos
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-3">
              {cat.name}
            </h1>
            <p className="text-slate-300 max-w-3xl text-base sm:text-lg leading-relaxed">
              {cat.intro}
            </p>
          </header>

          {picks.length > 0 && (
            <AmazonAffiliateBox
              products={picks}
              heading={`Top 3 Equipos Recomendados en ${cat.name}`}
              compact={true}
              columns={3}
            />
          )}

          <AdSlot variant="display" className="my-6" />

          <h2 className="text-2xl font-extrabold text-slate-950 mb-5">
            Guías Técnicas y Comparativas de {cat.name}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((art) => (
              <ArticleCard
                key={art.path}
                article={art}
                categoryName={cat.name}
                showPhoto={Boolean(art.image)}
              />
            ))}
          </div>

          <Pagination baseSlug={cat.slug} currentPage={currentPage} totalPages={totalPages} />
        </div>
      </main>
      <Footer />
    </>
  );
}
