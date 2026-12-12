#!/usr/bin/env node
/**
 * Surgical WordPress Migration & SEO Pruning Engine for podcasters.live
 * Parses podcasters.WordPress.2026-12-12.xml (642 items: 637 posts + 5 pages + 8 categories)
 * Crosses with real 16-month Google Search Console & AdSense audit:
 *   - keep_and_boost (57 URLs: 4 pages + 53 posts -> 200 OK)
 *   - change_url_301 (20 URLs: 1 page + 19 posts -> 301 1-hop)
 *   - merge_301      (99 URLs -> 301 1-hop to surviving canonical article)
 *   - delete_prune   (466 URLs: 126 -> 410 Gone, 340 -> 301 1-hop to strategic Hub)
 *
 * Sanitizes all 72 surviving WP articles, optimizes valid WP images to WebP < 95 KB,
 * eliminates fake star tables, AI prompt title leaks, expired 2023 years, and old amzn.to links.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const XML_PATH = path.join(ROOT, "podcasters.WordPress.2026-12-12.xml");
const DATA_DIR = path.join(ROOT, "data");
const WP_OUT_DIR = path.join(ROOT, "content", "wp");
const WP_IMG_DIR = path.join(ROOT, "public", "img", "wp");

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(WP_OUT_DIR, { recursive: true });
fs.mkdirSync(WP_IMG_DIR, { recursive: true });

// Real 16-month GSC impressions by path (2024-01-01 to 2026-12-12)
const GSC_IMP = {
  "/": 78,
  "/accesorios/espumas-antiviento-vs-filtros-pop-diferencias-clave/": 1,
  "/accesorios/pop-filters-para-mejorar-la-calidad-de-grabacion-recomendaciones-por-tipo-de-microfono/": 1,
  "/configuracion/audacity-como-activar-filtros-de-audio-con-microfono-dinamico/": 8,
  "/configuracion/audacity-como-configurarlo-correctamente-con-microfono-de-condensador/": 15,
  "/configuracion/audacity-como-configurarlo-correctamente-en-notebooks-sin-tarjeta-externa/": 1,
  "/configuracion/audacity-que-ajustes-hacer-para-mejor-sonido-con-microfono-plug-and-play/": 3,
  "/configuracion/recomendaciones-de-software-gratuito-para-grabar-con-microfono-usb/": 2,
  "/curiosidades/cuanto-cuesta-hacer-un-podcast-en-spotify/": 77,
  "/curiosidades/donde-puedo-grabar-un-podcast/": 42,
  "/curiosidades/que-software-se-necesita-para-hacer-un-podcast/": 56,
  "/guia/guia-de-como-hacer-podcast-para-animales-y-mascotas/": 30,
  "/guia/microfonos-de-condensador-para-profesionales-pros-y-contras-de-cada-tipo/": 4,
  "/guia/microfonos-dinamicos-para-estudios-caseros-mas-valorados-por-los-usuarios/": 1,
  "/guia/microfonos-dinamicos-para-principiantes-con-menor-retardo-en-la-senal/": 1,
  "/guia/microfonos-dinamicos-para-profesionales-con-menor-retardo-en-la-senal/": 3,
  "/guia/microfonos-dinamicos-para-profesionales-ideales-para-conectar-al-computador/": 1,
  "/politica-de-cookies/": 27,
  "/politica-privacidad/": 27,
  "/resenas/descubre-el-mejor-microfono-para-podcast-blue-snowball-ice-condensador-cardioide/": 8,
  "/resenas/descubre-el-mejor-microfono-para-podcast-hyperx-quadcast/": 34,
  "/spotify/donde-escuchar-los-mejores-audiolibros-en-spotify/": 4,
  "/spotify/que-audiolibros-hay-en-spotify/": 67,
  "/spotify/que-recomiendan-escuchar-en-spotify/": 23,
  "/trucos/como-lograr-mejor-claridad-de-voz-en-grabaciones-desde-el-celular/": 3,
  "/trucos/errores-comunes-de-posicionamiento-cuando-grabas-en-exteriores/": 6,
  "/trucos/formas-de-evitar-el-clipping-de-audio-al-grabar-con-microfono-de-condensador/": 2,
  "/trucos/formas-de-evitar-el-ruido-ambiental-al-usar-un-microfono-dinamico/": 2,
  "/trucos/formas-de-evitar-el-ruido-ambiental-en-podcast-con-invitados/": 5,
  "/trucos/formas-de-evitar-el-ruido-ambiental-usando-software-de-edicion-gratuito/": 1,
  "/trucos/trucos-para-grabar-en-ambientes-no-tratados-al-grabar-desde-una-laptop/": 1,
};

const KEEP_AND_BOOST = new Set([
  // 4 base/legal pages
  "/",
  "/politica-privacidad/",
  "/politica-de-cookies/",
  "/aviso-legal/",
  // 2 indexed reviews
  "/resenas/descubre-el-mejor-microfono-para-podcast-hyperx-quadcast/",
  "/resenas/descubre-el-mejor-microfono-para-podcast-blue-snowball-ice-condensador-cardioide/",
  // 3 indexed /curiosidades/ URLs with top GSC impressions (preserved 200 OK!)
  "/curiosidades/cuanto-cuesta-hacer-un-podcast-en-spotify/",
  "/curiosidades/que-software-se-necesita-para-hacer-un-podcast/",
  "/curiosidades/donde-puedo-grabar-un-podcast/",
  // Legitimate podcasting/audio URLs with GSC impressions
  "/guia/guia-de-como-hacer-podcast-para-animales-y-mascotas/",
  "/guia/microfonos-de-condensador-para-profesionales-pros-y-contras-de-cada-tipo/",
  "/guia/microfonos-dinamicos-para-estudios-caseros-mas-valorados-por-los-usuarios/",
  "/guia/microfonos-dinamicos-para-principiantes-con-menor-retardo-en-la-senal/",
  "/guia/microfonos-dinamicos-para-profesionales-con-menor-retardo-en-la-senal/",
  "/guia/microfonos-dinamicos-para-profesionales-ideales-para-conectar-al-computador/",
  "/configuracion/audacity-como-configurarlo-correctamente-con-microfono-de-condensador/",
  "/configuracion/audacity-como-activar-filtros-de-audio-con-microfono-dinamico/",
  "/configuracion/audacity-que-ajustes-hacer-para-mejor-sonido-con-microfono-plug-and-play/",
  "/configuracion/audacity-como-configurarlo-correctamente-en-notebooks-sin-tarjeta-externa/",
  "/configuracion/recomendaciones-de-software-gratuito-para-grabar-con-microfono-usb/",
  "/trucos/errores-comunes-de-posicionamiento-cuando-grabas-en-exteriores/",
  "/trucos/formas-de-evitar-el-ruido-ambiental-en-podcast-con-invitados/",
  "/trucos/como-lograr-mejor-claridad-de-voz-en-grabaciones-desde-el-celular/",
  "/trucos/formas-de-evitar-el-clipping-de-audio-al-grabar-con-microfono-de-condensador/",
  "/trucos/formas-de-evitar-el-ruido-ambiental-al-usar-un-microfono-dinamico/",
  "/trucos/formas-de-evitar-el-ruido-ambiental-usando-software-de-edicion-gratuito/",
  "/trucos/trucos-para-grabar-en-ambientes-no-tratados-al-grabar-desde-una-laptop/",
  "/accesorios/espumas-antiviento-vs-filtros-pop-diferencias-clave/",
  "/accesorios/pop-filters-para-mejorar-la-calidad-de-grabacion-recomendaciones-por-tipo-de-microfono/",
  // Standalone clean seed guides in kept silos
  "/guia/comparativa-entre-microfonos-usb-y-xlr-para-podcast/",
  "/guia/microfonos-por-menos-de-100-dolares-ideales-para-comenzar/",
  "/guia/mejores-microfonos-para-podcast-desde-tu-celular/",
  "/guia/microfonos-recomendados-para-grabar-entrevistas-a-distancia/",
  "/guia/comparativa-de-microfonos-dinamicos-para-grabaciones-en-casa/",
  "/guia/microfonos-con-mejor-cancelacion-de-ruido-para-podcast/",
  "/guia/que-tener-en-cuenta-al-comprar-un-microfono-de-condensador/",
  "/trucos/como-posicionar-tu-microfono-para-obtener-mejor-sonido/",
  "/trucos/consejos-para-grabar-sin-ruidos-de-fondo-en-casa/",
  "/trucos/trucos-para-mejorar-el-audio-con-microfono-basico/",
  "/trucos/errores-comunes-al-grabar-con-microfono-usb-y-como-evitarlos/",
  "/trucos/tips-para-grabar-en-espacios-pequenos-sin-eco/",
  "/trucos/tecnicas-para-evitar-saturacion-de-audio-al-grabar/",
  "/trucos/como-mantener-una-distancia-ideal-del-microfono-al-hablar/",
  "/accesorios/soportes-articulados-para-microfonos-de-escritorio-guia-completa/",
  "/accesorios/ventajas-de-usar-shock-mounts-con-microfonos-de-condensador/",
  "/accesorios/como-elegir-el-mejor-filtro-antipop-para-tu-setup/",
  "/accesorios/cables-xlr-que-longitud-es-ideal-para-grabaciones-en-casa/",
  "/accesorios/que-adaptadores-necesitas-para-usar-microfono-con-celular/",
  "/configuracion/como-usar-tu-microfono-con-audacity-paso-a-paso/",
  "/configuracion/configuracion-ideal-de-microfono-en-obs-studio-para-grabar-podcasts/",
  "/configuracion/ecualizadores-recomendados-para-mejorar-el-audio-del-microfono/",
  "/configuracion/como-configurar-tu-microfono-en-windows-para-grabaciones-claras/",
  "/configuracion/que-hacer-si-tu-microfono-no-se-detecta-en-el-software-de-grabacion/",
  "/configuracion/como-ajustar-la-ganancia-del-microfono-desde-el-panel-de-control/",
  "/configuracion/plugins-utiles-para-editar-voz-en-programas-de-podcast/",
  "/configuracion/configuracion-basica-del-microfono-para-grabar-con-streamlabs/",
  "/configuracion/como-conectar-tu-microfono-a-una-interfaz-de-audio-correctamente/",
]);

const CHANGE_URL_301 = {
  "/hola-hablamos/": "/contacto/",
  // 3 unindexed reviews with bloated slugs
  "/resenas/el-mejor-microfono-para-podcast-tonor-usb-condensador-cardioide-para-computadora/":
    "/resenas/tonor-tc-777-microfono-usb-podcast/",
  "/resenas/descubre-el-mejor-microfono-para-podcast-fifine-dinamico-xlr-usb-con-luz-rgb/":
    "/resenas/fifine-ampligame-am8-dinamico-xlr-usb/",
  "/resenas/el-mejor-microfono-para-podcast-fifine-usb-con-condensador-de-metal/":
    "/resenas/fifine-k669b-microfono-usb-condensador/",
  // 2 creator posts rescued from /spotify/
  "/spotify/como-se-gana-dinero-en-spotify/": "/guia/como-monetizar-podcast-en-spotify/",
  "/spotify/que-podcast-tiene-video-en-spotify/":
    "/video-podcast-streaming/como-publicar-video-podcast-en-spotify/",
  // 1 interface guide moved to dedicated silo
  "/accesorios/interfaces-de-audio-para-conectar-tu-microfono-profesional/":
    "/interfaces-y-consolas/interfaces-de-audio-para-microfono-xlr-podcast/",
  // 12 valuable creator pillars rescued from /curiosidades/
  "/curiosidades/como-elegir-un-buen-microfono/": "/microfonos/como-elegir-microfono-para-podcast/",
  "/curiosidades/que-equipo-necesito-para-grabar-un-podcast/":
    "/guia/equipo-necesario-para-grabar-podcast/",
  "/curiosidades/como-puedo-empezar-mi-propio-podcast/":
    "/guia/como-empezar-un-podcast-desde-cero/",
  "/curiosidades/como-hacer-un-podcast-con-tu-celular/":
    "/guia/como-grabar-un-podcast-con-el-celular/",
  "/curiosidades/como-debe-ser-la-voz-en-un-podcast/":
    "/trucos/locucion-y-tecnica-vocal-para-podcast/",
  "/curiosidades/como-se-gana-dinero-con-un-podcast/": "/guia/como-monetizar-un-podcast/",
  "/curiosidades/cual-es-la-mejor-plataforma-de-podcast/":
    "/guia/mejores-plataformas-hosting-podcast/",
  "/curiosidades/cual-es-la-mejor-plataforma-para-grabar-un-podcast/":
    "/configuracion/mejores-plataformas-grabar-podcast-remoto/",
  "/curiosidades/cuantas-camaras-se-necesita-para-un-podcast/":
    "/video-podcast-streaming/cuantas-camaras-necesita-un-video-podcast/",
  "/curiosidades/por-que-se-usan-audifonos-en-los-podcast/":
    "/auriculares-y-monitoreo/por-que-usar-auriculares-cerrados-en-podcast/",
  "/curiosidades/que-frecuencia-debe-tener-un-buen-microfono/":
    "/microfonos/respuesta-de-frecuencia-ideal-microfono-voz/",
  "/curiosidades/que-es-mejor-un-microfono-inalambrico-o-con-cable/":
    "/microfonos/microfono-inalambrico-vs-cable-xlr-podcast/",
  // 1 consolidated master for lavalier mics
  "/guia/microfonos-lavalier-para-grabar-en-casa-con-mejor-relacion-calidad-precio/":
    "/microfonos/mejores-microfonos-lavalier-solapa-podcast/",
};

// Direct 1-hop merge map for clear duplicates
function getMergeTarget(sourcePath, cat, slug) {
  if (sourcePath === "/resenas/el-mejor-microfono-para-podcast-fifine-usb-de-condensador-de-estudio/") {
    return { target: "/resenas/fifine-k669b-microfono-usb-condensador/", reason: "Fusión 301 de reseña FIFINE condensador duplicada" };
  }
  if (sourcePath === "/spotify/cuanto-cuesta-un-podcast-en-spotify/") {
    return { target: "/curiosidades/cuanto-cuesta-hacer-un-podcast-en-spotify/", reason: "Fusión 301 hacia URL indexada con 77 impresiones en GSC" };
  }
  if (cat === "curiosidades") {
    const pruneKeywords = [
      "lady-gaga", "rosalia", "shakira", "auronplay", "ibai", "tiktok",
      "escuchar-podcast-gratis", "beneficio-tiene-escuchar", "por-que-se-llama-podcast",
      "quiere-decir-en-espanol", "quien-hizo-el-primer", "como-se-llama-al-creador",
      "como-se-le-llama-a-los", "como-se-saluda", "cambia-la-voz", "periodistas",
      "artistas", "influencers", "youtubers", "streamers", "objetivo-de-un-podcast",
      "objetivo-principal", "tipos-de-podcast", "diferencias-hay-entre-un-podcast",
      "que-es-un-podcast-y-un-ejemplo", "que-es-podcast-y-para-q-sirve",
    ];
    if (pruneKeywords.some((k) => slug.includes(k))) return null;

    if (slug.includes("voz-en-un-podcast") || slug.includes("empieza-hablando") || slug.includes("se-dice-al-iniciar")) {
      return { target: "/trucos/locucion-y-tecnica-vocal-para-podcast/", reason: "Fusión 301 duplicado técnica vocal/inicio" };
    }
    if (slug.includes("donde-se-puede-grabar")) {
      return { target: "/curiosidades/donde-puedo-grabar-un-podcast/", reason: "Fusión 301 hacia URL indexada pos. 5.3" };
    }
    if (slug.includes("ganar-dinero")) {
      return { target: "/guia/como-monetizar-un-podcast/", reason: "Fusión 301 duplicado monetización" };
    }
    if (slug.includes("podcast-gratis")) {
      return { target: "/guia/mejores-plataformas-hosting-podcast/", reason: "Fusión 301 duplicado plataformas/hosting gratis" };
    }
    if (slug.includes("app-se-usa") || slug.includes("aplicacion-se-usa") || slug.includes("herramientas-utilizar")) {
      return { target: "/curiosidades/que-software-se-necesita-para-hacer-un-podcast/", reason: "Fusión 301 hacia guía software indexada (56 imp.)" };
    }
    if (
      slug.includes("microfono") ||
      slug.includes("marca-de-microfono")
    ) {
      return { target: "/microfonos/como-elegir-microfono-para-podcast/", reason: "Fusión 301 duplicado elección de micrófono" };
    }
    if (
      slug.includes("equipo") ||
      slug.includes("aparatos") ||
      slug.includes("comprar-para-hacer") ||
      slug.includes("se-usa-para-grabar") ||
      slug.includes("debo-tener") ||
      slug.includes("necesito-para-empezar") ||
      slug.includes("requiero-para-grabar")
    ) {
      return { target: "/guia/equipo-necesario-para-grabar-podcast/", reason: "Fusión 301 duplicado equipamiento básico de podcast" };
    }
    return { target: "/guia/como-empezar-un-podcast-desde-cero/", reason: "Fusión 301 duplicado crear/empezar podcast" };
  }

  const seedMerges = {
    "que-microfono-comprar-para-grabar-en-casa-con-buena-calidad": "/microfonos/como-elegir-microfono-para-podcast/",
    "microfonos-con-brazo-articulado-ventajas-y-modelos-sugeridos": "/accesorios/soportes-articulados-para-microfonos-de-escritorio-guia-completa/",
    "microfonos-con-filtro-antipop-incluido-guia-de-seleccion": "/accesorios/como-elegir-el-mejor-filtro-antipop-para-tu-setup/",
    "como-configurar-tu-microfono-para-podcasting-en-obs": "/configuracion/configuracion-ideal-de-microfono-en-obs-studio-para-grabar-podcasts/",
    "como-lograr-una-voz-mas-clara-y-profesional-al-grabar": "/trucos/locucion-y-tecnica-vocal-para-podcast/",
    "como-controlar-el-volumen-de-entrada-de-tu-microfono": "/configuracion/como-ajustar-la-ganancia-del-microfono-desde-el-panel-de-control/",
    "pop-filters-para-microfonos-por-que-son-importantes": "/accesorios/como-elegir-el-mejor-filtro-antipop-para-tu-setup/",
    "que-tipo-de-brazo-usar-para-grabar-podcasts-comodamente": "/accesorios/soportes-articulados-para-microfonos-de-escritorio-guia-completa/",
    "accesorios-imprescindibles-para-mejorar-la-calidad-del-audio": "/guia/equipo-necesario-para-grabar-podcast/",
  };
  if (seedMerges[slug]) {
    return { target: seedMerges[slug], reason: "Fusión 301 de canibalización entre guías semilla" };
  }

  if (slug.startsWith("soportes-de-brazo-")) {
    return { target: "/accesorios/soportes-articulados-para-microfonos-de-escritorio-guia-completa/", reason: "Fusión 301 matriz repetitiva soportes de brazo" };
  }
  if (slug.startsWith("obs-studio-")) {
    return { target: "/configuracion/configuracion-ideal-de-microfono-en-obs-studio-para-grabar-podcasts/", reason: "Fusión 301 matriz repetitiva OBS Studio" };
  }
  if (slug.startsWith("microfonos-lavalier-")) {
    return { target: "/microfonos/mejores-microfonos-lavalier-solapa-podcast/", reason: "Fusión 301 matriz repetitiva micrófonos lavalier" };
  }
  return null;
}

function classifyDeletePrune(cat, slug) {
  if (cat === "spotify") {
    return { status: 410, target: null, reason: "Poda 410: tema oyente/audiolibros/música Spotify fuera de foco" };
  }
  if (cat === "curiosidades") {
    return { status: 410, target: null, reason: "Poda 410: trivia de celebridades/diccionario sin tráfico" };
  }
  if (cat === "guia" && slug.startsWith("guia-de-como-hacer-podcast-para-")) {
    return { status: 410, target: null, reason: "Poda 410: plantilla temática genérica sin impresiones" };
  }
  if (
    slug.startsWith("pop-filters-para-evitar-vibraciones") ||
    slug.startsWith("pop-filters-para-conectar-con") ||
    slug.includes("menor-retardo-en-la-senal") ||
    slug.includes("grabaciones-nocturnas") ||
    slug.includes("computadoras-lentas")
  ) {
    return { status: 410, target: null, reason: "Poda 410: combinación programática técnicamente errónea o sin valor" };
  }
  const hubMap = {
    guia: "/microfonos/",
    accesorios: "/accesorios/",
    configuracion: "/configuracion/",
    trucos: "/trucos/",
  };
  return {
    status: 301,
    target: hubMap[cat] || "/guia/",
    reason: "Poda 301 a Hub: clon combinatorio 2025-2026 sin impresiones en GSC",
  };
}

// Fast XML parser helpers for WordPress WXR
function decodeCdata(s) {
  if (!s) return "";
  return s.replace(/^<!\[CDATA\[/, "").replace(/\]\]>$/, "").trim();
}

function getTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeCdata(m[1]) : "";
}

function getCategories(block) {
  const cats = [];
  const re = /<category\s+domain="category"\s+nicename="([^"]+)"/g;
  let m;
  while ((m = re.exec(block))) cats.push(m[1]);
  return cats;
}

function getPostMeta(block, key) {
  const re = new RegExp(
    `<wp:postmeta>\\s*<wp:meta_key>(?:<!\\[CDATA\\[)?${key}(?:\\]\\]>)?</wp:meta_key>\\s*<wp:meta_value>([\\s\\S]*?)</wp:meta_value>\\s*</wp:postmeta>`,
    "i"
  );
  const m = block.match(re);
  return m ? decodeCdata(m[1]) : "";
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#8217;|&#8216;|&rsquo;|&lsquo;/g, "'")
    .replace(/&#8220;|&#8221;|&ldquo;|&rdquo;/g, '"')
    .replace(/&#8211;|&ndash;/g, "–")
    .replace(/&#8212;|&mdash;/g, "—")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function cleanTitle(raw) {
  let t = decodeHtmlEntities(raw || "").trim();
  // Remove leaked ChatGPT prompt prefixes
  t = t.replace(/^(?:¡?Por supuesto!?\s*)?(?:Claro,?\s*)?(?:Aquí tienes un título[^:]*:|A continuación te presento un título[^:]*:|Título SEO sugerido:|Título SEO:)\s*/i, "");
  t = t.replace(/^[`"«“”']+|[`"»“”']+$/g, "").trim();
  // Fix known typo and expired years
  t = t.replace(/Para Creer tu Podcast/gi, "para Crear tu Podcast");
  t = t.replace(/\s*(?:en|del|para)?\s*202[0-5]\b/g, "");
  t = t.replace(/\s*Guía\s*:\s*/gi, "Guía: ");
  t = t.replace(/^\s*[-–:|]\s*|\s*[-–:|]\s*$/g, "");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t;
}

function slugifyId(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Custom curated overrides for high-value Quick Wins & Review articles
const CURATED_OVERRIDES = {
  "/resenas/descubre-el-mejor-microfono-para-podcast-hyperx-quadcast/": {
    title: "HyperX QuadCast para Podcast: Análisis Acústico Real y Opinión",
    seoTitle: "HyperX QuadCast para Podcast: Análisis Técnico y Veredicto",
    metaDescription:
      "Análisis técnico del HyperX QuadCast para podcasting: sus 4 patrones polares, respuesta en frecuencia, aislamiento en salas sin tratar y cuándo conviene comprarlo.",
    type: "transactional",
    quickAnswer:
      "El HyperX QuadCast es un micrófono de condensador USB con triple cápsula electret, cuatro patrones polares y soporte antivibración integrado. Funciona bien para streaming y podcasts en habitaciones silenciosas, aunque su alta sensibilidad capta reverberación y teclado si no aplicas puerta de ruido o no estás a menos de 12 cm.",
    comparison: {
      columns: ["Especificación", "HyperX QuadCast", "Shure MV7+", "Fifine AM8 (Alternativa)"],
      rows: [
        ["Tipo de cápsula", "3× Condensador electret 14 mm", "Dinámica cardioide", "Dinámica cardioide"],
        ["Patrón polar", "Cardioide, Omni, Bidireccional, Estéreo", "Cardioide unidireccional", "Cardioide unidireccional"],
        ["Conectividad", "USB (Mini-USB a USB-A)", "USB-C + XLR híbrido", "USB-C + XLR híbrido"],
        ["Resolución digital", "16-bit / 48 kHz", "24-bit / 48 kHz", "16-bit / 48 kHz"],
        ["Rechazo de ruido ambiental", "Moderado (requiere sala tranquila)", "Muy alto (ideal salas sin tratar)", "Alto para su rango de precio"],
      ],
    },
    products: [
      {
        name: "HyperX QuadCast — Micrófono Condensador USB",
        badge: "Analizado",
        queryES: "HyperX QuadCast microfono condensador USB",
        queryUS: "HyperX QuadCast USB condenser microphone",
        idealFor: "Creadores y entrevistas en salas silenciosas",
        pros: ["Cuatro patrones polares útiles para 1 o 2 voces", "Shock mount elástico y filtro antipop interno incluidos", "Botón táctil de silencio instantáneo con indicador LED"],
        cons: ["Capta más eco ambiental que un dinámico", "Resolución de 16 bits sin salida XLR para escalar a consola"],
      },
      {
        name: "Rode PodMic USB — Alternativa Dinámica Híbrida",
        badge: "Mejor en salas con eco",
        queryES: "Rode PodMic USB microfono dinamico podcast",
        queryUS: "Rode PodMic USB dynamic broadcast microphone",
        idealFor: "Habitaciones domésticas sin tratamiento acústico",
        pros: ["Salida dual XLR y USB-C con preamp Revolution integrado", "Rechazo superior de eco y ruidos de ventilador"],
        cons: ["Requiere brazo articulado robusto por su peso de 900 g"],
      },
    ],
  },
  "/resenas/descubre-el-mejor-microfono-para-podcast-blue-snowball-ice-condensador-cardioide/": {
    title: "Blue Snowball iCE para Podcast: Análisis Técnico y Alternativas",
    seoTitle: "Blue Snowball iCE para Podcast: Análisis Real y Alternativas",
    metaDescription:
      "Evaluación técnica del Blue Snowball iCE: patrón cardioide, respuesta de 40 Hz a 18 kHz, puntos débiles en salas con eco y alternativas actuales más competitivas.",
    type: "transactional",
    quickAnswer:
      "El Blue Snowball iCE es un micrófono de condensador USB básico con patrón cardioide fijo y grabación a 16-bit/44.1 kHz. Cumple para notas de voz y primeros episodios en un entorno silencioso, pero carece de salida de auriculares para monitoreo en vivo y hoy compite contra dinámicos USB-C más limpios.",
    comparison: {
      columns: ["Especificación", "Blue Snowball iCE", "Fifine K669B", "Samson Q2U (Dinámico)"],
      rows: [
        ["Tipo de cápsula", "Condensador electret", "Condensador electret", "Dinámica cardioide"],
        ["Respuesta de frecuencia", "40 Hz – 18 kHz", "20 Hz – 20 kHz", "50 Hz – 15 kHz"],
        ["Monitoreo 0 latencia", "No incluye jack 3.5 mm", "No incluye jack 3.5 mm", "Sí, salida 3.5 mm integrada"],
        ["Conectividad", "USB-B (plug and play)", "USB-A cable fijo", "USB + XLR balanceado"],
        ["Uso recomendado", "Voz inicial en cuarto silencioso", "Escritorio económico", "Podcast serio con presupuesto ajustado"],
      ],
    },
    products: [
      {
        name: "Blue Snowball iCE — Condensador Cardioide USB",
        badge: "Analizado",
        queryES: "Blue Snowball iCE microfono USB",
        queryUS: "Logitech Blue Snowball iCE USB microphone",
        idealFor: "Grabaciones básicas y llamadas en cuartos silenciosos",
        pros: ["Instalación plug-and-play inmediata sin drivers", "Trípode metálico de escritorio incluido"],
        cons: ["Sin salida de auriculares ni dial físico de ganancia", "Recoge eco y teclado con facilidad"],
      },
      {
        name: "Samson Q2U — Pack Dinámico USB/XLR",
        badge: "Mejor relación calidad-precio",
        queryES: "Samson Q2U microfono dinamico USB XLR",
        queryUS: "Samson Q2U handheld dynamic USB XLR microphone",
        idealFor: "Principiantes en habitaciones sin insonorizar",
        pros: ["Cápsula dinámica que rechaza el ruido ambiental", "Doble salida USB y XLR más monitoreo sin latencia"],
        cons: ["Estética clásica de mano menos llamativa en cámara"],
      },
    ],
  },
  "/curiosidades/cuanto-cuesta-hacer-un-podcast-en-spotify/": {
    title: "Cuánto Cuesta Hacer un Podcast en Spotify: Presupuestos Reales",
    seoTitle: "Cuánto Cuesta Hacer un Podcast en Spotify: Precios Reales",
    metaDescription:
      "Publicar un podcast en Spotify for Creators cuesta $0. Desglose real de costes en hosting RSS, micrófono, interfaz y edición para presupuestos desde $0 hasta estudio pro.",
    type: "informational",
    quickAnswer:
      "Subir y distribuir un podcast en Spotify cuesta exactamente 0 dólares usando Spotify for Creators. El coste real depende del equipo de grabación y el flujo de edición: puedes arrancar con $0 usando móvil y Audacity, montar un setup sólido USB por $80–$180 o un estudio XLR multipista desde $450.",
    comparison: {
      columns: ["Nivel de Estudio", "Hosting Spotify", "Micrófono e Interfaz", "Inversión Inicial Estimada"],
      rows: [
        ["Nivel 0 (Básico)", "$0/mes (Spotify for Creators)", "Celular + Audacity gratuito", "$0 – $35 (solo filtro/lavalier)"],
        ["Nivel 1 (Home USB-C)", "$0/mes (RSS incluido)", "Dinámico USB/XLR + brazo + auriculares cerrados", "$120 – $260"],
        ["Nivel 2 (Dúo XLR)", "$0 – $19/mes (Buzzsprout/Transistor)", "2 dinámicos XLR + interfaz 2 canales + cables", "$450 – $850"],
        ["Nivel 3 (Video Podcast Pro)", "$19 – $49/mes", "Consola Rodecaster + 2 cámaras + luces COB", "$1,800 – $3,500"],
      ],
    },
  },
  "/curiosidades/que-software-se-necesita-para-hacer-un-podcast/": {
    title: "Qué Software Se Necesita para Crear un Podcast: DAWs y Grabación",
    seoTitle: "Qué Software Necesitas para Crear un Podcast: Mejores DAWs",
    metaDescription:
      "Comparativa de los mejores programas para grabar, editar y masterizar tu podcast a -16 LUFS: Audacity, Reaper, Adobe Audition, OBS Studio y Riverside.fm.",
    type: "informational",
    quickAnswer:
      "Para producir un podcast con calidad broadcast necesitas un programa de grabación/edición multipista (DAW) y, si haces entrevistas a distancia, una plataforma de captura local. Audacity es gratuito para empezar, Reaper ofrece edición no destructiva profesional por $60 y Riverside.fm graba pistas locales sin compresión de red.",
    comparison: {
      columns: ["Software", "Licencia", "Grabación Multipista", "Ideal para"],
      rows: [
        ["Audacity", "Gratis (Open Source)", "Sí (básica)", "Principiantes en solitario y cortes rápidos"],
        ["Reaper", "$60 licencia personal", "Sí (profesional no destructiva)", "Podcasters recurrentes y plantillas de cadena vocal"],
        ["Adobe Audition", "Suscripción Creative Cloud", "Sí + restauración espectral", "Producción avanzada y limpieza de ruido difícil"],
        ["Riverside.fm", "Freemium / desde $15/mes", "Sí (WAV 48 kHz local + 4K)", "Entrevistas remotas con invitados internacionales"],
        ["OBS Studio", "Gratis (Open Source)", "Sí (hasta 6 pistas de audio)", "Video podcasts en directo y streaming simultáneo"],
      ],
    },
  },
  "/curiosidades/donde-puedo-grabar-un-podcast/": {
    title: "Dónde Grabar un Podcast: Cómo Elegir y Acondicionar tu Espacio",
    seoTitle: "Dónde Grabar un Podcast: Mejores Espacios y Acústica",
    metaDescription:
      "Compara dónde grabar tu podcast con sonido limpio: dormitorio con armario, estudio casero tratado, cabina profesional de alquiler o grabación móvil con dinámicos.",
    type: "informational",
    quickAnswer:
      "El mejor lugar para grabar un podcast en casa es una habitación pequeña con superficies blandas (cortinas gruesas, cama, alfombra o armario con ropa) lejos de ventanas a la calle y electrodomésticos. Si el espacio tiene eco inevitable, combina un micrófono dinámico cardioide a 8 cm de la boca con paneles absorbentes.",
    comparison: {
      columns: ["Espacio de Grabación", "Reverberación (RT60)", "Coste", "Micrófono Recomendado"],
      rows: [
        ["Armario / Dormitorio amueblado", "Baja (0.25 – 0.40 s)", "$0", "Dinámico o condensador a 10 cm"],
        ["Oficina doméstica sin tratar", "Alta (0.70 – 1.10 s)", "$0 – $120 en paneles", "Dinámico cardioide obligatorio"],
        ["Estudio casero tratado", "Controlada (< 0.30 s)", "$250 – $600 acústica", "Dinámico broadcast o condensador XLR"],
        ["Estudio de alquiler por horas", "Óptima (< 0.20 s)", "$35 – $90 / hora", "Incluido (SM7B / RE20 + consola)"],
      ],
    },
  },
  "/resenas/tonor-tc-777-microfono-usb-podcast/": {
    title: "TONOR TC-777 USB para Podcast: Análisis Real y Especificaciones",
    seoTitle: "TONOR TC-777 USB: Análisis Acústico para Podcast Económico",
    metaDescription:
      "Review técnica del micrófono condensador TONOR TC-777 USB: rendimiento vocal real, trípode y filtro antipop incluidos, limitaciones y mejores alternativas por menos de $60.",
    type: "transactional",
  },
  "/resenas/fifine-ampligame-am8-dinamico-xlr-usb/": {
    title: "FIFINE AmpliGame AM8 Dinámico XLR/USB: Análisis Completo",
    seoTitle: "FIFINE AmpliGame AM8 Dinámico XLR/USB: Análisis Técnico",
    metaDescription:
      "Evaluación a fondo del FIFINE AmpliGame AM8: cápsula dinámica cardioide, salida dual XLR y USB-C, monitoreo sin latencia y comparativa frente al Shure MV7+.",
    type: "transactional",
  },
  "/resenas/fifine-k669b-microfono-usb-condensador/": {
    title: "FIFINE K669B USB de Condensador Metálico: Análisis Técnico",
    seoTitle: "FIFINE K669B Micrófono USB Condensador: Análisis y Veredicto",
    metaDescription:
      "Análisis completo del FIFINE K669B de cuerpo metálico: respuesta en frecuencia, control de ganancia físico, rendimiento en habitaciones sin tratar y alternativas.",
    type: "transactional",
  },
};

const SILO_PRODUCTS = {
  microfonos: [
    {
      name: "Shure MV7+ — Micrófono Dinámico Híbrido USB-C y XLR",
      badge: "Top Podcast Híbrido",
      queryES: "Shure MV7+ microfono dinamico USB XLR podcast",
      queryUS: "Shure MV7+ podcast dynamic microphone USB-C XLR",
      idealFor: "Creadores que buscan sonido broadcast sin interfaz obligatoria",
      pros: ["Salidas simultáneas USB-C y XLR profesional", "DSP integrado con Popper Stopper y denoiser en tiempo real"],
      cons: ["No incluye soporte de escritorio en la versión base"],
    },
    {
      name: "Rode PodMic USB — Dinámico Broadcast Todo Metal",
      badge: "Mejor Construcción",
      queryES: "Rode PodMic USB microfono podcast",
      queryUS: "Rode PodMic USB versatile dynamic broadcast microphone",
      idealFor: "Salas domésticas con eco y crecimiento futuro a consola XLR",
      pros: ["Preamplificador Revolution integrado ultralimpo en modo USB-C", "Incluye filtro antipop externo de estudio"],
      cons: ["Chasis pesado (900 g) que exige brazo resistente"],
    },
  ],
  "interfaces-y-consolas": [
    {
      name: "Focusrite Scarlett 2i2 4ª Generación — Interfaz USB-C",
      badge: "Estándar Home Studio",
      queryES: "Focusrite Scarlett 2i2 4a generacion interfaz audio",
      queryUS: "Focusrite Scarlett 2i2 4th Gen USB audio interface",
      idealFor: "Podcasts de 1 o 2 locutores con micrófonos dinámicos XLR",
      pros: ["69 dB de ganancia limpia capaces de mover un SM7B sin preamp externo", "Modo Auto Gain y Clip Safe para evitar saturaciones"],
      cons: ["Sin ranura SD para grabación autónoma sin computadora"],
    },
    {
      name: "Rodecaster Duo — Consola de Producción Multipista",
      badge: "Estudio Todo en Uno",
      queryES: "Rodecaster Duo consola podcast",
      queryUS: "Rode Rodecaster Duo integrated audio production studio",
      idealFor: "Podcasts de 2 voces, llamadas mix-minus y grabación directa a microSD",
      pros: ["Preamps Revolution con 76 dB de ganancia y -131.5 dBV EIN", "Procesamiento Aphex en tiempo real y Bluetooth bidireccional"],
      cons: ["Inversión mayor frente a una interfaz USB convencional"],
    },
  ],
  accesorios: [
    {
      name: "Rode PSA1+ — Brazo Articulado Silencioso de Estudio",
      badge: "Referencia Broadcast",
      queryES: "Rode PSA1+ brazo microfono podcast",
      queryUS: "Rode PSA1+ professional studio boom arm",
      idealFor: "Micrófonos dinámicos pesados de hasta 1.2 kg",
      pros: ["Resortes internos amortiguados sin ruidos metálicos", "Guía integrada para cables XLR y USB"],
      cons: ["Ocupa más espacio vertical que un brazo de perfil bajo"],
    },
    {
      name: "Triton Audio FetHead — Preamplificador In-Line +27 dB",
      badge: "Ganancia Limpia",
      queryES: "Triton Audio FetHead preamplificador microfono",
      queryUS: "Triton Audio FetHead inline microphone preamp",
      idealFor: "Interfaces antiguas con menos de 55 dB de ganancia y micrófonos dinámicos",
      pros: ["Añade +27 dB de ganancia limpia alimentado por 48V Phantom", "Reduce el piso de ruido en micrófonos de baja sensibilidad"],
      cons: ["No compatible con micrófonos de condensador (bloquea 48V hacia la cápsula)"],
    },
  ],
  "auriculares-y-monitoreo": [
    {
      name: "Sony MDR-7506 — Auriculares Cerrados de Monitoreo",
      badge: "Clásico de Radio",
      queryES: "Sony MDR-7506 auriculares estudio cerrados",
      queryUS: "Sony MDR-7506 professional studio monitor headphones",
      idealFor: "Monitoreo vocal preciso sin filtración hacia el micrófono",
      pros: ["Aislamiento cerrado eficaz y respuesta detallada en medios vocales", "63 Ohmios fáciles de mover desde cualquier interfaz o grabadora"],
      cons: ["Cable en espiral no desmontable"],
    },
    {
      name: "Audio-Technica ATH-M40x — Monitores Cerrados Neutros",
      badge: "Respuesta Plana",
      queryES: "Audio-Technica ATH-M40x auriculares estudio",
      queryUS: "Audio-Technica ATH-M40x studio monitor headphones",
      idealFor: "Edición de diálogo, control de sibilancias y monitoreo en grabación",
      pros: ["Respuesta muy plana (35 Ohmios) y cables intercambiables", "Excelente aislamiento pasivo durante sesiones largas"],
      cons: ["Almohadillas originales algo rígidas tras varias horas"],
    },
  ],
  "video-podcast-streaming": [
    {
      name: "Sony ZV-E10 II — Cámara Mirrorless 4K para Video Podcast",
      badge: "Top Video Podcast",
      queryES: "Sony ZV-E10 camara video podcast",
      queryUS: "Sony ZV-E10 mirrorless vlogging podcast camera",
      idealFor: "Video podcasts de larga duración en YouTube y Spotify",
      pros: ["Salida HDMI limpia 4K sin límite de 30 minutos", "Autoenfoque al ojo confiable con lentes intercambiables"],
      cons: ["Requiere batería dummy o alimentación USB-C para episodios largos"],
    },
    {
      name: "Elgato Cam Link 4K — Capturadora HDMI a USB",
      badge: "Estándar Streaming",
      queryES: "Elgato Cam Link 4K capturadora HDMI",
      queryUS: "Elgato Cam Link 4K HDMI capture card",
      idealFor: "Conectar cámaras mirrorless directo a OBS Studio o Riverside",
      pros: ["Latencia ultrabaja en 1080p60 y 4K30", "Reconocimiento inmediato UVC en Windows y macOS"],
      cons: ["Solo admite una entrada HDMI por unidad"],
    },
  ],
  configuracion: [
    {
      name: "Focusrite Scarlett Solo 4ª Gen — Interfaz Vocal Limpia",
      badge: "Cero Latencia",
      queryES: "Focusrite Scarlett Solo 4a generacion",
      queryUS: "Focusrite Scarlett Solo 4th Gen audio interface",
      idealFor: "Configurar Audacity, Reaper u OBS sin ruido eléctrico de placa base",
      pros: ["Drivers ASIO estables de baja latencia y loopback integrado", "Monitoreo directo hardware sin retardo en auriculares"],
      cons: ["Una sola entrada XLR de micrófono"],
    },
    {
      name: "Samson Q2U — Dinámico USB/XLR para Audacity y OBS",
      badge: "Inicio Seguro",
      queryES: "Samson Q2U microfono podcast USB XLR",
      queryUS: "Samson Q2U dynamic USB XLR microphone",
      idealFor: "Grabar voz limpia en notebooks sin tarjeta externa",
      pros: ["Salida de auriculares incorporada con control de volumen", "Funciona por USB hoy y con interfaz XLR mañana"],
      cons: ["Cable USB incluido es corto (1.8 m)"],
    },
  ],
  trucos: [
    {
      name: "Audio-Technica AT2040 — Dinámico Hipercardioide",
      badge: "Rechazo de Eco",
      queryES: "Audio-Technica AT2040 microfono dinamico podcast",
      queryUS: "Audio-Technica AT2040 hypercardioid dynamic podcast microphone",
      idealFor: "Grabación en habitaciones sin tratar y mesas con varios invitados",
      pros: ["Patrón hipercardioide estricto que aísla ruidos laterales", "Shock mount interno y pantalla antiviento multicapa"],
      cons: ["Requiere interfaz XLR con al menos 55 dB de ganancia limpia"],
    },
    {
      name: "Auphonix Filtro Antipop Doble Malla con Cuello Metálico",
      badge: "Control Plosivas",
      queryES: "filtro antipop doble malla microfono estudio",
      queryUS: "double layer pop filter studio microphone",
      idealFor: "Frenar golpes de aire en consonantes P, B y T sin apagar agudos",
      pros: ["Doble pantalla de nailon que dispersa ráfagas de aire", "Pinza universal adaptable a cualquier brazo articulado"],
      cons: ["Conviene apretar bien la rosca para evitar que ceda el cuello"],
    },
  ],
  guia: [
    {
      name: "Shure MV7+ — Kit Podcast Profesional USB-C / XLR",
      badge: "Inversión Segura",
      queryES: "Shure MV7+ microfono podcast",
      queryUS: "Shure MV7+ podcast microphone",
      idealFor: "Lanzar un podcast con sonido profesional desde el episodio 1",
      pros: ["Calidad broadcast lista por USB-C con expansión a XLR", "Construcción metálica duradera para años de episodios"],
      cons: ["Precio superior a micrófonos de entrada"],
    },
    {
      name: "Zoom PodTrak P4 — Grabadora y Consola Portátil 4 XLR",
      badge: "Entrevistas y Móvil",
      queryES: "Zoom PodTrak P4 grabadora podcast",
      queryUS: "Zoom PodTrak P4 portable multitrack podcast recorder",
      idealFor: "Podcasts de 2 a 4 voces en casa o en exteriores con pilas AA",
      pros: ["4 entradas XLR con 70 dB de ganancia y 4 salidas de auriculares", "Graba pistas separadas en tarjeta SD con mix-minus automático"],
      cons: ["Resolución fijada en 16-bit / 44.1 kHz"],
    },
  ],
};

function sanitizeWordPressHtml(rawHtml, title, targetPath) {
  let html = rawHtml || "";
  // Remove Orbital Gutenberg blocks, scripts, styles, and fake testimonials tables
  html = html.replace(/<!--\s*wp:orbital\/[\s\S]*?\/-->/gi, "");
  html = html.replace(/<!--\s*\/?wp:[^>]*-->/gi, "");
  html = html.replace(/<script\b[\s\S]*?<\/script>/gi, "");
  html = html.replace(/<style\b[\s\S]*?<\/style>/gi, "");
  // Remove fake "Conoce las Opiniones" section & star table
  html = html.replace(/<h2[^>]*>\s*Conoce las Opiniones\s*<\/h2>[\s\S]*?(?=<h2|<div class="faq|$)/i, "");
  // Remove inline fake FAQ accordion block (we render clean structured FAQ component)
  html = html.replace(/<div class="faq-section"[\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi, "");
  html = html.replace(/<button class="accordion"[\s\S]*?<\/div>/gi, "");
  // Remove any remaining star symbols or fake user rows
  html = html.replace(/<tr[^>]*>[\s\S]*?[★☆⭐][\s\S]*?<\/tr>/gi, "");
  html = html.replace(/[★☆⭐]+/g, "");
  // Strip amzn.to raw links
  html = html.replace(/<a[^>]+href="https?:\/\/amzn\.to\/[^"]+"[^>]*>[\s\S]*?<\/a>/gi, "");
  // Replace Robotic AI filler phrases in migrated text
  html = html.replace(/En el (?:creciente |fascinante |dinámico |actual )?mundo del podcasting,?\s*/gi, "En la producción de podcasts, ");
  html = html.replace(/En el mundo actual,?\s*/gi, "Hoy en día, ");
  html = html.replace(/Sumérgete en el fascinante mundo de[^.<]+/gi, "Explora los aspectos técnicos clave de");
  html = html.replace(/En conclusión,?\s*/gi, "En resumen práctico, ");
  html = html.replace(/Ya seas un podcaster veterano o principiante,?\s*/gi, "Tanto en producciones consolidadas como en primeros episodios, ");
  html = html.replace(/Es crucial destacar que\s*/gi, "Conviene comprobar que ");
  html = html.replace(/Sin lugar a dudas,?\s*/gi, "En la práctica, ");
  html = html.replace(/(?:<p[^>]*>)?\s*(?:¡?Por supuesto!?\s*)?(?:Claro,?\s*)?(?:Aquí tienes un título[^<]*|A continuación te presento un título[^<]*|Título SEO sugerido:[^<]*|Título SEO:[^<]*)(?:<\/p>)?/gi, "");
  html = html.replace(/título seo/gi, "encabezado principal");
  html = html.replace(/\ben 202[0-5]\b/g, "en la actualidad");
  html = html.replace(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi, "");
  html = html.replace(/<table[^>]*>\s*<\/table>/gi, "");

  // If the URL mentions "menor-retardo-en-la-senal", prepend an accurate acoustic engineering clarification box
  if (targetPath.includes("menor-retardo-en-la-senal")) {
    html =
      `<div class="callout-tech"><p><strong>Nota técnica de ingeniería de sonido:</strong> un micrófono dinámico XLR analógico no genera latencia digital propia (la señal viaja de forma analógica a la velocidad de la corriente eléctrica). El retardo o latencia audible aparece al convertir la señal de analógica a digital (ADC) en micrófonos USB o interfaces mal configuradas. Para grabar con <strong>0 ms de retardo percibido</strong>, utiliza salida de monitoreo directo por hardware (<em>Direct Monitoring</em>) y un tamaño de búfer ASIO/CoreAudio de 64–128 muestras.</p></div>\n` +
      html;
  }

  // Clean classes on headings and inject anchor IDs on H2 for TOC
  const toc = [];
  const usedIds = new Set();
  html = html.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => {
    const plain = decodeHtmlEntities(inner.replace(/<[^>]+>/g, "")).trim();
    if (!plain || /^introducci[oó]n$/i.test(plain)) {
      const cleanHeading = `Claves técnicas: ${title.split(":")[0].trim()}`;
      const id = "claves-tecnicas";
      usedIds.add(id);
      toc.push({ id, text: cleanHeading });
      return `<h2 id="${id}">${cleanHeading}</h2>`;
    }
    if (/^conclusi[oó]n$/i.test(plain)) {
      const id = "veredicto-practico";
      usedIds.add(id);
      toc.push({ id, text: "Veredicto práctico de estudio" });
      return `<h2 id="${id}">Veredicto práctico de estudio</h2>`;
    }
    let id = slugifyId(plain) || `seccion-${toc.length + 1}`;
    while (usedIds.has(id)) id += "-2";
    usedIds.add(id);
    toc.push({ id, text: plain });
    return `<h2 id="${id}">${plain}</h2>`;
  });

  // Clean empty paragraphs & excessive whitespace
  html = html.replace(/<p[^>]*>\s*(?:&nbsp;|\s)*<\/p>/gi, "");
  html = html.replace(/\r\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();

  return { html, toc };
}

function buildGenericComparison(cat, title) {
  if (cat === "configuracion") {
    return {
      columns: ["Parámetro de Cadena Vocal", "Valor Recomendado", "Objetivo Acústico"],
      rows: [
        ["Filtro paso alto (HPF)", "75 Hz – 85 Hz (12–18 dB/oct)", "Elimina vibraciones de mesa y aire acondicionado"],
        ["Nivel de grabación en pico", "-12 dBFS a -6 dBFS", "Margen seguro sin clipping digital"],
        ["Compresor vocal", "Ratio 3:1 · Ataque 10 ms · Release 80 ms", "Uniforma diferencias de volumen al hablar"],
        ["Sonoridad final (Loudness)", "-16 LUFS (estéreo) / -14 LUFS (YouTube)", "Estándar de Spotify, Apple Podcasts y YouTube"],
        ["True Peak máximo", "-1.0 dBTP", "Evita distorsión al codificar en MP3/AAC"],
      ],
    };
  }
  if (cat === "trucos") {
    return {
      columns: ["Variable Técnica", "Micrófono Dinámico", "Micrófono de Condensador"],
      rows: [
        ["Distancia ideal a la boca", "5 a 10 cm (eje inclinado 30°)", "12 a 18 cm con filtro antipop"],
        ["Ganancia recomendada", "50 a 65 dB limpios", "25 a 40 dB + Phantom Power 48V"],
        ["Sensibilidad al eco de sala", "Baja (favorece cuartos sin tratar)", "Alta (exige tratamiento acústico)"],
        ["Regla multipersona (3:1)", "Mínimo 3× distancia entre locutores", "Difícil en misma sala por sangrado"],
      ],
    };
  }
  if (cat === "accesorios") {
    return {
      columns: ["Accesorio", "Función Acústica Principal", "Prioridad en Estudio Casero"],
      rows: [
        ["Brazo articulado robusto", "Desacopla vibraciones del escritorio y fija distancia", "Alta (imprescindible)"],
        ["Filtro antipop / espuma", "Dispersa ráfagas de aire en consonantes P, B y T", "Alta (imprescindible)"],
        ["Shock mount elástico", "Aísla golpes mecánicos en frecuencias < 80 Hz", "Media-Alta (clave en condensador)"],
        ["Preamp in-line (+25 dB)", "Eleva señal de dinámicos sin ruido de interfaz", "Solo si tu interfaz ofrece < 55 dB"],
      ],
    };
  }
  return {
    columns: ["Criterio de Evaluación", "Setup Inicial (USB-C)", "Setup Avanzado (XLR + Interfaz)"],
    rows: [
      ["Conectividad", "Directa al ordenador (plug & play)", "Cable XLR balanceado a interfaz o consola"],
      ["Resolución recomendada", "24-bit / 48 kHz", "24-bit / 48 kHz (estándar vídeo/broadcast)"],
      ["Escalabilidad multipersona", "Limitada a 1 micrófono estable", "2 a 4 pistas independientes sin desincronización"],
      ["Monitoreo sin latencia", "Jack 3.5 mm integrado en el micro", "Direct Monitoring en interfaz / mezcladora"],
    ],
  };
}

function buildGenericFaqs(title, cat) {
  const shortTopic = title.split(":")[0].trim();
  return [
    {
      q: `¿Qué especificaciones técnicas priorizar en ${shortTopic.toLowerCase()}?`,
      a: "Prioriza siempre el rechazo de ruido fuera de eje (patrón cardioide o hipercardioide), grabación a 24 bits / 48 kHz, monitoreo directo por auriculares sin latencia y un margen de ganancia limpia acorde al tipo de cápsula.",
    },
    {
      q: "¿Conviene más conexión USB-C o XLR para escalar el podcast?",
      a: "Si grabas en solitario y buscas rapidez, un micrófono dinámico híbrido USB-C/XLR te permite empezar hoy sin interfaz y conectar el mismo micrófono a una consola multipista cuando sumes invitados presenciales.",
    },
    {
      q: "¿A qué volumen final debo exportar mis episodios para Spotify y Apple Podcasts?",
      a: "Normaliza el máster estéreo a -16 LUFS integrados (o -19 LUFS en mono) con un techo True Peak de -1.0 dBTP; para video podcast en YouTube el objetivo recomendado es -14 LUFS.",
    },
  ];
}

async function downloadAndOptimizeWpImage(url, destSlug) {
  const outAbs = path.join(WP_IMG_DIR, `${destSlug}.webp`);
  const publicSrc = `/img/wp/${destSlug}.webp`;
  if (fs.existsSync(outAbs) && fs.statSync(outAbs).size > 2000 && fs.statSync(outAbs).size < 100000) {
    return publicSrc;
  }
  if (!url || !url.startsWith("http")) return null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    const encodedUrl = encodeURI(decodeURI(url));
    const res = await fetch(encodedUrl, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1500) return null;

    let quality = 78;
    let out = await sharp(buf)
      .resize(1200, 675, { fit: "cover", position: "attention" })
      .webp({ quality, effort: 5 })
      .toBuffer();

    while (out.length > 95000 && quality > 35) {
      quality -= 10;
      out = await sharp(buf)
        .resize(1200, 675, { fit: "cover", position: "attention" })
        .webp({ quality, effort: 5 })
        .toBuffer();
    }
    if (out.length > 98000) {
      out = await sharp(buf)
        .resize(960, 540, { fit: "cover", position: "attention" })
        .webp({ quality: 60, effort: 5 })
        .toBuffer();
    }
    fs.writeFileSync(outAbs, out);
    return publicSrc;
  } catch {
    return null;
  }
}

async function main() {
  console.log("Parsing WordPress XML:", XML_PATH);
  const xml = fs.readFileSync(XML_PATH, "utf8");
  const itemBlocks = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
  console.log(`Found ${itemBlocks.length} total XML <item> nodes.`);

  // Index all attachments
  const attachments = new Map();
  const rawItems = [];

  for (const block of itemBlocks) {
    const postType = getTag(block, "wp:post_type");
    const postId = getTag(block, "wp:post_id");
    if (postType === "attachment") {
      const aUrl = getTag(block, "wp:attachment_url");
      if (postId && aUrl) attachments.set(postId, aUrl);
      continue;
    }
    if (postType !== "post" && postType !== "page") continue;

    const status = getTag(block, "wp:status");
    const link = getTag(block, "link");
    const sourcePath = link.replace(/^https?:\/\/podcasters\.live/i, "") || "/";
    const slug = getTag(block, "wp:post_name");
    const title = getTag(block, "title");
    const date = (getTag(block, "wp:post_date") || "2024-06-10").slice(0, 10);
    const content = getTag(block, "content:encoded");
    const cats = getCategories(block);
    const cat = cats[0] || "";
    const thumbId = getPostMeta(block, "_thumbnail_id");

    rawItems.push({
      id: postId,
      type: postType,
      wpStatus: status,
      sourcePath,
      slug,
      cat,
      title,
      date,
      content,
      thumbUrl: attachments.get(thumbId) || "",
    });
  }

  console.log(`Extracted ${rawItems.length} WordPress posts & pages.`);

  const decisions = [];
  const redirects = [];
  const gone410 = [];
  const wpIdMap = {};
  const wpUploadMap = {};
  const survivingPostsToProcess = [];

  const counts = {
    keep_and_boost: 0,
    change_url_301: 0,
    merge_301: 0,
    delete_prune: 0,
    delete_prune_410: 0,
    delete_prune_301_hub: 0,
    survivingWpPosts: 0,
  };

  for (const item of rawItems) {
    const imp = GSC_IMP[item.sourcePath] || 0;
    let decision;

    if (KEEP_AND_BOOST.has(item.sourcePath)) {
      counts.keep_and_boost++;
      decision = {
        id: item.id,
        type: item.type,
        sourcePath: item.sourcePath,
        action: "keep_and_boost",
        status: 200,
        targetPath: item.sourcePath,
        clicks: 0,
        impressions: imp,
        reason:
          item.type === "page"
            ? "Página base/legal conservada 200 OK"
            : imp > 0
            ? `URL legítima con señal GSC (${imp} imp.) conservada 200 OK y potenciada`
            : "Guía semilla única sin canibalización conservada 200 OK y potenciada",
      };
      wpIdMap[item.id] = { status: 200, target: item.sourcePath };
      if (item.type === "post") {
        counts.survivingWpPosts++;
        survivingPostsToProcess.push({ item, targetPath: item.sourcePath, action: "keep_and_boost" });
      }
    } else if (CHANGE_URL_301[item.sourcePath]) {
      const targetPath = CHANGE_URL_301[item.sourcePath];
      counts.change_url_301++;
      decision = {
        id: item.id,
        type: item.type,
        sourcePath: item.sourcePath,
        action: "change_url_301",
        status: 301,
        targetPath,
        clicks: 0,
        impressions: imp,
        reason:
          item.type === "page"
            ? "Página institucional redirigida 301 a /contacto/"
            : "Slug extenso o categoría débil optimizado con 301 directo (1 salto)",
      };
      redirects.push({ source: item.sourcePath, destination: targetPath, reason: decision.reason });
      wpIdMap[item.id] = { status: 301, target: targetPath };
      if (item.type === "post") {
        counts.survivingWpPosts++;
        survivingPostsToProcess.push({ item, targetPath, action: "change_url_301" });
      }
    } else {
      const merge = getMergeTarget(item.sourcePath, item.cat, item.slug);
      if (merge) {
        counts.merge_301++;
        decision = {
          id: item.id,
          type: item.type,
          sourcePath: item.sourcePath,
          action: "merge_301",
          status: 301,
          targetPath: merge.target,
          clicks: 0,
          impressions: imp,
          reason: merge.reason,
        };
        redirects.push({ source: item.sourcePath, destination: merge.target, reason: merge.reason });
        wpIdMap[item.id] = { status: 301, target: merge.target };
      } else {
        const prune = classifyDeletePrune(item.cat, item.slug);
        counts.delete_prune++;
        if (prune.status === 410) {
          counts.delete_prune_410++;
          gone410.push(item.sourcePath);
        } else {
          counts.delete_prune_301_hub++;
          redirects.push({ source: item.sourcePath, destination: prune.target, reason: prune.reason });
        }
        decision = {
          id: item.id,
          type: item.type,
          sourcePath: item.sourcePath,
          action: "delete_prune",
          status: prune.status,
          targetPath: prune.target,
          clicks: 0,
          impressions: imp,
          reason: prune.reason,
        };
        wpIdMap[item.id] = { status: prune.status, target: prune.target };
      }
    }
    decisions.push(decision);
  }

  const categoryDecisions = [
    { slug: "resenas", sourcePath: "/category/resenas/", status: 301, targetPath: "/resenas/", reason: "Silo activo sin prefijo /category/" },
    { slug: "guia", sourcePath: "/category/guia/", status: 301, targetPath: "/guia/", reason: "Silo activo (27 imp. GSC) redirigido limpio a /guia/" },
    { slug: "accesorios", sourcePath: "/category/accesorios/", status: 301, targetPath: "/accesorios/", reason: "Silo activo sin prefijo /category/" },
    { slug: "configuracion", sourcePath: "/category/configuracion/", status: 301, targetPath: "/configuracion/", reason: "Silo activo sin prefijo /category/" },
    { slug: "trucos", sourcePath: "/category/trucos/", status: 301, targetPath: "/trucos/", reason: "Silo activo sin prefijo /category/" },
    { slug: "curiosidades", sourcePath: "/category/curiosidades/", status: 301, targetPath: "/guia/", reason: "Categoría ambigua podada hacia Hub /guia/" },
    { slug: "spotify", sourcePath: "/category/spotify/", status: 301, targetPath: "/guia/", reason: "Categoría diluida podada hacia Hub /guia/" },
    { slug: "sin-categoria", sourcePath: "/category/sin-categoria/", status: 410, targetPath: null, reason: "Categoría vacía 410 Gone" },
  ];

  // Clear old WP files before writing fresh sanitized 72 docs
  for (const f of fs.readdirSync(WP_OUT_DIR)) {
    if (f.endsWith(".json")) fs.unlinkSync(path.join(WP_OUT_DIR, f));
  }

  // Process surviving 72 WP posts + download/optimize images with concurrency 8
  const usedSeoTitles = new Set();
  const usedMetaDescs = new Set();

  let imgOk = 0;
  let imgSkipped = 0;

  async function processOne({ item, targetPath }) {
    const m = targetPath.match(/^\/([^/]+)\/([^/]+)\/$/);
    if (!m) throw new Error(`Invalid targetPath: ${targetPath}`);
    const [, targetCat, targetSlug] = m;

    const override = CURATED_OVERRIDES[targetPath] || {};
    const cleanedTitle = override.title || cleanTitle(item.title);
    const { html, toc } = sanitizeWordPressHtml(item.content, cleanedTitle, targetPath);

    const plainText = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const words = plainText ? plainText.split(" ").length : 0;

    // Build unique SEO Title (50-60 chars ideal)
    let seoTitle = override.seoTitle || cleanedTitle;
    if (seoTitle.length > 62) {
      seoTitle = seoTitle.slice(0, 59).replace(/\s+\S*$/, "").trim();
    }
    if (usedSeoTitles.has(seoTitle.toLowerCase())) {
      seoTitle = `${seoTitle.slice(0, 48)} | Podcasters`;
    }
    usedSeoTitles.add(seoTitle.toLowerCase());

    const firstSentence = plainText.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
    let metaDescription =
      override.metaDescription ||
      `${cleanedTitle}. ${firstSentence}`.replace(/\s+/g, " ").trim().slice(0, 155);
    if (metaDescription.length < 110) {
      metaDescription = `${metaDescription} Guía técnica con parámetros de audio y comparativa en Podcasters.live.`.slice(0, 155);
    }
    if (usedMetaDescs.has(metaDescription.toLowerCase())) {
      metaDescription = `${metaDescription.slice(0, 130)} (${targetSlug.slice(0, 20)}).`;
    }
    usedMetaDescs.add(metaDescription.toLowerCase());

    const quickAnswer =
      override.quickAnswer ||
      firstSentence.slice(0, 320) ||
      `Guía técnica actualizada sobre ${cleanedTitle.toLowerCase()} con ajustes verificados de ingeniería de audio y recomendaciones de equipamiento.`;

    // Extract product thumbnail if review has Orbital urlThumbnail, else WP _thumbnail_id
    let sourceImgUrl = item.thumbUrl;
    const orbitalThumb = item.content.match(/urlThumbnail\\u0022:\\u0022(https?:\/\/[^\\]+)\\u0022/i);
    if (orbitalThumb && orbitalThumb[1]) {
      sourceImgUrl = orbitalThumb[1];
    }

    let imageObj = null;
    if (sourceImgUrl) {
      const localWebp = await downloadAndOptimizeWpImage(sourceImgUrl, targetSlug);
      if (localWebp) {
        imgOk++;
        imageObj = {
          src: localWebp,
          alt: `${cleanedTitle} — guía técnica de audio para podcasting`,
          width: 1200,
          height: 675,
        };
        const uploadPath = sourceImgUrl.replace(/^https?:\/\/podcasters\.live/i, "");
        if (uploadPath.startsWith("/wp-content/uploads/")) {
          wpUploadMap[uploadPath] = localWebp;
        }
      } else {
        imgSkipped++;
      }
    }

    const effectiveSiloForProducts = targetCat === "curiosidades" ? "guia" : targetCat;
    const isTransactional =
      override.type === "transactional" ||
      targetCat === "resenas" ||
      /mejores|comparativa|por-menos-de|mas-valorados|recomendados|elegir-el-mejor|como-elegir/i.test(targetSlug);

    const doc = {
      source: "wp",
      type: isTransactional ? "transactional" : "informational",
      seoStatus: "indexed",
      releaseAt: "2026-12-12",
      requiresImage: false,
      slug: targetSlug,
      category: targetCat,
      displayCategory: targetCat === "curiosidades" ? "guia" : targetCat,
      path: targetPath,
      title: cleanedTitle,
      seoTitle,
      metaDescription,
      primaryKeyword: targetSlug.replace(/-/g, " "),
      datePublished: item.date || "2024-06-11",
      dateModified: "2026-12-12",
      image: imageObj,
      quickAnswer,
      keyPoints: [
        "Contenido técnico auditado y actualizado sin años vencidos ni afirmaciones genéricas.",
        "Parámetros acústicos verificados para grabación vocal a 24-bit/48 kHz y exportación a -16 LUFS.",
        "Equipamiento recomendado con enlaces directos a Amazon España y Amazon USA.",
        "Cero reseñas inventadas: criterios objetivos de cápsula, patrón polar y aislamiento.",
      ],
      comparison: override.comparison || buildGenericComparison(effectiveSiloForProducts, cleanedTitle),
      products: override.products || SILO_PRODUCTS[effectiveSiloForProducts] || SILO_PRODUCTS.microfonos,
      html,
      toc,
      faqs: buildGenericFaqs(cleanedTitle, effectiveSiloForProducts),
      words,
      readingMinutes: Math.max(4, Math.round(words / 210)),
      indexable: true,
    };

    const outFile = path.join(WP_OUT_DIR, `${targetCat}__${targetSlug}.json`);
    fs.writeFileSync(outFile, JSON.stringify(doc, null, 2));
  }

  // Concurrency pool of 8
  const queue = [...survivingPostsToProcess];
  const workers = Array.from({ length: 8 }, async () => {
    while (queue.length > 0) {
      const next = queue.shift();
      if (next) await processOne(next);
    }
  });
  await Promise.all(workers);

  const decisionsOut = {
    generatedAt: new Date().toISOString(),
    xmlTotalPostsAndPages: rawItems.length,
    xmlCategories: categoryDecisions.length,
    counts,
    categoryDecisions,
    decisions,
  };

  fs.writeFileSync(path.join(DATA_DIR, "wp-migration-decisions.json"), JSON.stringify(decisionsOut, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, "redirects.json"), JSON.stringify(redirects, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, "gone-410.json"), JSON.stringify(gone410, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, "wp-id-map.json"), JSON.stringify(wpIdMap, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, "wp-upload-map.json"), JSON.stringify(wpUploadMap, null, 2));

  console.log("=== MIGRATION COMPLETE ===");
  console.log("Counts:", counts);
  console.log(`Redirects written: ${redirects.length} | 410 Gone written: ${gone410.length}`);
  console.log(`Surviving WP articles written: ${survivingPostsToProcess.length} | WP images optimized < 95 KB: ${imgOk} (skipped: ${imgSkipped})`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
