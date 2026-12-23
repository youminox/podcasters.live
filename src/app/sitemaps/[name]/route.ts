import {
  getCategories,
  getCategory,
  getCategoryPageCount,
  getPublishedByCategory,
} from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 86400;

export async function GET(
  _req: Request,
  context: { params: Promise<{ name: string }> }
) {
  const { name } = await context.params;
  const clean = name.replace(/\.xml$/i, "");
  const nowIso = new Date().toISOString().slice(0, 10);

  let urls: { loc: string; lastmod: string; priority: string }[] = [];

  if (clean === "pages") {
    const cats = getCategories();
    const paginatedHubUrls: { loc: string; lastmod: string; priority: string }[] = [];
    for (const c of cats) {
      const totalPages = getCategoryPageCount(c.slug);
      for (let p = 2; p <= totalPages; p++) {
        paginatedHubUrls.push({
          loc: `${SITE_URL}/${c.slug}/pagina/${p}/`,
          lastmod: nowIso,
          priority: "0.6",
        });
      }
    }
    urls = [
      { loc: `${SITE_URL}/`, lastmod: nowIso, priority: "1.0" },
      ...cats.map((c) => ({ loc: `${SITE_URL}/${c.slug}/`, lastmod: nowIso, priority: "0.9" })),
      ...paginatedHubUrls,
      { loc: `${SITE_URL}/carlos-eden-lingan-borja/`, lastmod: nowIso, priority: "0.7" },
      { loc: `${SITE_URL}/sobre-nosotros/`, lastmod: nowIso, priority: "0.6" },
      { loc: `${SITE_URL}/contacto/`, lastmod: nowIso, priority: "0.5" },
      { loc: `${SITE_URL}/aviso-afiliados-amazon/`, lastmod: nowIso, priority: "0.4" },
      { loc: `${SITE_URL}/aviso-legal/`, lastmod: nowIso, priority: "0.3" },
      { loc: `${SITE_URL}/politica-privacidad/`, lastmod: nowIso, priority: "0.3" },
      { loc: `${SITE_URL}/politica-de-cookies/`, lastmod: nowIso, priority: "0.3" },
      { loc: `${SITE_URL}/terminos-y-condiciones/`, lastmod: nowIso, priority: "0.3" },
    ];
  } else {
    const cat = getCategory(clean);
    if (!cat) {
      return new Response("Not Found", { status: 404 });
    }
    const published = getPublishedByCategory(cat.slug);
    urls = published.map((a) => ({
      loc: `${SITE_URL}${a.path}`,
      lastmod: a.dateModified || a.releaseAt || "2026-12-12",
      priority: a.type === "transactional" ? "0.8" : "0.7",
    }));
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=3600",
    },
  });
}
