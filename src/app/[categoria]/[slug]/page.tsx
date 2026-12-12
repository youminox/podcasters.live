import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getArticleDoc,
  getCategory,
  getRelatedArticles,
  isArticlePublished,
} from "@/lib/content";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const revalidate = 86400;
export const dynamicParams = true;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}): Promise<Metadata> {
  const { categoria, slug } = await params;
  const article = getArticleDoc(categoria, slug);
  if (!article) return {};

  const published = isArticlePublished(article);
  const canonical = `${SITE_URL}${article.path}`;

  return {
    title: article.seoTitle || article.title,
    description: article.metaDescription,
    alternates: { canonical },
    robots: published ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type: "article",
      url: canonical,
      title: article.seoTitle || article.title,
      description: article.metaDescription,
      siteName: SITE_NAME,
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      ...(article.image ? { images: [{ url: `${SITE_URL}${article.image.src}`, width: 1200, height: 675 }] } : {}),
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ categoria: string; slug: string }>;
}) {
  const { categoria, slug } = await params;
  const article = getArticleDoc(categoria, slug);
  if (!article) notFound();

  const catSlug = article.displayCategory || article.category;
  const category = getCategory(catSlug) || {
    slug: "guia",
    name: "Guías, Producción y Monetización",
    short: "Guías de podcasting",
    intro: "",
    order: 10,
    color: "amber" as const,
    icon: "book",
  };

  const published = isArticlePublished(article);
  const related = published ? getRelatedArticles(article.path) : [];

  return <ArticleLayout article={article} category={category} related={related} />;
}
