import Link from "next/link";

export default function Pagination({
  baseSlug,
  currentPage,
  totalPages,
}: {
  baseSlug: string;
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const pageHref = (p: number) => (p <= 1 ? `/${baseSlug}/` : `/${baseSlug}/pagina/${p}/`);

  const pages: number[] = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2) {
      pages.push(p);
    }
  }

  return (
    <nav aria-label="Paginación de artículos" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {currentPage > 1 && (
        <Link
          href={pageHref(currentPage - 1)}
          rel="prev"
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 hover:border-amber-500 hover:text-amber-700"
        >
          ← Anterior
        </Link>
      )}

      {pages.map((p, idx) => {
        const prev = pages[idx - 1];
        const gap = prev && p - prev > 1;
        return (
          <span key={p} className="inline-flex items-center gap-2">
            {gap && <span className="text-slate-400 px-1">…</span>}
            {p === currentPage ? (
              <span
                aria-current="page"
                className="px-3.5 py-2 rounded-xl bg-[#0b111b] text-amber-400 text-sm font-extrabold"
              >
                {p}
              </span>
            ) : (
              <Link
                href={pageHref(p)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 hover:border-amber-500 hover:text-amber-700"
              >
                {p}
              </Link>
            )}
          </span>
        );
      })}

      {currentPage < totalPages && (
        <Link
          href={pageHref(currentPage + 1)}
          rel="next"
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-800 hover:border-amber-500 hover:text-amber-700"
        >
          Siguiente →
        </Link>
      )}
    </nav>
  );
}
