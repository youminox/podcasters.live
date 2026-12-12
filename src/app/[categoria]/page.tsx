import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import { getCategories, getCategory, getCategoryPageItems } from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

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
  return {
    title: `${cat.name} — Guías Técnicas y Comparativas`,
    description: cat.intro,
    alternates: { canonical: `${SITE_URL}/${cat.slug}/` },
    openGraph: {
      title: `${cat.name} | ${SITE_NAME}`,
      description: cat.intro,
      url: `${SITE_URL}/${cat.slug}/`,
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

  return (
    <>
      <Header variant="light" />
      <main className="py-10">
        <div className="wrap">
          <Breadcrumbs items={[{ label: "Inicio", href: "/" }, { label: cat.name }]} />

          <header className="rounded-3xl bg-[#0b111b] text-white p-7 sm:p-10 mb-10 border border-slate-800">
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
