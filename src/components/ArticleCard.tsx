import Image from "next/image";
import Link from "next/link";
import type { ArticleIndexEntry } from "@/lib/content";

export default function ArticleCard({
  article,
  categoryName,
  showPhoto = true,
}: {
  article: ArticleIndexEntry;
  categoryName?: string;
  showPhoto?: boolean;
}) {
  const hasImg = showPhoto && Boolean(article.image?.src);

  return (
    <article className="group rounded-2xl border border-slate-200 bg-white overflow-hidden flex flex-col justify-between hover:border-amber-400 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      {hasImg && article.image ? (
        <Link href={article.path} className="relative block aspect-[16/9] bg-slate-900 overflow-hidden">
          <Image
            src={article.image.src}
            alt={article.image.alt || article.title}
            width={article.image.width || 1200}
            height={article.image.height || 675}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute top-3 left-3 rounded-full bg-[#0b111b]/85 backdrop-blur px-2.5 py-1 text-[11px] font-bold text-amber-400">
            {article.type === "transactional" ? "Comparativa Pro" : "Guía Técnica"}
          </span>
        </Link>
      ) : (
        <div className="h-1.5 bg-gradient-to-r from-slate-900 via-amber-500 to-cyan-500" />
      )}

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
            <span className="text-amber-700">{categoryName || article.category}</span>
            <span>·</span>
            <span>{article.readingMinutes} min lectura</span>
            {!hasImg && (
              <>
                <span>·</span>
                <span className="text-slate-700">
                  {article.type === "transactional" ? "Guía de Compra" : "Ingeniería"}
                </span>
              </>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-extrabold text-slate-950 group-hover:text-amber-700 transition-colors leading-snug mb-2">
            <Link href={article.path}>{article.title}</Link>
          </h3>

          <p className="text-sm text-slate-600 line-clamp-3 leading-relaxed">{article.excerpt}</p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
          <span className="text-slate-400">{article.dateModified}</span>
          <Link
            href={article.path}
            className="text-amber-700 group-hover:text-slate-950 inline-flex items-center gap-1"
          >
            <span>Leer análisis</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
