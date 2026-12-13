import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ArticleCard from "@/components/ArticleCard";
import Pagination from "@/components/Pagination";
import { getCategory, getCategoryPageItems } from "@/lib/content";
import { CATEGORY_OG_IMAGES, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}): Promise<Metadata> {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  const num = parseInt(page, 10);
  if (!cat || Number.isNaN(num) || num < 2) return {};
  const ogImg = `${SITE_URL}${CATEGORY_OG_IMAGES[cat.slug] || DEFAULT_OG_IMAGE}`;
  const title = `${cat.name} — Página ${num}`;
  const description = `${cat.intro} Página ${num} del archivo técnico.`;
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/${cat.slug}/pagina/${num}/` },
    openGraph: {
      type: "website",
      locale: "es_ES",
      siteName: SITE_NAME,
      title: `${title} | ${SITE_NAME}`,
      description,
      url: `${SITE_URL}/${cat.slug}/pagina/${num}/`,
      images: [{ url: ogImg, width: 1200, height: 675, alt: cat.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | ${SITE_NAME}`,
      description,
      images: [ogImg],
    },
  };
}

export default async function CategoryPaginatedPage({
  params,
}: {
  params: Promise<{ categoria: string; page: string }>;
}) {
  const { categoria, page } = await params;
  const cat = getCategory(categoria);
  if (!cat) notFound();

  const num = parseInt(page, 10);
  if (Number.isNaN(num) || num < 1) notFound();
  if (num === 1) redirect(`/${cat.slug}/`);

  const { items, total, totalPages, currentPage } = getCategoryPageItems(cat.slug, num);
  if (num > totalPages) notFound();

  return (
    <>
      <Header variant="light" />
      <main className="py-10">
        <div className="wrap">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: cat.name, href: `/${cat.slug}/` },
              { label: `Página ${currentPage}` },
            ]}
          />

          <header className="mb-8 pb-5 border-b border-slate-200">
            <h1 className="text-3xl font-extrabold text-slate-950 mb-2">
              {cat.name} — Página {currentPage} de {totalPages}
            </h1>
            <p className="text-sm text-slate-600">{total} artículos publicados en este silo.</p>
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
