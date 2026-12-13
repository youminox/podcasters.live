import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticleLayout from "@/components/ArticleLayout";
import {
  getArticleDoc,
  getCategory,
  getRelatedArticles,
  isArticlePublished,
} from "@/lib/content";
import { CATEGORY_OG_IMAGES, DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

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
  const ogImgPath =
    article.image?.src ||
    CATEGORY_OG_IMAGES[article.displayCategory || article.category] ||
    DEFAULT_OG_IMAGE;
  const ogImgUrl = `${SITE_URL}${ogImgPath}`;
  const pageTitle = article.seoTitle || article.title;

  return {
    title: pageTitle,
    description: article.metaDescription,
    alternates: { canonical },
    robots: published
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : {
          index: false,
          follow: true,
          googleBot: {
            index: false,
            follow: true,
          },
        },
    openGraph: {
      type: "article",
      locale: "es_ES",
      url: canonical,
      title: pageTitle,
      description: article.metaDescription,
      siteName: SITE_NAME,
      publishedTime: article.datePublished,
      modifiedTime: article.dateModified,
      images: [
        {
          url: ogImgUrl,
          width: 1200,
          height: 675,
          alt: article.image?.alt || pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: article.metaDescription,
      images: [ogImgUrl],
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
