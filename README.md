# Podcasters.live

Plataforma editorial y comparativa técnica de ingeniería de audio, micrófonos XLR/USB-C, interfaces, consolas multipista, auriculares cerrados, acústica y video podcasting, construida con Next.js 16 App Router (ISR `revalidate = 86400`) lista para Vercel.

## Arquitectura SEO e ISR
- **Sitemap maestro:** `https://podcasters.live/sitemap-index.xml`
- **Bóveda progresiva ISR:** 72 artículos depurados de WordPress + 320 artículos nuevos activos el Día 1 (20 %), y 1,280 artículos en bóveda liberados al 10 % mensual (5–6 artículos diarios).
- **Gestión CLI de bóveda:** `node scripts/manage_vault.mjs status`
- **Google AdSense:** `ca-pub-1070738569472471` (`src/app/layout.tsx` + `public/ads.txt`).
- **Amazon Afiliados geolocalizado:** `charlielingan-21` (España/Europa) y `charlielingan-20` (EE. UU./LATAM).
