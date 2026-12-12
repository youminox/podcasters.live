#!/usr/bin/env node
/**
 * Builds data/seo-plan.json (JSONL: 1 object per line) for podcasters.live
 * Exact targets:
 *   - 800 transactional + 800 informational = 1,600 new articles
 *   - 0% cannibalization against all 72 surviving WP articles & 0% internal collisions
 *   - EXACTLY 20 transactional flagship articles with requiresImage: true (order 1..20, Day-1 indexed)
 *   - 20% Initial Active Wave = 320 new articles (160 trans [incl. 20 w/ image] + 160 info, releaseAt: 2026-12-12)
 *   - 80% Progressive ISR Vault = 1,280 new articles (640 trans + 640 info) at 10%/month (160/30d -> 5-6/day, 2026-12-13..2027-08-09)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WP_DIR = path.join(ROOT, "content", "wp");
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");

const LAUNCH_DATE = "2026-12-12";

function norm(s) {
  return (s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function slugify(s) {
  return norm(s)
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}

// Load all 72 surviving WP slugs & keywords for 0% cannibalization enforcement
const wpSlugs = new Set();
const wpKeywords = new Set();
for (const f of fs.readdirSync(WP_DIR).filter((x) => x.endsWith(".json"))) {
  const doc = JSON.parse(fs.readFileSync(path.join(WP_DIR, f), "utf8"));
  wpSlugs.add(doc.slug);
  wpKeywords.add(norm(doc.primaryKeyword || doc.slug.replace(/-/g, " ")));
}

// =========================================================================
// 20 FLAGSHIP TRANSACTIONAL ARTICLES WITH GENERATED REALISTIC PHOTOGRAPHY
// =========================================================================
const FLAGSHIP_20 = [
  // microfonos (5)
  {
    slug: "mejores-microfonos-dinamicos-xlr-podcast-profesional",
    category: "microfonos",
    primaryKeyword: "mejores micrófonos dinámicos XLR para podcast profesional",
    suggestedTitle: "Mejores Micrófonos Dinámicos XLR para Podcast Profesional: Comparativa Real",
    equipmentFocus: "Shure SM7dB, Shure SM7B, Electro-Voice RE20, Rode PodMic, Audio-Technica AT2040",
    imageSubject: "a matte-black broadcast dynamic XLR microphone suspended on a sturdy articulated studio boom arm with braided XLR cable beside a warm desk lamp",
    imageAltBase: "Micrófono dinámico XLR profesional de estudio montado en brazo articulado",
  },
  {
    slug: "mejores-microfonos-usb-c-xlr-hibridos-podcast",
    category: "microfonos",
    primaryKeyword: "mejores micrófonos híbridos USB-C y XLR para podcast",
    suggestedTitle: "Mejores Micrófonos Híbridos USB-C y XLR para Podcast: Guía de Compra",
    equipmentFocus: "Shure MV7+, Rode PodMic USB, Maono PD400X, Fifine K688, Samson Q9U",
    imageSubject: "a sleek modern dual USB-C and XLR podcast dynamic microphone mounted on a low-profile studio desk arm with subtle illuminated gain ring",
    imageAltBase: "Micrófono híbrido USB-C y XLR de podcast en brazo de perfil bajo",
  },
  {
    slug: "mejores-microfonos-podcast-habitaciones-con-eco",
    category: "microfonos",
    primaryKeyword: "mejores micrófonos para podcast en habitaciones con eco",
    suggestedTitle: "Mejores Micrófonos para Podcast en Habitaciones con Eco sin Insonorizar",
    equipmentFocus: "Shure MV7+, Audio-Technica AT2040, Rode Procaster, Samson Q2U, Shure SM58",
    imageSubject: "a compact dynamic cardioid broadcast microphone with thick acoustic foam windscreen positioned closely over a minimalist wooden apartment desk",
    imageAltBase: "Micrófono dinámico cardioide con espuma antipop para habitaciones domésticas con eco",
  },
  {
    slug: "mejores-microfonos-inalambricos-lavalier-entrevistas-podcast",
    category: "microfonos",
    primaryKeyword: "mejores micrófonos inalámbricos lavalier para entrevistas y podcast",
    suggestedTitle: "Mejores Micrófonos Inalámbricos Lavalier de 32-Bit para Entrevistas",
    equipmentFocus: "Rode Wireless Pro, DJI Mic 2, Hollyland Lark Max, Shure MoveMic Two, Saramonic Blink500 ProX",
    imageSubject: "two ultra-compact matte-black wireless clip-on transmitter microphones resting beside their open charging case and furry deadcat windshields on oak wood",
    imageAltBase: "Kit de micrófonos inalámbricos lavalier con estuche de carga y paravientos",
  },
  {
    slug: "mejores-microfonos-condensador-estudio-locucion-podcast",
    category: "microfonos",
    primaryKeyword: "mejores micrófonos de condensador de estudio para locución y podcast",
    suggestedTitle: "Mejores Micrófonos de Condensador de Estudio para Locución y Podcast",
    equipmentFocus: "Rode NT1 5ª Gen, Audio-Technica AT2020, Neumann TLM 102, Lewitt LCT 440 Pure, Aston Origin",
    imageSubject: "a large-diaphragm matte-black studio condenser microphone inside a metal elastic shock mount with curved dual-mesh pop filter in an acoustic booth",
    imageAltBase: "Micrófono de condensador de diafragma grande con shock mount y filtro antipop",
  },
  // interfaces-y-consolas (4)
  {
    slug: "mejores-consolas-mezcladoras-podcast-multipista",
    category: "interfaces-y-consolas",
    primaryKeyword: "mejores consolas mezcladoras para podcast multipista",
    suggestedTitle: "Mejores Consolas y Mezcladoras para Podcast Multipista: Comparativa Pro",
    equipmentFocus: "Rodecaster Pro II, Rodecaster Duo, Mackie DLZ Creator, Tascam Mixcast 4, Zoom PodTrak P8",
    imageSubject: "a modern digital podcast production console with smooth motorized faders, illuminated silicone sound pads, and four XLR inputs plugged in on a studio desk",
    imageAltBase: "Consola mezcladora digital multipista para producción de podcast",
  },
  {
    slug: "mejores-interfaces-audio-xlr-dos-microfonos-podcast",
    category: "interfaces-y-consolas",
    primaryKeyword: "mejores interfaces de audio XLR para dos micrófonos de podcast",
    suggestedTitle: "Mejores Interfaces de Audio XLR para 2 Micrófonos de Podcast",
    equipmentFocus: "Focusrite Scarlett 2i2 4ª Gen, MOTU M2, Universal Audio Volt 2, SSL 2+, Audient iD14 MKII",
    imageSubject: "a sleek anodized aluminum two-channel USB-C audio interface with brushed metal gain knobs and two plugged XLR microphone cables on a walnut desk",
    imageAltBase: "Interfaz de audio USB-C de dos entradas XLR para podcast en dúo",
  },
  {
    slug: "mejores-interfaces-audio-cuatro-microfonos-mesa-podcast",
    category: "interfaces-y-consolas",
    primaryKeyword: "mejores interfaces de audio para 4 micrófonos de podcast",
    suggestedTitle: "Mejores Interfaces de Audio para 4 Micrófonos y Mesas de Podcast",
    equipmentFocus: "Focusrite Scarlett 18i8, Behringer UMC404HD, MOTU M4, Audient EVO 8, PreSonus Studio 68c",
    imageSubject: "a four-channel rack-style desktop audio interface with four Neutrik combo XLR inputs connected to color-coded studio cables and rotary gain dials",
    imageAltBase: "Interfaz de audio de cuatro canales XLR para podcasts grupales",
  },
  {
    slug: "mejores-grabadoras-portatiles-multipista-podcast-exteriores",
    category: "interfaces-y-consolas",
    primaryKeyword: "mejores grabadoras portátiles multipista para podcast en exteriores",
    suggestedTitle: "Mejores Grabadoras Portátiles Multipista 32-Bit para Podcast en Campo",
    equipmentFocus: "Zoom PodTrak P4, Zoom H6 Essential, Tascam Portacapture X8, Zoom H4 Essential, Tascam DR-40X",
    imageSubject: "a rugged compact portable multitrack field audio recorder with dual XLR inputs, physical gain wheels, and studio headphones coiled beside it",
    imageAltBase: "Grabadora portátil multipista con entradas XLR para entrevistas en exteriores",
  },
  // resenas (3)
  {
    slug: "shure-sm7db-vs-rode-podmic-usb-comparativa-podcast",
    category: "resenas",
    primaryKeyword: "Shure SM7dB vs Rode PodMic USB comparativa",
    suggestedTitle: "Shure SM7dB vs Rode PodMic USB: Duelo Acústico Real para Podcast",
    equipmentFocus: "Shure SM7dB, Rode PodMic USB, Shure MV7+",
    imageSubject: "two distinct matte-black dynamic broadcast microphones mounted side by side on twin studio boom arms facing each other over an oak podcast desk",
    imageAltBase: "Comparativa visual de dos micrófonos dinámicos broadcast en estudio",
  },
  {
    slug: "rodecaster-pro-2-vs-rodecaster-duo-cual-elegir",
    category: "resenas",
    primaryKeyword: "Rodecaster Pro II vs Rodecaster Duo cuál elegir",
    suggestedTitle: "Rodecaster Pro II vs Rodecaster Duo: Diferencias Reales y Cuál Elegir",
    equipmentFocus: "Rodecaster Pro II, Rodecaster Duo, Mackie DLZ Creator XS",
    imageSubject: "a compact desktop broadcast mixer console beside closed-back studio headphones and a heavy dynamic microphone on a dark charcoal podcast table",
    imageAltBase: "Estación de producción broadcast compacta para podcast de dos a cuatro voces",
  },
  {
    slug: "focusrite-scarlett-2i2-4a-gen-vs-motu-m2-podcast",
    category: "resenas",
    primaryKeyword: "Focusrite Scarlett 2i2 4ª Gen vs MOTU M2 para podcast",
    suggestedTitle: "Focusrite Scarlett 2i2 4ª Gen vs MOTU M2: Ganancia, EIN y Veredicto",
    equipmentFocus: "Focusrite Scarlett 2i2 4ª Gen, MOTU M2, Universal Audio Volt 276",
    imageSubject: "two compact metal desktop USB-C audio interfaces positioned beside balanced XLR connectors and studio monitor headphones on a sound engineer desk",
    imageAltBase: "Comparativa de interfaces de audio de dos canales sobre escritorio de estudio",
  },
  // accesorios (2)
  {
    slug: "mejores-brazos-articulados-perfil-bajo-microfono-podcast",
    category: "accesorios",
    primaryKeyword: "mejores brazos articulados de perfil bajo para micrófono de podcast",
    suggestedTitle: "Mejores Brazos Articulados de Perfil Bajo para Video Podcast y Escritorio",
    equipmentFocus: "Elgato Wave Mic Arm LP, Rode PSA1+, Fifine BM88, Gator Frameworks 4000, Sensic SA-30",
    imageSubject: "a precision-machined low-profile horizontal black aluminum microphone boom arm clamped cleanly to a walnut desk supporting a broadcast microphone",
    imageAltBase: "Brazo articulado de perfil bajo en aluminio negro para micrófono de podcast",
  },
  {
    slug: "mejores-preamplificadores-inline-cloudlifter-fethead-microfono",
    category: "accesorios",
    primaryKeyword: "mejores preamplificadores in-line Cloudlifter y FetHead para micrófono",
    suggestedTitle: "Mejores Preamplificadores In-Line (+25 dB): Cloudlifter vs FetHead vs DM1",
    equipmentFocus: "Cloudlifter CL-1, Triton Audio FetHead, sE Electronics DM1 Dynamite, Klark Teknik CM-1, Soyuz Launcher",
    imageSubject: "a compact cylindrical metallic inline XLR microphone preamplifier connected directly between a heavy broadcast dynamic microphone and a braided XLR cable",
    imageAltBase: "Preamplificador in-line XLR conectado a micrófono dinámico de estudio",
  },
  // auriculares-y-monitoreo (2)
  {
    slug: "mejores-auriculares-cerrados-monitoreo-podcast-sin-fuga",
    category: "auriculares-y-monitoreo",
    primaryKeyword: "mejores auriculares cerrados de monitoreo para podcast sin fuga",
    suggestedTitle: "Mejores Auriculares Cerrados de Monitoreo para Podcast sin Fuga de Sonido",
    equipmentFocus: "Sony MDR-7506, Audio-Technica ATH-M40x, Beyerdynamic DT 770 Pro 80 Ohm, Sennheiser HD 280 Pro, Rode NTH-100",
    imageSubject: "a pair of professional closed-back circumaural studio monitoring headphones with plush black earcups and coiled cable resting on a mixing desk",
    imageAltBase: "Auriculares cerrados profesionales de monitoreo para estudio de podcast",
  },
  {
    slug: "mejores-amplificadores-auriculares-cuatro-canales-podcast",
    category: "auriculares-y-monitoreo",
    primaryKeyword: "mejores amplificadores de auriculares de 4 canales para podcast",
    suggestedTitle: "Mejores Amplificadores y Distribuidores de Auriculares de 4 Canales",
    equipmentFocus: "Mackie HM-4, Behringer HA400, PreSonus HP4, Sterling Audio SHA4, ART HeadAmp4",
    imageSubject: "a compact black metal four-channel headphone distribution amplifier with four rotary volume knobs and four TRS headphone plugs connected cleanly",
    imageAltBase: "Amplificador distribuidor de auriculares de cuatro canales para invitados",
  },
  // acustica-y-estudio (2)
  {
    slug: "mejores-paneles-acusticos-trampas-graves-estudio-podcast",
    category: "acustica-y-estudio",
    primaryKeyword: "mejores paneles acústicos y trampas de graves para estudio de podcast",
    suggestedTitle: "Mejores Paneles Acústicos y Trampas de Graves para Estudio de Podcast en Casa",
    equipmentFocus: "Paneles lana de roca 50mm, Elgato Wave Panels, TroyStudio alta densidad, Trampas de graves esquina, Cortina acústica pesada",
    imageSubject: "a modern home podcast studio corner featuring architectural ribbed wood acoustic panels and fabric-wrapped broadband sound absorber panels behind a desk",
    imageAltBase: "Paneles acústicos de absorción y difusión instalados en estudio casero de podcast",
  },
  {
    slug: "mejores-mesas-escritorios-estudio-podcast-dos-cuatro-voces",
    category: "acustica-y-estudio",
    primaryKeyword: "mejores mesas y escritorios para estudio de podcast de 2 a 4 voces",
    suggestedTitle: "Mejores Mesas y Escritorios para Estudio de Podcast de 2 a 4 Locutores",
    equipmentFocus: "Mesa ovalada broadcast, Escritorio elevable macizo, Pasacables XLR empotrados, Sillas silenciosas sin crujidos",
    imageSubject: "a spacious walnut podcast interview table fitted with two opposing broadcast microphones on boom arms, studio headphones, and clean cable management",
    imageAltBase: "Mesa de estudio de podcast preparada para entrevistas con dos micrófonos",
  },
  // video-podcast-streaming (2)
  {
    slug: "mejores-camaras-video-podcast-4k-sin-sobrecalentamiento",
    category: "video-podcast-streaming",
    primaryKeyword: "mejores cámaras para video podcast 4K sin sobrecalentamiento",
    suggestedTitle: "Mejores Cámaras 4K para Video Podcast Sin Límite ni Sobrecalentamiento",
    equipmentFocus: "Sony ZV-E10 II, Sony FX30, Canon EOS R50, Panasonic Lumix G95, Sony ZV-1 II",
    imageSubject: "a matte-black mirrorless 4K studio video camera mounted on a sturdy desk tripod with prime lens aimed toward a warm illuminated podcast desk",
    imageAltBase: "Cámara mirrorless 4K montada en trípode para grabación de video podcast",
  },
  {
    slug: "mejores-kits-iluminacion-capturadoras-video-podcast-streaming",
    category: "video-podcast-streaming",
    primaryKeyword: "mejores kits de iluminación y capturadoras HDMI para video podcast",
    suggestedTitle: "Mejores Kits de Iluminación COB y Capturadoras HDMI 4K para Video Podcast",
    equipmentFocus: "Amaran 60d S + Softbox, Elgato Key Light Air, Elgato Cam Link 4K, Blackmagic ATEM Mini Pro ISO",
    imageSubject: "a professional bi-color COB studio LED light inside an octagonal softbox diffuser illuminating a modern video podcast desk with HDMI switcher",
    imageAltBase: "Iluminación COB con softbox y conmutador de video en estudio de podcast",
  },
];

// =========================================================================
// STRUCTURED TOPIC BLUEPRINTS TO GENERATE EXACTLY 1,600 ZERO-CANNIBALIZATION ITEMS
// Quotas per silo:
//   microfonos:              110 trans (incl 5 flagship) + 90 info
//   interfaces-y-consolas:   100 trans (incl 4 flagship) + 85 info
//   resenas:                  95 trans (incl 3 flagship) + 45 info
//   accesorios:               85 trans (incl 2 flagship) + 65 info
//   auriculares-y-monitoreo:  80 trans (incl 2 flagship) + 65 info
//   acustica-y-estudio:       75 trans (incl 2 flagship) + 85 info
//   video-podcast-streaming:  95 trans (incl 2 flagship) + 85 info
//   configuracion:            55 trans (0 flagship)      + 105 info
//   trucos:                   45 trans (0 flagship)      + 95 info
//   guia:                     60 trans (0 flagship)      + 80 info
// =========================================================================

const QUOTAS = {
  microfonos: { trans: 110, info: 90 },
  "interfaces-y-consolas": { trans: 100, info: 85 },
  resenas: { trans: 95, info: 45 },
  accesorios: { trans: 85, info: 65 },
  "auriculares-y-monitoreo": { trans: 80, info: 65 },
  "acustica-y-estudio": { trans: 75, info: 85 },
  "video-podcast-streaming": { trans: 95, info: 85 },
  configuracion: { trans: 55, info: 105 },
  trucos: { trans: 45, info: 95 },
  guia: { trans: 60, info: 80 },
};

function generateCandidatesForSilo(silo) {
  const trans = [];
  const info = [];

  const addT = (slug, kw, title, focus, audience = "podcasters y creadores") =>
    trans.push({ slug: slugify(slug), category: silo, type: "transactional", primaryKeyword: kw, suggestedTitle: title, equipmentFocus: focus, audience });
  const addI = (slug, kw, title, focus, audience = "podcasters y técnicos de audio") =>
    info.push({ slug: slugify(slug), category: silo, type: "informational", primaryKeyword: kw, suggestedTitle: title, equipmentFocus: focus, audience });

  if (silo === "microfonos") {
    const micCategories = [
      ["dinamicos-xlr-economicos", "micrófonos dinámicos XLR económicos", "Behringer XM8500, Shure SM58, Samson Q2U, Audio-Technica AT2040"],
      ["dinamicos-usb-c", "micrófonos dinámicos USB-C", "Shure MV7+, Rode PodMic USB, Fifine K688, Maono PD200X"],
      ["broadcast-gama-alta", "micrófonos broadcast de gama alta", "Shure SM7dB, Electro-Voice RE20, Heil PR40, Neumann BCM 705"],
      ["condensador-xlr-voz", "micrófonos de condensador XLR para voz", "Rode NT1 5ª Gen, Audio-Technica AT2020, Lewitt LCT 440 Pure, Aston Origin"],
      ["condensador-usb-estudio", "micrófonos de condensador USB para estudio", "Rode NT-USB+, Elgato Wave:3, Audio-Technica AT2020USB-X, Shure MV51"],
      ["inalambricos-solapa-32-bit", "micrófonos inalámbricos de solapa 32-bit", "Rode Wireless Pro, DJI Mic 2, Hollyland Lark Max, Shure MoveMic"],
      ["shotgun-canon-video-podcast", "micrófonos shotgun de cañón para video podcast", "Rode NTG5, Sennheiser MKH 416, Deity S-Mic 2S, Audio-Technica AT875R"],
      ["hipercardioides-mesas-grupales", "micrófonos hipercardioides para mesas grupales", "Audio-Technica AT2040, sE Electronics DynaCaster, Audix OM5, Telefunken M80"],
      ["mano-entrevistas-calle", "micrófonos de mano para entrevistas en calle", "Rode Reporter, Shure SM58, Sennheiser MD 46, Electro-Voice RE50N/D-B"],
      ["compactos-viaje-podcast-movil", "micrófonos compactos de viaje para podcast móvil", "Shure MV88+, Rode VideoMic GO II, Samson Q2U, DJI Mic 2"],
      ["low-profile-camara-oculta", "micrófonos discretos fuera de plano para video", "Sennheiser MKH 50, Audio-Technica AT4053b, Rode NTG4+, Deity D3 Pro"],
      ["voces-graves-baritono", "micrófonos para voces graves y barítonos", "Electro-Voice RE20, Heil PR40, Rode Procaster, Shure MV7+"],
      ["voces-agudas-femeninas", "micrófonos para voces agudas y femeninas", "Shure SM7dB, Rode NT1 5ª Gen, Neumann TLM 102, Aston Spirit"],
      ["asmr-narracion-ficcion", "micrófonos estéreo para ASMR y ficción sonora", "Rode NT5 Par Estéreo, Zoom H6 Essential, Shure MV88+, Lewitt LCT 140 AIR"],
      ["gaming-streaming-discord-podcast", "micrófonos para podcast y streaming en Twitch", "Elgato Wave:3, Shure MV7+, Fifine AM8, Rode XDM-100"],
    ];
    const priceProfiles = [
      ["menos-de-50-dolares", "por menos de 50 dólares", "presupuesto mínimo"],
      ["menos-de-150-dolares", "por menos de 150 dólares", "calidad-precio inicial"],
      ["menos-de-300-dolares", "por menos de 300 dólares", "gama media pro"],
      ["gama-profesional", "de gama profesional broadcast", "estudios dedicados"],
      ["calidad-precio", "calidad precio recomendados", "inversión inteligente"],
      ["para-dos-personas", "en pack para 2 locutores", "podcasts de entrevistas"],
      ["para-cuatro-personas", "para mesa de 4 personas", "tertulias presenciales"],
    ];
    for (const [mSlug, mKw, focus] of micCategories) {
      for (const [pSlug, pKw, aud] of priceProfiles) {
        addT(
          `mejores-${mSlug}-${pSlug}`,
          `mejores ${mKw} ${pKw}`,
          `Mejores ${mKw.charAt(0).toUpperCase() + mKw.slice(1)} ${pKw}: Comparativa Técnica`,
          focus,
          aud
        );
      }
    }

    const infoTopics = [
      ["diferencia-microfono-dinamico-vs-condensador-acustica", "diferencia entre micrófono dinámico y condensador en habitaciones sin tratar", "Dinámicos vs Condensador"],
      ["que-es-patron-polar-cardioide-hipercardioide-supercardioide", "patrón polar cardioide vs hipercardioide y supercardioide en podcast", "Patrones polares"],
      ["que-es-patron-bidireccional-figura-8-entrevistas", "cuándo usar patrón polar bidireccional figura en 8 para entrevistas", "Figura en 8"],
      ["efecto-proximidad-microfonos-dinamicos-como-controlarlo", "cómo funciona el efecto de proximidad en micrófonos de voz", "Efecto de proximidad"],
      ["sensibilidad-microfono-dbv-mv-pa-como-interpretar", "cómo leer la sensibilidad en dBV y mV/Pa al comprar un micrófono", "Sensibilidad dBV"],
      ["impedancia-salida-microfono-xlr-ohmios-preamp", "qué importancia tiene la impedancia de salida en ohmios en un micrófono XLR", "Impedancia XLR"],
      ["ruido-propio-dba-microfonos-condensador-que-significa", "qué es el ruido propio en dBA y cuánto afecta a la locución", "Self-noise dBA"],
      ["spl-maximo-microfono-voces-potentes-distorsion", "qué es el SPL máximo y cuándo satura la cápsula con voces fuertes", "SPL Máximo"],
      ["alimentacion-phantom-48v-cuando-activar-y-riesgos", "cuándo activar Phantom Power 48V y qué micrófonos pueden dañarse", "Phantom Power 48V"],
      ["microfonos-cinta-ribbon-podcast-ventajas-inconvenientes", "micrófonos de cinta ribbon para locución: ventajas y requisitos de preamp", "Cápsulas Ribbon"],
      ["que-es-grabacion-32-bit-float-microfonos-inalambricos", "cómo funciona la grabación 32-bit float en micrófonos inalámbricos y grabadoras", "32-bit Float"],
      ["microfono-usb-24-bit-vs-16-bit-diferencia-audible", "diferencia real entre grabar a 24 bits y 16 bits en un podcast", "Profundidad de bits"],
      ["frecuencia-muestreo-441-khz-vs-48-khz-podcast-video", "44.1 kHz vs 48 kHz: qué frecuencia de muestreo elegir para audio y video", "Sample rate kHz"],
      ["rechazo-fuera-de-eje-off-axis-salas-eco", "cómo medir el rechazo fuera de eje para eliminar eco sin insonorizar", "Off-axis rejection"],
      ["blindaje-humbucking-coil-evitar-zumbido-electrico", "qué es la bobina humbucking contra interferencias electromagnéticas", "Blindaje EMI"],
      ["por-que-dos-microfonos-usb-fallan-mismo-pc", "por qué conectar dos micrófonos USB a la vez provoca desfase y cómo evitarlo", "Multipista USB"],
      ["microfono-lavalier-omnidireccional-vs-cardioide-ropa", "lavalier omnidireccional vs cardioide: cuál evita más roce de ropa", "Lavalier polar"],
      ["microfono-shotgun-interiores-por-que-suena-hueco", "por qué un micrófono shotgun puede sonar hueco en habitaciones con paredes lisas", "Tubo de interferencia"],
      ["como-elegir-microfono-segun-timbre-de-voz", "cómo elegir micrófono según timbre vocal grave, medio o sibilante", "Curva de presencia"],
      ["cuando-actualizar-microfono-usb-a-xlr-profesional", "cuándo merece la pena dar el salto de micrófono USB a sistema XLR", "Upgrade USB a XLR"],
    ];
    const infoAngles = [
      ["guia-ingenieria", "explicado con parámetros acústicos", "guía técnica"],
      ["errores-comunes", "errores frecuentes que arruinan la toma", "solución práctica"],
      ["pruebas-en-casa", "cómo comprobarlo en tu estudio casero", "test doméstico"],
      ["tabla-valores", "valores de referencia y rangos ideales", "ficha de referencia"],
      ["podcast-entrevistas", "aplicado a mesas con varios invitados", "entrevistas"],
    ];
    for (const [tSlug, tKw, focus] of infoTopics) {
      addI(tSlug, tKw, `${tKw.charAt(0).toUpperCase() + tKw.slice(1)}: Guía Técnica`, focus);
      for (const [aSlug, aKw, aud] of infoAngles) {
        addI(
          `${tSlug}-${aSlug}`,
          `${tKw} (${aKw})`,
          `${tKw.charAt(0).toUpperCase() + tKw.slice(1)}: ${aKw.charAt(0).toUpperCase() + aKw.slice(1)}`,
          focus,
          aud
        );
      }
    }
  } else if (silo === "interfaces-y-consolas") {
    const hwTypes = [
      ["interfaces-usb-c-1-entrada-xlr", "interfaces USB-C de 1 entrada XLR", "Focusrite Scarlett Solo 4ª Gen, UA Volt 1, Audient iD4 MKII, Arturia MiniFuse 1"],
      ["interfaces-xlr-alta-ganancia-sm7b", "interfaces XLR con más de 65 dB de ganancia para SM7B", "Focusrite Scarlett 4ª Gen, SSL 2+ MKII, Audient iD14, Rode AI-1, MOTU M2"],
      ["interfaces-loopback-streaming-entrevistas", "interfaces de audio con loopback nativo para streaming", "MOTU M2, Audient EVO 4, Arturia MiniFuse 2, Focusrite Scarlett 4ª Gen"],
      ["interfaces-ios-android-ipad-podcast", "interfaces de audio compatibles con iPad y móvil USB-C", "UA Volt 2, Rode AI-Micro, Audient EVO 4, Focusrite Scarlett 2i2"],
      ["consolas-podcast-bluetooth-mix-minus", "consolas de podcast con Bluetooth y mix-minus integrado", "Rodecaster Duo, Rodecaster Pro II, Mackie DLZ Creator, Tascam Mixcast 4"],
      ["mezcladoras-analogicas-usb-podcast", "mezcladoras analógicas con salida USB multipista", "Yamaha MG10XU, Mackie ProFX10v3+, Soundcraft Notepad-12FX, Allen & Heath ZEDi-10"],
      ["interfaces-dsp-efectos-tiempo-real", "interfaces con DSP integrado para compresión y EQ en vivo", "Universal Audio Apollo Solo, Rode Streamer X, Elgato Wave XLR, Antelope Zen Go"],
      ["interfaces-multipista-6-8-microfonos", "interfaces de 6 a 8 entradas XLR para estudios grandes", "Focusrite Scarlett 18i20, Behringer UMC1820, Audient EVO 16, Tascam US-16x08"],
      ["interfaces-economicas-principiantes-xlr", "interfaces de audio XLR económicas calidad precio", "Behringer UMC202HD, Arturia MiniFuse 1, M-Audio M-Track Solo, Steinberg IXO12"],
      ["grabadoras-sd-autonomas-sin-ordenador", "grabadoras autónomas en tarjeta SD para podcast sin PC", "Zoom PodTrak P4, Zoom PodTrak P8, Rodecaster Duo, Tascam Mixcast 4"],
      ["interfaces-compactas-preamp-xlr-usb", "mini interfaces de un canal para micrófono dinámico", "Elgato Wave XLR, Rode AI-1, Shure MVX2U, Audient EVO 4"],
      ["consolas-video-audio-hibridas-streaming", "consolas híbridas de audio XLR y captura HDMI", "Rode Streamer X, Roland Bridge Cast, Yamaha ZG02, Elgato Stream Deck + XLR"],
    ];
    const qualifiers = [
      ["calidad-precio", "mejor relación calidad precio"],
      ["menos-de-150-dolares", "por menos de 150 dólares"],
      ["menos-de-300-dolares", "por menos de 300 dólares"],
      ["para-estudio-casero", "para estudio casero"],
      ["para-entrevistas-remotas", "para entrevistas remotas y Zoom"],
      ["bajo-ruido-ein", "con menor ruido de fondo EIN"],
      ["doble-salida-auriculares", "con doble salida de auriculares"],
      ["para-mac-y-windows", "estables en Windows ASIO y macOS"],
    ];
    for (const [hSlug, hKw, focus] of hwTypes) {
      for (const [qSlug, qKw] of qualifiers) {
        addT(
          `mejores-${hSlug}-${qSlug}`,
          `mejores ${hKw} ${qKw}`,
          `Mejores ${hKw.charAt(0).toUpperCase() + hKw.slice(1)} ${qKw}: Comparativa`,
          focus
        );
      }
    }

    const infoTopics = [
      ["que-es-ein-preamplificador-microfono-dbu", "qué es el EIN en una interfaz de audio y por qué importa", "EIN dBu"],
      ["cuanta-ganancia-db-necesita-tu-interfaz-segun-microfono", "cuántos dB de ganancia necesita tu interfaz según el micrófono", "Ganancia dB"],
      ["como-funciona-mix-minus-evitar-eco-llamadas-podcast", "qué es el mix-minus y cómo evita el eco en entrevistas telefónicas", "Mix-Minus"],
      ["que-es-loopback-interfaz-audio-streaming-podcast", "cómo configurar el loopback en tu interfaz para grabar llamadas y música", "Loopback"],
      ["monitoreo-directo-zero-latency-como-usarlo", "cómo funciona el monitoreo directo sin latencia en interfaces XLR", "Direct Monitoring"],
      ["interfaz-audio-vs-consola-podcast-diferencias-clave", "interfaz de audio vs consola de podcast: cuándo conviene cada una", "Interfaz vs Consola"],
      ["interfaz-usb-bus-powered-vs-fuente-externa", "interfaces alimentadas por USB vs corriente externa: estabilidad 48V", "Alimentación USB"],
      ["drivers-asio-windows-vs-coreaudio-mac-latencia", "drivers ASIO en Windows vs CoreAudio en Mac: configurar tamaño de búfer", "ASIO vs CoreAudio"],
      ["grabacion-multipista-estereo-vs-pistas-separadas", "por qué grabar pistas separadas en lugar de una mezcla estéreo", "Multipista WAV"],
      ["que-es-auto-gain-clip-safe-interfaces-modernas", "cómo funcionan Auto Gain y Clip Safe para evitar saturaciones en directo", "Auto Gain"],
      ["conectar-dos-interfaces-usb-mismo-ordenador-agregado", "por qué evitar unir dos interfaces USB y cómo hacerlo en macOS si urge", "Dispositivo agregado"],
      ["impedancia-salida-auriculares-interfaz-audio", "cómo saber si tu interfaz puede mover auriculares de 250 Ohmios", "Salida auriculares"],
      ["grabar-podcast-directo-tarjeta-sd-sin-pc", "ventajas de grabar backup simultáneo en tarjeta SD y ordenador", "Backup SD"],
      ["como-evitar-bucle-de-tierra-zumbido-interfaz-usb", "cómo eliminar el zumbido de bucle de tierra en interfaces y consolas USB", "Ground Loop"],
      ["calibrar-niveles-entrada-dbfs-antes-grabar-entrevista", "cómo ajustar el gain staging entre -18 y -12 dBFS antes de grabar", "Gain Staging"],
      ["diferencia-preamplificador-clase-a-vs-digital", "preamplificadores analógicos clase A vs ganancia digital en consolas", "Preamps Clase A"],
      ["conectar-consola-podcast-camara-sincronizacion-audio", "cómo enviar mezcla limpia desde consola a cámara sin ruido de piso", "Line-out a cámara"],
    ];
    const infoMod = [
      ["guia-practica", "guía técnica paso a paso"],
      ["errores-configuracion", "errores de configuración más comunes"],
      ["calculo-parametros", "parámetros y tabla de valores reales"],
      ["entrevistas-multipersona", "en estudios de 2 a 4 voces"],
    ];
    for (const [tSlug, tKw, focus] of infoTopics) {
      addI(tSlug, tKw, `${tKw.charAt(0).toUpperCase() + tKw.slice(1)}: Explicación Técnica`, focus);
      for (const [mSlug, mKw] of infoMod) {
        addI(`${tSlug}-${mSlug}`, `${tKw} — ${mKw}`, `${tKw.charAt(0).toUpperCase() + tKw.slice(1)}: ${mKw.charAt(0).toUpperCase() + mKw.slice(1)}`, focus);
      }
    }
  } else if (silo === "resenas") {
    const models = [
      ["shure-sm7b", "Shure SM7B"],
      ["shure-sm7db", "Shure SM7dB"],
      ["shure-mv7-plus", "Shure MV7+"],
      ["rode-podmic-xlr", "Rode PodMic XLR"],
      ["rode-podmic-usb", "Rode PodMic USB"],
      ["electro-voice-re20", "Electro-Voice RE20"],
      ["audio-technica-at2040", "Audio-Technica AT2040"],
      ["audio-technica-at2020", "Audio-Technica AT2020"],
      ["samson-q2u", "Samson Q2U"],
      ["samson-q9u", "Samson Q9U"],
      ["fifine-k688", "Fifine K688"],
      ["maono-pd400x", "Maono PD400X"],
      ["maono-pd200x", "Maono PD200X"],
      ["rode-nt1-5a-gen", "Rode NT1 5ª Gen"],
      ["rode-procaster", "Rode Procaster"],
      ["elgato-wave-3", "Elgato Wave:3"],
      ["heil-pr40", "Heil PR40"],
      ["se-dynacaster-dcm8", "sE DynaCaster DCM8"],
      ["lewitt-lct-440-pure", "Lewitt LCT 440 Pure"],
      ["dji-mic-2", "DJI Mic 2"],
      ["rode-wireless-pro", "Rode Wireless Pro"],
      ["hollyland-lark-max", "Hollyland Lark Max"],
      ["focusrite-scarlett-2i2-4a-gen", "Focusrite Scarlett 2i2 4ª Gen"],
      ["focusrite-scarlett-solo-4a-gen", "Focusrite Scarlett Solo 4ª Gen"],
      ["motu-m2", "MOTU M2"],
      ["motu-m4", "MOTU M4"],
      ["universal-audio-volt-2", "Universal Audio Volt 2"],
      ["ssl-2-plus-mk2", "SSL 2+ MKII"],
      ["audient-id4-mk2", "Audient iD4 MKII"],
      ["audient-evo-4", "Audient EVO 4"],
      ["rodecaster-pro-2", "Rodecaster Pro II"],
      ["rodecaster-duo", "Rodecaster Duo"],
      ["zoom-podtrak-p4", "Zoom PodTrak P4"],
      ["zoom-podtrak-p8", "Zoom PodTrak P8"],
      ["zoom-h6-essential", "Zoom H6 Essential"],
      ["mackie-dlz-creator", "Mackie DLZ Creator"],
      ["tascam-mixcast-4", "Tascam Mixcast 4"],
      ["behringer-umc202hd", "Behringer UMC202HD"],
      ["behringer-xm8500", "Behringer XM8500"],
      ["sony-mdr-7506", "Sony MDR-7506"],
      ["audio-technica-ath-m50x", "Audio-Technica ATH-M50x"],
      ["beyerdynamic-dt-770-pro", "Beyerdynamic DT 770 Pro"],
      ["sennheiser-hd-280-pro", "Sennheiser HD 280 Pro"],
      ["rode-nth-100", "Rode NTH-100"],
      ["elgato-wave-xlr", "Elgato Wave XLR"],
    ];

    // Individual deep reviews (45)
    for (const [mSlug, mName] of models) {
      addT(
        `analisis-${mSlug}-podcast`,
        `${mName} análisis para podcast`,
        `${mName} para Podcast: Análisis Técnico, Pros, Contras y Veredicto`,
        mName
      );
    }
    // Head-to-head VS comparisons (50+)
    const duels = [
      ["shure-sm7b", "Shure SM7B", "shure-sm7db", "Shure SM7dB"],
      ["shure-sm7b", "Shure SM7B", "electro-voice-re20", "Electro-Voice RE20"],
      ["shure-sm7b", "Shure SM7B", "shure-mv7-plus", "Shure MV7+"],
      ["shure-mv7-plus", "Shure MV7+", "rode-podmic-usb", "Rode PodMic USB"],
      ["shure-mv7-plus", "Shure MV7+", "fifine-k688", "Fifine K688"],
      ["shure-mv7-plus", "Shure MV7+", "maono-pd400x", "Maono PD400X"],
      ["rode-podmic-xlr", "Rode PodMic", "audio-technica-at2040", "Audio-Technica AT2040"],
      ["rode-podmic-xlr", "Rode PodMic", "rode-procaster", "Rode Procaster"],
      ["samson-q2u", "Samson Q2U", "fifine-am8", "Fifine AM8"],
      ["samson-q2u", "Samson Q2U", "audio-technica-atr2100x", "Audio-Technica ATR2100x"],
      ["samson-q2u", "Samson Q2U", "behringer-xm8500", "Behringer XM8500"],
      ["fifine-k688", "Fifine K688", "maono-pd200x", "Maono PD200X"],
      ["fifine-k688", "Fifine K688", "fifine-am8", "Fifine AM8"],
      ["rode-nt1-5a-gen", "Rode NT1 5ª Gen", "audio-technica-at2020", "Audio-Technica AT2020"],
      ["rode-nt1-5a-gen", "Rode NT1 5ª Gen", "lewitt-lct-440-pure", "Lewitt LCT 440 Pure"],
      ["elgato-wave-3", "Elgato Wave:3", "hyperx-quadcast-s", "HyperX QuadCast S"],
      ["elgato-wave-3", "Elgato Wave:3", "rode-nt-usb-plus", "Rode NT-USB+"],
      ["dji-mic-2", "DJI Mic 2", "rode-wireless-pro", "Rode Wireless Pro"],
      ["dji-mic-2", "DJI Mic 2", "hollyland-lark-max", "Hollyland Lark Max"],
      ["rode-wireless-pro", "Rode Wireless Pro", "shure-movemic-two", "Shure MoveMic Two"],
      ["shure-sm58", "Shure SM58", "behringer-xm8500", "Behringer XM8500"],
      ["shure-sm58", "Shure SM58", "rode-podmic-xlr", "Rode PodMic"],
      ["electro-voice-re20", "Electro-Voice RE20", "heil-pr40", "Heil PR40"],
      ["shure-sm7db", "Shure SM7dB", "se-dynacaster-dcm8", "sE DynaCaster DCM8"],
      ["rodecaster-pro-2", "Rodecaster Pro II", "mackie-dlz-creator", "Mackie DLZ Creator"],
      ["rodecaster-pro-2", "Rodecaster Pro II", "tascam-mixcast-4", "Tascam Mixcast 4"],
      ["rodecaster-duo", "Rodecaster Duo", "focusrite-scarlett-2i2-4a-gen", "Focusrite Scarlett 2i2 4ª Gen"],
      ["rodecaster-duo", "Rodecaster Duo", "zoom-podtrak-p4", "Zoom PodTrak P4"],
      ["zoom-podtrak-p4", "Zoom PodTrak P4", "zoom-podtrak-p8", "Zoom PodTrak P8"],
      ["zoom-h6-essential", "Zoom H6 Essential", "tascam-portacapture-x8", "Tascam Portacapture X8"],
      ["focusrite-scarlett-2i2-4a-gen", "Scarlett 2i2 4ª Gen", "universal-audio-volt-2", "UA Volt 2"],
      ["focusrite-scarlett-2i2-4a-gen", "Scarlett 2i2 4ª Gen", "ssl-2-plus-mk2", "SSL 2+ MKII"],
      ["focusrite-scarlett-2i2-4a-gen", "Scarlett 2i2 4ª Gen", "audient-id14-mk2", "Audient iD14 MKII"],
      ["focusrite-scarlett-solo-4a-gen", "Scarlett Solo 4ª Gen", "audient-evo-4", "Audient EVO 4"],
      ["focusrite-scarlett-solo-4a-gen", "Scarlett Solo 4ª Gen", "arturia-minifuse-1", "Arturia MiniFuse 1"],
      ["motu-m2", "MOTU M2", "ssl-2-mk2", "SSL 2 MKII"],
      ["motu-m2", "MOTU M2", "audient-id4-mk2", "Audient iD4 MKII"],
      ["elgato-wave-xlr", "Elgato Wave XLR", "focusrite-scarlett-solo-4a-gen", "Scarlett Solo 4ª Gen"],
      ["elgato-wave-xlr", "Elgato Wave XLR", "rode-ai-1", "Rode AI-1"],
      ["cloudlifter-cl1", "Cloudlifter CL-1", "triton-fethead", "Triton FetHead"],
      ["cloudlifter-cl1", "Cloudlifter CL-1", "se-dm1-dynamite", "sE DM1 Dynamite"],
      ["rode-psa1-plus", "Rode PSA1+", "elgato-wave-mic-arm-lp", "Elgato Wave Mic Arm LP"],
      ["sony-mdr-7506", "Sony MDR-7506", "audio-technica-ath-m40x", "Audio-Technica ATH-M40x"],
      ["audio-technica-ath-m50x", "Audio-Technica ATH-M50x", "beyerdynamic-dt-770-pro", "Beyerdynamic DT 770 Pro"],
      ["sony-mdr-7506", "Sony MDR-7506", "sennheiser-hd-280-pro", "Sennheiser HD 280 Pro"],
      ["beyerdynamic-dt-770-pro", "DT 770 Pro", "rode-nth-100", "Rode NTH-100"],
      ["sony-zv-e10-ii", "Sony ZV-E10 II", "canon-eos-r50", "Canon EOS R50"],
      ["sony-zv-e10-ii", "Sony ZV-E10 II", "sony-fx30", "Sony FX30"],
      ["elgato-cam-link-4k", "Elgato Cam Link 4K", "atem-mini-pro", "ATEM Mini Pro"],
      ["elgato-key-light", "Elgato Key Light", "amaran-60d-s", "Amaran 60d S"],
      ["rode-streamer-x", "Rode Streamer X", "roland-bridge-cast", "Roland Bridge Cast"],
    ];
    for (const [aS, aN, bS, bN] of duels) {
      addT(
        `${aS}-vs-${bS}`,
        `${aN} vs ${bN} comparativa`,
        `${aN} vs ${bN}: Comparativa Técnica y Cuál Conviene Comprar`,
        `${aN}, ${bN}`
      );
    }

    // Informational buyers/benchmark guides inside /resenas/ (45)
    for (const [mSlug, mName] of models) {
      addI(
        `como-configurar-y-sacar-maximo-partido-${mSlug}`,
        `cómo configurar y ecualizar ${mName} para podcast`,
        `Cómo Configurar ${mName} para Podcast: Ganancia, Distancia y Ajustes`,
        mName
      );
    }
  } else if (silo === "accesorios") {
    const accTypes = [
      ["brazos-articulados-microfonos-pesados", "brazos articulados para micrófonos pesados como SM7B", "Rode PSA1+, Elgato Wave Arm LP, Gator Frameworks 4000, Yellowtec Mika"],
      ["soportes-mesa-bajos-escritorio", "soportes de escritorio bajos y estables", "Gator Frameworks Desktop, On-Stage DS7200B, Rode DS2, K&M 232"],
      ["preamplificadores-inline-dinamicos", "preamplificadores in-line para micrófonos dinámicos", "Cloudlifter CL-1, Triton FetHead, sE DM1 Dynamite, Klark Teknik CM-1"],
      ["preamplificadores-doble-canal-inline", "preamplificadores in-line de 2 canales XLR", "Cloudlifter CL-2, Triton FetHead Duo, Soyuz Launcher Deluxe"],
      ["shock-mounts-universales-antivibracion", "shock mounts antivibración universales", "Rode PSM1, Rode SMR, Shure A42M, LyxPro SMT-1"],
      ["filtros-antipop-malla-metalica-vs-nylon", "filtros antipop metálicos y de doble malla", "Stedman Proscreen XL, Auphonix Pro, Hakan P110, Rode WS2"],
      ["cables-xlr-balanceados-sin-interferencias", "cables XLR balanceados blindados sin ruido", "Mogami Gold Studio, Canare L-4E6S, Cable Matters XLR, Pig Hog Hex"],
      ["adaptadores-rosca-3-8-a-5-8-metal", "adaptadores de rosca 3/8 a 5/8 y acoples rápidos", "On-Stage MA200, Rode Thread Adaptor, Triad-Orbit IO-R"],
      ["paravientos-peludos-deadcat-exteriores", "paravientos deadcat para entrevistas en exteriores", "Rode DeadCat VMP+, Rycote Windjammer, Movo WS-G10"],
      ["escudos-aislamiento-vocal-reflexion", "escudos de aislamiento vocal para escritorio", "Aston Halo, sE Electronics RF-X, Monoprice Isolation Shield, LyxPro VRI-30"],
      ["estuches-rigidos-transporte-equipo-podcast", "maletines rígidos para transportar equipo de podcast", "Pelican 1510, Gator G-MIXERBAG, SKB iSeries, Rodecaster Backpack"],
      ["hubs-usb-c-alimentados-audio-sin-ruido", "hubs USB-C alimentados para interfaces y micrófonos", "Anker PowerExpand, CalDigit TS4, Sabrent USB-C Powered"],
      ["aisladores-bucle-tierra-hum-eliminator", "aisladores de bucle de tierra XLR y USB", "Behringer HD400, iFi iDefender+, Radial StageBug SB-6"],
      ["splitters-xlr-transmision-backup", "splitters XLR y atenuadores pad para consolas", "Radial ProMS2, Shure A15AS, Hosa ATT-448"],
    ];
    const mods = [
      ["calidad-precio", "mejor relación calidad precio"],
      ["economicos", "económicos recomendados"],
      ["profesionales", "de nivel estudio profesional"],
      ["podcast-escritorio", "para escritorio de podcast"],
      ["entrevistas-portatil", "para kit portátil de entrevistas"],
      ["video-podcast", "discretos para video podcast"],
    ];
    for (const [aS, aK, f] of accTypes) {
      for (const [mS, mK] of mods) {
        addT(`mejores-${aS}-${mS}`, `mejores ${aK} ${mK}`, `Mejores ${aK.charAt(0).toUpperCase() + aK.slice(1)} ${mK}: Comparativa`, f);
      }
    }

    const infoTopics = [
      ["cuando-necesitas-cloudlifter-o-fethead-calculo-ganancia", "cuándo necesitas realmente un Cloudlifter o FetHead según tu interfaz", "Cloudlifter vs Ganancia"],
      ["brazo-perfil-bajo-vs-brazo-alto-ergonomia-camara", "brazo articulado de perfil bajo vs brazo aéreo: ergonomía y encuadre", "Brazos articulados"],
      ["cable-xlr-balanceado-vs-desbalanceado-ruido-distancia", "diferencia entre cable XLR balanceado y TS desbalanceado en estudio", "Cableado XLR"],
      ["escudo-aislamiento-vocal-funciona-o-colorea-voz", "funcionan realmente los escudos de reflexión vocal o añaden sonido encajonado", "Reflection filters"],
      ["filtro-antipop-malla-metalica-vs-nailon-agudos", "filtro antipop de malla metálica vs tela de nailon: impacto en agudos", "Filtros antipop"],
      ["por-que-un-preamp-inline-bloquea-48v-microfonos-condensador", "por qué un preamp in-line nunca debe usarse con micrófonos de condensador", "FetHead y 48V"],
      ["como-instalar-brazo-articulado-en-escritorio-grueso-o-cristal", "cómo fijar un brazo articulado sin dañar mesas de cristal o tableros huecos", "Pinzas de escritorio"],
      ["como-evitar-ruido-muelles-brazo-microfono", "cómo eliminar el ruido metálico de resortes en brazos económicos", "Mantenimiento brazos"],
      ["que-es-atenuador-pad-xlr-cuando-usarlo", "qué es un atenuador Pad de -15/-20 dB en XLR y cuándo evita saturación", "Atenuadores Pad"],
      ["organizacion-cables-xlr-corriente-evitar-interferencia", "cómo separar cables XLR de fuentes eléctricas para evitar zumbido 50/60 Hz", "Ruteo de cables"],
      ["roscas-microfono-3-8-vs-5-8-guia-compatibilidad", "roscas de micrófono 3/8 vs 5/8 pulgadas: guía de adaptadores", "Roscas estándar"],
      ["como-elegir-shock-mount-exacto-segun-diametro", "cómo elegir shock mount compatible según diámetro y peso de tu micrófono", "Shock mounts"],
      ["cuidado-limpieza-espumas-antiviento-higiene-estudio", "cómo lavar y desinfectar espumas antipop y rejillas de micrófono sin dañarlas", "Higiene vocal"],
    ];
    for (const [s, kw, f] of infoTopics) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Guía Técnica`, f);
      for (const [subS, subL] of [
        ["guia-practica", "paso a paso"],
        ["errores-evitar", "errores que debes evitar"],
        ["estudio-casero", "en estudios domésticos"],
        ["comparativa-tecnica", "datos y pruebas técnicas"],
      ]) {
        addI(`${s}-${subS}`, `${kw} (${subL})`, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${subL.charAt(0).toUpperCase() + subL.slice(1)}`, f);
      }
    }
  } else if (silo === "auriculares-y-monitoreo") {
    const hpTypes = [
      ["auriculares-cerrados-edicion-podcast", "auriculares cerrados para editar podcast", "Sony MDR-7506, Audio-Technica ATH-M40x, Beyerdynamic DT 770 Pro, Shure SRH440A"],
      ["auriculares-cerrados-economicos-invitados", "auriculares cerrados económicos para invitados", "Audio-Technica ATH-M20x, Sennheiser HD 206, Sony MDR-ZX110, AKG K52"],
      ["auriculares-in-ear-monitores-video-podcast", "monitores in-ear discretos para video podcast", "Shure SE215, Sennheiser IE 100 Pro, KZ ZS10 Pro, Moondrop Aria"],
      ["auriculares-comodos-sesiones-largas-gafas", "auriculares de estudio cómodos para usar con gafas", "Beyerdynamic DT 770 Pro, Rode NTH-100, Sony MDR-7506 + velour, Shure SRH840A"],
      ["auriculares-baja-impedancia-32-ohmios-portatil", "auriculares de baja impedancia 32 Ohmios para grabadoras", "Beyerdynamic DT 770 Pro 32 Ohm, Audio-Technica ATH-M50x, Rode NTH-100"],
      ["auriculares-80-250-ohmios-interfaz-estudio", "auriculares de 80 y 250 Ohmios para interfaces XLR", "Beyerdynamic DT 770 Pro 80/250 Ohm, Sennheiser HD 600, AKG K371"],
      ["monitores-campo-cercano-editar-podcast", "monitores de estudio de campo cercano para masterizar", "Yamaha HS5, Kali Audio LP-6 V2, PreSonus Eris 3.5/4.5, KRK Rokit 5 G5"],
      ["auriculares-abiertos-masterizacion-dialogo", "auriculares abiertos para mezcla y masterización de voz", "Sennheiser HD 650, Beyerdynamic DT 990 Pro, Audio-Technica ATH-R70x"],
      ["amplificadores-auriculares-6-8-canales", "amplificadores de auriculares de 6 y 8 canales", "Behringer HA8000, Mackie HM-800, PreSonus HP60"],
      ["almohadillas-repuesto-aislamiento-auriculares", "almohadillas de repuesto con mayor aislamiento acústico", "Wicked Cushions, Brainwavz ProStock, Dekoni Choice Leather"],
      ["cables-extensores-auriculares-estudio", "cables extensores TRS 6.3 mm para mesas de podcast", "Hosa HPE-310, UGREEN TRS 6.35mm, Pig Hog Headphone Extender"],
      ["soportes-auriculares-escritorio-mesa", "soportes de escritorio para colgar auriculares", "K&M 16085, Gator Frameworks Clamp, Elevation Lab Anchor"],
    ];
    const mods = [
      ["calidad-precio", "calidad precio"],
      ["menos-de-100-dolares", "por menos de 100 dólares"],
      ["gama-profesional", "de estudio profesional"],
      ["sin-fuga-sonido", "sin sangrado hacia el micrófono"],
      ["para-varios-locutores", "para mesas de entrevistas"],
      ["comodidad-prolongada", "para grabaciones de más de 2 horas"],
      ["edicion-precisa", "con respuesta plana para edición"],
    ];
    for (const [hS, hK, f] of hpTypes) {
      for (const [mS, mK] of mods) {
        addT(`mejores-${hS}-${mS}`, `mejores ${hK} ${mK}`, `Mejores ${hK.charAt(0).toUpperCase() + hK.slice(1)} ${mK}: Guía Real`, f);
      }
    }

    const infoTopics = [
      ["auriculares-cerrados-vs-abiertos-grabacion-vs-edicion", "auriculares cerrados vs abiertos: por qué no grabar con abiertos", "Cerrados vs Abiertos"],
      ["impedancia-auriculares-32-vs-80-vs-250-ohmios", "impedancia 32 vs 80 vs 250 Ohmios: cuál elige cada interfaz", "Impedancia Ohmios"],
      ["por-que-no-usar-auriculares-bluetooth-grabar-podcast", "por qué los auriculares Bluetooth destruyen tu fluidez por latencia", "Latencia Bluetooth"],
      ["como-evitar-fuga-bleed-auriculares-hacia-microfono", "cómo eliminar la fuga de auriculares que se cuela en el micrófono", "Headphone Bleed"],
      ["monitores-in-ear-vs-circumaurales-video-podcast", "monitores in-ear vs auriculares cerrados en video podcasts", "IEM vs Over-ear"],
      ["como-escuchar-tu-voz-sin-incomodidad-monitoreo", "cómo acostumbrarte a monitorear tu propia voz mientras grabas", "Psicoacústica vocal"],
      ["conectar-4-auriculares-a-una-interfaz-2-salidas", "cómo conectar 4 auriculares con volumen independiente en una interfaz", "Distribución monitoreo"],
      ["respuesta-frecuencia-plana-vs-v-shape-editar-voces", "respuesta plana vs ecualización en V al editar sibilancias y graves", "Curva de monitoreo"],
      ["monitores-altavoces-vs-auriculares-mezcla-podcast", "altavoces de estudio vs auriculares para masterizar diálogos a -16 LUFS", "Monitores vs Auriculares"],
      ["calibracion-volumen-monitoreo-evitar-fatiga-auditiva", "niveles seguros de monitoreo en dB SPL para evitar fatiga auditiva", "Salud auditiva"],
      ["adaptadores-jack-35mm-a-635mm-trs-vs-trrs", "conectores TRS vs TRRS y adaptadores 3.5 mm a 6.35 mm en interfaces", "Conectores TRS"],
      ["como-detectar-sibilancias-plosivas-con-auriculares", "qué frecuencias vigilar en auriculares para detectar sibilancias antes de publicar", "Control de calidad"],
      ["aislamiento-pasivo-db-auriculares-cerrados", "cómo interpretar el aislamiento pasivo en dB en cabinas ruidosas", "Aislamiento pasivo"],
    ];
    for (const [s, kw, f] of infoTopics) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Guía Técnica`, f);
      for (const [subS, subL] of [
        ["explicacion-tecnica", "explicación técnica"],
        ["consejos-estudio", "consejos de estudio"],
        ["errores-frecuentes", "errores frecuentes"],
        ["setup-entrevistas", "para mesas con invitados"],
      ]) {
        addI(`${s}-${subS}`, `${kw} (${subL})`, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${subL.charAt(0).toUpperCase() + subL.slice(1)}`, f);
      }
    }
  } else if (silo === "acustica-y-estudio") {
    const acTypes = [
      ["paneles-lana-roca-fibra-mineral-estudio", "paneles acústicos de lana de roca 50mm", "GIK Acoustics 242, Paneles lana mineral 50mm, Vicoustic Cinema Round"],
      ["espuma-acustica-alta-densidad-podcast", "paneles de espuma acústica de alta densidad", "Auralex Studiofoam, Elgato Wave Panels, TroyStudio piramidal 5cm"],
      ["trampas-graves-esquinas-habitacion", "trampas de graves para esquinas de estudio", "GIK Monster Bass Trap, Auralex LENRD, Trampas triangulares alta densidad"],
      ["difusores-acusticos-madera-pared-trasera", "difusores acústicos de madera para fondo de cámara", "Vicoustic Multifuser Wood, Paneles listones roble acústico, Difusor QRD"],
      ["cortinas-acusticas-pesadas-ventanas", "cortinas acústicas gruesas para ventanas y puertas", "Nicetown blackout térmica gruesa, Moondream cortina fonoabsorbente"],
      ["mantas-acusticas-cabina-portatil", "mantas acústicas pesadas para cabina desmontable", "VocalBoothToGo Producer's Choice, Mantas de mudanza acústicas reforzadas"],
      ["cabinas-vocales-portatiles-escritorio", "cabinas vocales portátiles para apartamento", "ISOVOX 2, Snap Studio Booth, TroyStudio caja acústica plegable"],
      ["burletes-sellado-puertas-insonorizacion", "burletes y sellos acústicos para puertas de estudio", "Burlete silicona bajo puerta, Cinta EPDM perimetral, Barrido acústico"],
      ["alfombras-gruesas-absorcion-suelo-estudio", "alfombras acústicas de pelo denso para suelos duros", "Alfombra lana densa 15mm + base fieltro acústico"],
      ["sillas-silenciosas-sin-crujidos-grabacion", "sillas ergonómicas silenciosas sin crujidos para podcast", "Steelcase Series 1, Herman Miller Sayl, Sihoo M57, Sillas malla silenciosas"],
      ["soportes-antivibracion-pc-ventiladores-silenciosos", "ventiladores y cajas silenciosas para PC de grabación", "Noctua NF-A12x25, be quiet! Pure Base 500, Mac Mini silencioso"],
      ["medidores-decibelios-spl-acustica-casera", "sonómetros y micrófonos de medición acústica", "MiniDSP UMIK-1, Behringer ECM8000, Sonómetro digital clase 2"],
      ["nubes-acusticas-techo-estudio-podcast", "nubes acústicas suspendidas para techo de estudio", "GIK Acoustics Cloud, Primacoustic Stratus, Paneles techo absorbentes 50mm"],
    ];
    const mods = [
      ["calidad-precio", "calidad precio"],
      ["presupuesto-bajo", "económicos para casa"],
      ["habitacion-pequena", "para habitaciones pequeñas"],
      ["video-podcast-esteticos", "estéticos para fondo de cámara"],
      ["sin-taladrar-alquiler", "fáciles de instalar sin taladrar en piso de alquiler"],
      ["profesionales", "de rendimiento acústico profesional"],
    ];
    for (const [aS, aK, f] of acTypes) {
      for (const [mS, mK] of mods) {
        addT(`mejores-${aS}-${mS}`, `mejores ${aK} ${mK}`, `Mejores ${aK.charAt(0).toUpperCase() + aK.slice(1)} ${mK}: Análisis`, f);
      }
    }

    const infoTopics = [
      ["tratamiento-acustico-vs-insonorizacion-diferencia", "diferencia entre tratamiento acústico e insonorización en casa", "Acústica vs Insonorización"],
      ["como-medir-tiempo-reverberacion-rt60-habitacion", "cómo medir el tiempo de reverberación RT60 de tu estudio gratis", "Medición RT60"],
      ["por-que-la-espuma-barata-2cm-no-absorbe-graves", "por qué la espuma delgada de 2 cm no absorbe frecuencias medias-graves", "Física absorción"],
      ["donde-colocar-paneles-acusticos-primeras-reflexiones", "dónde colocar paneles acústicos usando la técnica del espejo", "Primeras reflexiones"],
      ["como-hacer-paneles-acusticos-caseros-lana-de-roca", "cómo fabricar paneles acústicos DIY con lana de roca de 50 kg/m3", "Paneles DIY"],
      ["eliminar-eco-aleteo-flutter-echo-paredes-paralelas", "cómo detectar y eliminar el flutter echo entre paredes paralelas", "Flutter echo"],
      ["grabar-podcast-dentro-armario-ropa-guia-acustica", "cómo convertir un armario con ropa en cabina vocal temporal", "Cabina armario"],
      ["reducir-ruido-ventilador-pc-aire-acondicionado-grabacion", "cómo silenciar el PC y el aire acondicionado antes de pulsar REC", "Ruido piso estudio"],
      ["trampas-graves-esquinas-como-eliminan-voz-retumbante", "cómo las trampas de graves eliminan el efecto bola de graves en cuartos cuadrados", "Modos propios sala"],
      ["acustica-habitacion-cuadrada-vs-rectangular-podcast", "por qué una habitación cuadrada es difícil acústicamente y cómo corregirla", "Geometría de sala"],
      ["tratamiento-acustico-sin-danar-paredes-piso-alquiler", "cómo montar paneles acústicos removibles en pisos de alquiler", "Montaje reversible"],
      ["que-es-coeficiente-nrc-paneles-acusticos", "cómo leer el coeficiente NRC en fichas de paneles acústicos", "Coeficiente NRC"],
      ["acondicionar-mesa-podcast-4-personas-sin-reverberacion", "cómo tratar una sala para mesa redonda de 4 micrófonos sin eco", "Salas grupales"],
      ["cuantos-paneles-acusticos-necesitas-segun-metros-cuadrados", "cuántos paneles acústicos necesitas según el tamaño de tu habitación", "Cálculo cobertura"],
      ["aislar-ruido-calle-trafico-ventanas-estudio-casero", "qué medidas reales reducen el tráfico de la calle al grabar podcasts", "Aislamiento ventanas"],
      ["ruido-electrico-transformadores-luces-led-estudio", "cómo detectar y eliminar zumbidos de luces LED baratas y dimmers", "Interferencia eléctrica"],
      ["posicion-escritorio-respecto-paredes-mejor-sonido", "dónde ubicar el escritorio dentro del cuarto para minimizar reflexiones", "Layout estudio"],
    ];
    for (const [s, kw, f] of infoTopics) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Guía Práctica`, f);
      for (const [subS, subL] of [
        ["paso-a-paso", "paso a paso"],
        ["errores-comunes", "errores que cuestan dinero"],
        ["presupuesto-bajo", "con presupuesto ajustado"],
        ["mediciones-reales", "parámetros medibles"],
      ]) {
        addI(`${s}-${subS}`, `${kw} (${subL})`, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${subL.charAt(0).toUpperCase() + subL.slice(1)}`, f);
      }
    }
  } else if (silo === "video-podcast-streaming") {
    const vidTypes = [
      ["camaras-mirrorless-video-podcast-youtube", "cámaras mirrorless para video podcast en YouTube", "Sony ZV-E10 II, Sony A6700, Canon EOS R50, Fujifilm X-S20"],
      ["webcams-4k-video-podcast-escritorio", "webcams 4K profesionales para video podcast", "Elgato Facecam Pro, Insta360 Link 2, Logitech MX Brio, OBSBOT Tiny 2"],
      ["capturadoras-hdmi-4k-camara-obs", "capturadoras HDMI 4K para conectar cámaras a OBS", "Elgato Cam Link 4K, Elgato HD60 X, AVerMedia Live Gamer Ultra, Blackmagic UltraStudio"],
      ["conmutadores-video-multicamara-atem", "conmutadores switcher HDMI para podcast multicámara", "Blackmagic ATEM Mini Pro ISO, ATEM Mini Extreme ISO, Rodecaster Video, YoloBox Ultra"],
      ["luces-cob-softbox-video-podcast", "luces LED COB con softbox para video podcast", "Amaran 60d S, Godox SL60IID, Neewer CB60B, SmallRig RC 120B"],
      ["paneles-led-escritorio-streaming", "paneles LED de escritorio tipo Key Light", "Elgato Key Light, Elgato Key Light Air, Logitech Litra Beam LX, Neewer GL1 Pro"],
      ["luces-rgb-acento-fondo-estudio", "tubos y focos LED RGB para fondo de video podcast", "Amaran PT1c, Nanlite PavoTube II, Aputure MC, Govee Pro"],
      ["lentes-objetivos-desenfoque-fondo-podcast", "objetivos luminosos f/1.4 y f/1.8 para video podcast", "Sigma 16mm f/1.4, Sigma 30mm f/1.4, Sony 11mm f/1.8, Canon RF 16mm f/2.8"],
      ["teleprompters-guiones-video-podcast", "teleprompters para leer guiones mirando a cámara", "Elgato Prompter, Neewer X12, Desview T3, Glide Gear TMP100"],
      ["tripodes-soportes-camara-escritorio", "soportes de escritorio y trípodes para cámaras de podcast", "Elgato Master Mount L, SmallRig Desk Mount, Manfrotto Befree Live"],
      ["baterias-dummy-alimentacion-continua-camaras", "baterías dummy y alimentación continua para cámaras", "Gonine AC Power Adapter Sony/Canon, SmallRig Dummy Battery USB-C"],
      ["tarjetas-sd-v60-v90-grabacion-4k-larga", "tarjetas SD V60 y V90 para grabar video podcast 4K largo", "Sony Tough V60, Lexar 1667x V60, SanDisk Extreme Pro V30/V60, Kingston Canvas React"],
      ["microfonos-ocultos-boom-video-podcast", "micrófonos discretos para que no tapen la cara en cámara", "Audio-Technica AT4053b, Sennheiser MKH 50, Rode Wireless Pro, Shure MV7+ brazo LP"],
      ["controladores-stream-deck-automatizacion", "controladores Stream Deck para cambiar escenas en vivo", "Elgato Stream Deck MK.2, Stream Deck +, Loupedeck Live S"],
      ["cables-hdmi-largos-fibra-optica-estudio", "cables HDMI 2.1 y fibra óptica para sets multicámara", "Cable Matters Active HDMI, Ruipro 4K Fiber HDMI, Kondor Blue Coiled"],
      ["monitores-externos-camara-video-podcast", "monitores externos HDMI para controlar encuadre en video podcast", "Atomos Shinobi, Feelworld F5 ProX, Portkeys LH5P II"],
    ];
    const mods = [
      ["calidad-precio", "calidad precio"],
      ["principiantes", "para principiantes"],
      ["estudio-pequeno", "para estudios pequeños"],
      ["dos-camaras", "para setups de 2 cámaras"],
      ["tres-camaras", "para mesas de 3 cámaras"],
      ["streaming-en-vivo", "para transmisiones en vivo 24/7"],
    ];
    for (const [vS, vK, f] of vidTypes) {
      for (const [mS, mK] of mods) {
        addT(`mejores-${vS}-${mS}`, `mejores ${vK} ${mK}`, `Mejores ${vK.charAt(0).toUpperCase() + vK.slice(1)} ${mK}: Guía`, f);
      }
    }

    const infoTopics = [
      ["como-montar-video-podcast-2-3-camaras-sincronizado", "cómo montar un video podcast de 2 y 3 cámaras perfectamente sincronizado", "Set multicámara"],
      ["esquema-iluminacion-tres-puntos-video-podcast", "cómo configurar iluminación de 3 puntos para video podcast profesional", "Iluminación 3 puntos"],
      ["como-evitar-sobrecalentamiento-camaras-episodios-largos", "cómo evitar que la cámara se apague por sobrecalentamiento grabando 2 horas", "Control térmico cámaras"],
      ["sincronizar-audio-xlr-con-video-4k-sin-desfase", "cómo sincronizar audio de consola XLR con video 4K sin drift de reloj", "Sync audio/video"],
      ["que-es-salida-hdmi-limpia-clean-hdmi-streaming", "qué es Clean HDMI y cómo comprobar si tu cámara sirve para video podcast", "Clean HDMI"],
      ["ajustes-camara-24fps-vs-30fps-obturacion-video-podcast", "24 fps vs 30 fps y regla de obturación 180 grados en video podcast", "Exposición y FPS"],
      ["temperatura-color-kelvin-5600k-vs-3200k-estudio", "cómo ajustar temperatura de color en Kelvin y balance de blancos en estudio", "Balance de blancos"],
      ["como-posicionar-microfono-en-camara-sin-tapar-rostro", "cómo colocar micrófono y brazo articulado en cámara sin bloquear el rostro", "Encuadre micrófono"],
      ["grabar-video-podcast-iso-con-atem-mini-pro-iso", "cómo funciona la grabación ISO multicámara y edición automática en DaVinci", "Grabación ISO"],
      ["video-podcast-spotify-vs-youtube-especificaciones-tecnicas", "requisitos técnicos de video podcast para Spotify y YouTube (-14 LUFS, 16:9)", "Specs Spotify/YouTube"],
      ["como-sacar-clips-verticales-9-16-de-video-podcast", "cómo encuadrar en 4K para recortar Shorts, Reels y TikToks sin perder nitidez", "Reencuadre vertical"],
      ["bitrate-resolucion-ideal-streaming-en-vivo-youtube-twitch", "qué bitrate en kbps y codificador NVENC/HEVC usar para transmitir en directo", "Bitrate streaming"],
      ["lentes-24mm-vs-35mm-vs-50mm-distancia-estudio-pequeno", "distancia focal 24mm vs 35mm vs 50mm según el fondo de tu habitación", "Distancia focal"],
      ["como-evitar-reflejos-en-gafas-con-luces-estudio", "cómo colocar el softbox a 45 grados para eliminar reflejos en gafas", "Iluminación gafas"],
      ["flujo-trabajo-video-podcast-remoto-riverside-streamyard", "flujo de trabajo profesional para video podcasts remotos en 4K local", "Video remoto"],
      ["decoracion-fondo-estudio-video-podcast-profundidad", "cómo crear profundidad de campo y fondo cinematográfico en cuartos pequeños", "Diseño de set"],
      ["alimentacion-continua-camaras-usb-pd-vs-dummy-battery", "USB-C Power Delivery vs batería dummy para sesiones de grabación maratonianas", "Alimentación cámaras"],
    ];
    for (const [s, kw, f] of infoTopics) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Guía Técnica`, f);
      for (const [subS, subL] of [
        ["guia-practica", "guía paso a paso"],
        ["errores-tipicos", "errores que arruinan la imagen"],
        ["cuartos-pequenos", "en estudios pequeños"],
        ["especificaciones", "valores técnicos recomendados"],
      ]) {
        addI(`${s}-${subS}`, `${kw} (${subL})`, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${subL.charAt(0).toUpperCase() + subL.slice(1)}`, f);
      }
    }
  } else if (silo === "configuracion") {
    const softTrans = [
      ["daws-editar-podcast-windows-mac", "DAWs para editar podcast en Windows y Mac", "Reaper, Adobe Audition, Hindenburg Pro, Logic Pro, Audacity"],
      ["plataformas-grabacion-remota-podcast-wav", "plataformas de grabación remota en WAV local", "Riverside.fm, SquadCast, Zencastr, StreamYard, Cleanfeed"],
      ["plugins-reduccion-ruido-dereverb-voz", "plugins de reducción de ruido y de-reverb vocal", "iZotope RX Standard, Waves Clarity Vx, Supertone Clear, Accusonus"],
      ["plugins-compresores-eq-cadena-vocal-podcast", "plugins de compresión y ecualización para voces", "FabFilter Pro-Q 3, FabFilter Pro-C 2, Waves Vocal Rider, TDR Nova"],
      ["software-edicion-podcast-por-texto-ia", "software para editar podcasts desde transcripción", "Descript, Riverside Editor, Premiere Pro Text-Based, Audition"],
      ["herramientas-masterizacion-automatica-lufs", "herramientas de nivelación y masterización a -16 LUFS", "Auphonic, Youlean Loudness Meter, Waves WLM Plus, iZotope Ozone"],
      ["software-streaming-video-podcast-multicamara", "software de producción en vivo para video podcast", "OBS Studio, vMix, Ecamm Live, StreamYard, Wirecast"],
      ["apps-grabar-podcast-iphone-android-profesional", "apps profesionales para grabar podcast en móvil", "Rode Reporter App, Ferrite Recording Studio, Dolby On, Backpack Studio"],
      ["laptops-silenciosas-editar-podcast-4k", "portátiles silenciosos para grabar y editar podcast", "MacBook Air M3/M4 sin ventilador, MacBook Pro M4, Asus Zenbook silencioso"],
      ["unidades-ssd-externas-almacenar-episodios-4k", "discos SSD externos NVMe para archivos de video podcast", "Samsung T7 Shield, SanDisk Extreme Pro, Crucial X9 Pro"],
      ["bancos-musica-efectos-sin-copyright-podcast", "bibliotecas de música y SFX libres de derechos para podcast", "Epidemic Sound, Artlist, Uppbeat, Envato Elements"],
    ];
    for (const [s, kw, f] of softTrans) {
      for (const [mS, mK] of [
        ["comparativa", "comparativa completa"],
        ["gratis-vs-pago", "gratis vs de pago"],
        ["principiantes", "para principiantes"],
        ["estudios-pro", "para productores profesionales"],
        ["video-podcast", "para audio y video podcast"],
      ]) {
        addT(`mejores-${s}-${mS}`, `mejores ${kw} ${mK}`, `Mejores ${kw.charAt(0).toUpperCase() + kw.slice(1)} (${mK})`, f);
      }
    }

    const cfgInfo = [
      ["cadena-audio-ideal-podcast-orden-plugins", "orden exacto de plugins en la cadena vocal de un podcast", "HPF → Gate → EQ → De-Esser → Comp → Limiter"],
      ["como-normalizar-podcast-menos-16-lufs-spotify", "cómo normalizar un podcast a -16 LUFS y -1.0 dBTP paso a paso", "Normalización -16 LUFS"],
      ["diferencia-lufs-db-rms-true-peak-podcast", "diferencia entre LUFS, dBFS, RMS y True Peak al masterizar voz", "Medición Loudness"],
      ["como-ecualizar-voz-podcast-frecuencias-clave-hz", "guía de frecuencias vocales en Hz para ecualizar un podcast limpio", "EQ sustractiva"],
      ["como-configurar-compresor-vocal-podcast-ratio-ataque", "cómo ajustar umbral, ratio, ataque y liberación en un compresor de voz", "Compresión vocal"],
      ["como-usar-puerta-de-ruido-noise-gate-sin-cortar-palabras", "cómo configurar una puerta de ruido o expansor sin cortar inicios de frase", "Noise Gate vs Expander"],
      ["como-eliminar-sibilancias-de-esser-5khz-8khz", "cómo configurar un De-Esser entre 5 kHz y 8 kHz sin apagar la voz", "De-Essing"],
      ["configurar-reaper-desde-cero-plantilla-podcast", "cómo crear una plantilla profesional de podcast en Reaper paso a paso", "Reaper Podcast"],
      ["configurar-adobe-audition-multipista-podcast", "cómo configurar sesión multipista y Match Loudness en Adobe Audition", "Adobe Audition"],
      ["configurar-garageband-logic-pro-grabar-podcast", "cómo configurar Logic Pro y GarageBand para grabación vocal multipista", "Logic Pro / GarageBand"],
      ["grabar-pistas-separadas-en-obs-studio-mkv-mp4", "cómo grabar hasta 6 pistas de audio separadas en OBS Studio", "OBS Multipista"],
      ["filtros-vst-tiempo-real-obs-studio-voz-broadcast", "cómo aplicar filtros VST gratuitos en OBS Studio para sonar a radio en vivo", "VST en OBS"],
      ["configurar-riverside-fm-entrevistas-sin-cortes", "cómo configurar Riverside.fm para grabar audio WAV 48 kHz sin eco", "Riverside.fm"],
      ["configurar-zoom-audio-original-musicos-podcast", "cómo activar Audio Original y pistas separadas en Zoom para podcasts", "Zoom Audio Original"],
      ["como-exportar-mp3-podcast-kbps-cbr-vs-vbr", "qué formato exportar para RSS: MP3 128/192 kbps CBR vs VBR y estéreo vs mono", "Exportación MP3"],
      ["etiquetas-id3-capitulos-podcast-metadatos", "cómo incrustar etiquetas ID3, portada y capítulos en archivos de podcast", "Metadatos ID3"],
      ["como-quitar-reverberacion-eco-audio-ya-grabado", "cómo rescatar una entrevista con eco usando de-reverb sin sonido metálico", "Restauración audio"],
      ["como-eliminar-clics-boca-respiraciones-postproduccion", "cómo limpiar clics bucales y respiraciones fuertes sin que suene robótico", "De-Click vocal"],
      ["enrutamiento-virtual-vb-cable-voicemeeter-blackhole", "cómo rutear audio entre apps con BlackHole en Mac o Voicemeeter en Windows", "Audio virtual"],
      ["automatizar-edicion-silencios-pausas-largas", "cómo recortar silencios automáticamente manteniendo ritmo conversacional natural", "Strip Silence"],
      ["como-hacer-sidechain-ducking-musica-intro-voz", "cómo configurar ducking automático para bajar la música cuando hablas", "Auto-Ducking"],
    ];
    for (const [s, kw, f] of cfgInfo) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Guía Técnica`, f);
      for (const [mS, mL] of [
        ["audacity", "en Audacity gratuito"],
        ["reaper", "en Reaper profesional"],
        ["obs-studio", "en OBS Studio en directo"],
        ["entrevistas-2-voces", "en episodios de 2 o más voces"],
      ]) {
        addI(`${s}-${mS}`, `${kw} ${mL}`, `${kw.charAt(0).toUpperCase() + kw.slice(1)} ${mL}`, f);
      }
    }
  } else if (silo === "trucos") {
    const trTrans = [
      ["kits-rescate-grabacion-calle-exteriores", "kits portátiles para grabar entrevistas en exteriores", "Zoom H4 Essential, Rode Reporter, Paravientos DeadCat, Sony MDR-7506"],
      ["kits-grabacion-entrevistas-mesa-cuatro-personas", "kits completos de micrófonos para mesas de 4 personas", "4× Rode PodMic, Zoom PodTrak P4, 4× Auriculares cerrados, 4× Cables XLR"],
      ["microfonos-anti-plosivas-voces-fuertes", "micrófonos con mejor control de plosivas para voces potentes", "Shure SM7dB, Electro-Voice RE20, Rode Procaster, Shure MV7+"],
      ["equipos-grabar-podcast-en-viajes-hoteles", "equipamiento ligero para grabar podcasts en hoteles y viajes", "Samson Q2U, DJI Mic 2, Trípode mesa compacto, Auriculares in-ear"],
      ["packs-locucion-audiolibros-narracion-hogar", "kits de locución y narración vocal para casa", "Rode NT1 5ª Gen, Focusrite Scarlett Solo, Filtro antipop doble, Paneles acústicos"],
      ["microfonos-grabacion-bilingue-doblaje-voz", "micrófonos precisos para locución comercial y podcast narrativo", "Neumann TLM 102, Sennheiser MKH 416, Shure SM7dB, Audient iD4"],
      ["equipos-entrevistas-telefonicas-remotas-limpias", "equipos para integrar llamadas telefónicas con sonido limpio", "Rodecaster Duo, Zoom PodTrak P4, Cables TRRS/USB-C"],
      ["soluciones-higiene-vocal-estudio-humidificador", "accesorios de cabina y cuidado vocal para sesiones largas", "Humidificador ultrasónico silencioso, Termo silencioso, Filtro lavable"],
      ["soportes-antigolpes-escritorios-inestables", "soportes antivibración para escritorios que transmiten golpes", "Rode PSA1+, Shock Mount elástico, Soportes de pie K&M 210/9"],
    ];
    for (const [s, kw, f] of trTrans) {
      for (const [mS, mK] of [
        ["calidad-precio", "calidad precio"],
        ["principiantes", "para empezar bien"],
        ["profesionales", "nivel profesional"],
        ["salas-sin-tratar", "en habitaciones sin tratar"],
        ["entrevistas", "para entrevistas presenciales"],
      ]) {
        addT(`mejores-${s}-${mS}`, `mejores ${kw} ${mK}`, `Mejores ${kw.charAt(0).toUpperCase() + kw.slice(1)} (${mK})`, f);
      }
    }

    const trInfo = [
      ["regla-3-a-1-microfonos-mesas-redondas-fase", "cómo aplicar la regla 3:1 en mesas con varios micrófonos para evitar cancelación de fase", "Regla 3:1"],
      ["angulo-45-grados-microfono-eliminar-plosivas", "técnica del ángulo de 45 grados para hablar sin plosivas ni sibilancias", "Técnica fuera de eje"],
      ["como-evitar-sangrado-bleed-entre-dos-microfonos", "cómo reducir el sangrado de voz entre dos locutores en la misma habitación", "Aislamiento multipersona"],
      ["calentamiento-vocal-hidratacion-antes-grabar-podcast", "rutina de 5 minutos de calentamiento vocal e hidratación para evitar clics bucales", "Higiene vocal"],
      ["controlar-dinamica-voz-risas-gritos-sin-clipping", "técnica de alejamiento y control de dinámica para risas sin saturar la pista", "Técnica de micrófono"],
      ["como-grabar-entrevistas-en-eventos-ferias-ruidosas", "cómo grabar entrevistas inteligibles en ferias y congresos con mucho ruido", "Grabación en campo"],
      ["como-dirigir-invitados-sin-experiencia-frente-microfono", "checklist de 3 minutos para entrenar a invitados novatos antes de grabar", "Dirección de invitados"],
      ["respiracion-diafragmatica-ritmo-pausas-locucion", "técnicas de respiración diafragmática y ritmo para sonar natural sin leer robótico", "Locución natural"],
      ["como-hablar-sin-muletillas-eh-este-podcast", "ejercicios prácticos para eliminar muletillas y mejorar dicción al grabar", "Oratoria podcast"],
      ["errores-distancia-microfono-dinamico-vs-condensador", "distancia exacta en centímetros según tipo de micrófono y volumen vocal", "Distancia óptima"],
      ["como-recuperar-audio-saturado-clipping-emergencia", "qué se puede salvar y qué no cuando una entrevista se grabó con clipping", "Rescate clipping"],
      ["grabar-podcast-con-dos-personas-un-solo-microfono", "cómo grabar 2 voces con un solo micrófono bidireccional si no tienes alternativa", "Emergencia 1 micro"],
      ["controlar-ruido-teclado-raton-hojas-guion", "cómo evitar ruidos de teclado, ratón y papel al consultar notas en directo", "Silencio en mesa"],
      ["como-probar-acustica-habitacion-aplauso-antes-grabar", "la prueba del aplauso y ruido de piso para diagnosticar tu sala en 60 segundos", "Test acústico rápido"],
      ["postura-corporal-silla-proyeccion-voz-podcast", "cómo influye la postura sentada o de pie en la resonancia y fatiga vocal", "Ergonomía vocal"],
      ["checklist-pre-grabacion-evitar-perder-episodio", "checklist técnico de 10 puntos antes de pulsar REC para no perder jamás un episodio", "Checklist estudio"],
      ["como-mantener-consistencia-sonora-entre-episodios", "cómo lograr que el episodio 50 suene exactamente igual de consistente que el 1", "Consistencia sonora"],
      ["manejar-latencia-interrupciones-entrevistas-remotas", "técnicas de conversación para evitar pisarse al hablar en entrevistas remotas", "Fluidez remota"],
      ["grabar-narracion-ficcion-sonora-planos-sonoros", "cómo crear planos sonoros y perspectivas cercanas o lejanas en ficción sonora", "Planos sonoros"],
    ];
    for (const [s, kw, f] of trInfo) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Técnica de Estudio`, f);
      for (const [mS, mL] of [
        ["principiantes", "para principiantes"],
        ["entrevistas", "en entrevistas presenciales"],
        ["en-vivo", "en transmisiones en vivo"],
        ["errores-frecuentes", "errores que debes corregir"],
      ]) {
        addI(`${s}-${mS}`, `${kw} (${mL})`, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${mL.charAt(0).toUpperCase() + mL.slice(1)}`, f);
      }
    }
  } else if (silo === "guia") {
    const guiaTrans = [
      ["kits-completos-podcast-principiantes-usb", "kits completos de podcast para principiantes por USB", "Samson Q2U, Fifine AM8, Brazo escritorio, Sony MDR-7506"],
      ["kits-completos-podcast-dos-personas-xlr", "kits completos de podcast para 2 personas XLR", "2× Rode PodMic, Focusrite Scarlett 2i2 4ª Gen, 2× Brazos, 2× ATH-M40x"],
      ["kits-completos-podcast-cuatro-personas-estudio", "kits completos de estudio para 4 locutores", "4× Shure MV7/PodMic, Rodecaster Pro II, 4× Brazos PSA1+, 4× MDR-7506"],
      ["kits-video-podcast-llave-en-mano-youtube", "kits llave en mano para video podcast en YouTube", "Sony ZV-E10 II, Shure MV7+, Elgato Cam Link 4K, Amaran 60d S"],
      ["plataformas-hosting-rss-podcast-monetizacion", "plataformas de hosting RSS para podcasts con monetización", "Buzzsprout, Transistor.fm, Captivate, Podbean, Spotify for Creators"],
      ["estudios-podcast-presupuesto-150-dolares", "mejor setup de podcast por 150 dólares", "Samson Q2U, Brazo básico, Auriculares cerrados ATH-M20x, Audacity"],
      ["estudios-podcast-presupuesto-500-dolares", "mejor setup de podcast por 500 dólares", "Shure MV7+, Elgato Wave Arm LP, Sony MDR-7506, Paneles básicos"],
      ["estudios-podcast-presupuesto-1500-dolares", "mejor estudio de podcast por 1,500 dólares", "2× Shure SM7dB o PodMic, Rodecaster Duo, Brazos PSA1+, Acústica"],
      ["estudios-video-podcast-presupuesto-3000-dolares", "mejor estudio de video podcast 4K por 3,000 dólares", "2× Sony ZV-E10 II, ATEM Mini Pro ISO, Rodecaster Pro II, 2× SM7dB"],
      ["equipos-podcast-corporativo-empresas-b2b", "equipamiento profesional para podcasts corporativos B2B", "Rodecaster Pro II, 2× Shure SM7dB, Sony FX30, Amaran 100d"],
      ["equipos-podcast-educativo-universidades-docentes", "equipos de audio para podcasts educativos y clases online", "Rode PodMic USB, Focusrite Scarlett 2i2, Elgato Key Light"],
      ["herramientas-promocion-analitica-crecimiento-podcast", "herramientas de analítica y distribución para hacer crecer un podcast", "Chartable, Podstatus, OpusClip, Headliner, Transistor Analytics"],
    ];
    for (const [s, kw, f] of guiaTrans) {
      for (const [mS, mK] of [
        ["comparativa", "comparativa completa"],
        ["en-casa", "para montar en casa"],
        ["calidad-precio", "calidad precio"],
        ["escalable", "pensado para escalar"],
        ["profesional", "estándar profesional"],
      ]) {
        addT(`mejores-${s}-${mS}`, `mejores ${kw} ${mK}`, `Mejores ${kw.charAt(0).toUpperCase() + kw.slice(1)} (${mK})`, f);
      }
    }

    const guiaInfo = [
      ["como-funciona-feed-rss-distribuir-podcast-plataformas", "cómo funciona el feed RSS y cómo enviar tu podcast a Spotify y Apple Podcasts", "Feed RSS"],
      ["como-publicar-podcast-en-apple-podcasts-connect", "guía paso a paso para publicar y verificar tu podcast en Apple Podcasts Connect", "Apple Podcasts"],
      ["como-publicar-podcast-en-youtube-music-via-rss", "cómo vincular tu feed RSS o video podcast en YouTube Studio y YouTube Music", "YouTube Podcasts"],
      ["insercion-dinamica-anuncios-dai-monetizacion-podcast", "qué es la inserción dinámica de anuncios (DAI) y cuándo conviene activarla", "Monetización DAI"],
      ["cuanto-pagan-patrocinios-podcast-cpm-en-espanol", "tarifas CPM reales de patrocinios para podcasts en español según nicho", "Patrocinios CPM"],
      ["como-estructurar-guion-escaleta-podcast-retencion", "cómo diseñar una escaleta de podcast que mantenga retención superior al 70%", "Guion y retención"],
      ["duracion-frecuencia-ideal-episodios-podcast", "qué duración y frecuencia semanal funciona mejor para fidelizar oyentes", "Estrategia editorial"],
      ["seo-para-podcasts-posicionar-en-spotify-apple-google", "SEO para podcasts: títulos, descripciones, transcripciones y notas del episodio", "Podcast SEO"],
      ["derechos-autor-musica-clips-legales-podcast", "cómo usar música, efectos y citas en tu podcast sin reclamaciones de copyright", "Derechos de autor"],
      ["como-crear-portada-podcast-3000x3000-requisitos", "especificaciones técnicas de portada 3000×3000 px para Spotify y Apple Podcasts", "Diseño portada"],
      ["como-migrar-podcast-otro-hosting-redireccion-301-rss", "cómo cambiar de hosting de podcast con redirección 301 RSS sin perder suscriptores", "Migración RSS 301"],
      ["metricas-podcast-iab-descargas-vs-oyentes-unicos", "cómo interpretar descargas certificadas IAB, tasa de consumo y seguidores", "Analítica IAB"],
      ["como-conseguir-invitados-alto-nivel-entrevistas", "sistema profesional de contacto, briefing técnico y agenda para invitados", "Gestión invitados"],
      ["plan-produccion-grabar-por-lotes-batch-recording", "cómo organizar grabación por lotes para producir 4 episodios en una sola tarde", "Batch recording"],
      ["como-crear-podcast-corporativo-b2b-generar-leads", "estrategia y presupuesto real de un podcast corporativo B2B", "Podcast B2B"],
      ["podcast-solo-audio-vs-video-podcast-retorno-esfuerzo", "podcast solo audio vs video podcast: comparativa real de costes, tiempo y alcance", "Audio vs Video"],
    ];
    for (const [s, kw, f] of guiaInfo) {
      addI(s, kw, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: Guía Completa`, f);
      for (const [mS, mL] of [
        ["paso-a-paso", "paso a paso"],
        ["errores-principiantes", "errores que frenan el crecimiento"],
        ["monetizacion", "enfocado a rentabilidad"],
        ["checklist", "checklist técnico"],
      ]) {
        addI(`${s}-${mS}`, `${kw} (${mL})`, `${kw.charAt(0).toUpperCase() + kw.slice(1)}: ${mL.charAt(0).toUpperCase() + mL.slice(1)}`, f);
      }
    }
  }

  return { trans, info };
}

// Assemble exact 1,600 unique items (800 transactional + 800 informational)
const usedSlugs = new Set([...wpSlugs]);
const usedKws = new Set([...wpKeywords]);

const selectedFlagship = [];
for (const f of FLAGSHIP_20) {
  const s = slugify(f.slug);
  const k = norm(f.primaryKeyword);
  if (usedSlugs.has(s) || usedKws.has(k)) {
    throw new Error(`Flagship collision with WP: ${s}`);
  }
  usedSlugs.add(s);
  usedKws.add(k);
  selectedFlagship.push({
    ...f,
    slug: s,
    type: "transactional",
    requiresImage: true,
    audience: "podcasters y creadores",
  });
}

const bySiloTrans = {};
const bySiloInfo = {};

for (const [silo, quota] of Object.entries(QUOTAS)) {
  const flagshipInSilo = selectedFlagship.filter((x) => x.category === silo).length;
  const needTrans = quota.trans - flagshipInSilo;
  const needInfo = quota.info;
  const { trans, info } = generateCandidatesForSilo(silo);

  const pickedT = [];
  for (const cand of trans) {
    if (pickedT.length >= needTrans) break;
    const k = norm(cand.primaryKeyword);
    if (usedSlugs.has(cand.slug) || usedKws.has(k)) continue;
    usedSlugs.add(cand.slug);
    usedKws.add(k);
    pickedT.push({ ...cand, requiresImage: false });
  }
  if (pickedT.length < needTrans) {
    throw new Error(`Silo ${silo} trans shortfall: got ${pickedT.length}, need ${needTrans}`);
  }

  const pickedI = [];
  for (const cand of info) {
    if (pickedI.length >= needInfo) break;
    const k = norm(cand.primaryKeyword);
    if (usedSlugs.has(cand.slug) || usedKws.has(k)) continue;
    usedSlugs.add(cand.slug);
    usedKws.add(k);
    pickedI.push({ ...cand, requiresImage: false });
  }
  if (pickedI.length < needInfo) {
    throw new Error(`Silo ${silo} info shortfall: got ${pickedI.length}, need ${needInfo}`);
  }

  bySiloTrans[silo] = pickedT;
  bySiloInfo[silo] = pickedI;
}

// Round-Robin pull helper across the 10 silos (prioritizing high-RPM silos first)
const SILO_ORDER = [
  "microfonos",
  "interfaces-y-consolas",
  "video-podcast-streaming",
  "resenas",
  "accesorios",
  "auriculares-y-monitoreo",
  "acustica-y-estudio",
  "configuracion",
  "trucos",
  "guia",
];

function pullRoundRobin(buckets, count) {
  const out = [];
  let cursor = 0;
  while (out.length < count) {
    let pulledThisRound = false;
    for (let i = 0; i < SILO_ORDER.length && out.length < count; i++) {
      const silo = SILO_ORDER[(cursor + i) % SILO_ORDER.length];
      if (buckets[silo].length > 0) {
        out.push(buckets[silo].shift());
        pulledThisRound = true;
      }
    }
    cursor = (cursor + 1) % SILO_ORDER.length;
    if (!pulledThisRound) break;
  }
  return out;
}

// 1. Initial Active Wave (20% of 1,600 = 320):
//    - 20 flagship transactional with requiresImage: true
//    - 140 non-image transactional (Round-Robin)
//    - 160 informational (Round-Robin)
const day1TransExtra = pullRoundRobin(bySiloTrans, 140);
const day1Info = pullRoundRobin(bySiloInfo, 160);

// Interleave day1TransExtra and day1Info cleanly
const day1Rest = [];
const maxLen1 = Math.max(day1TransExtra.length, day1Info.length);
for (let i = 0; i < maxLen1; i++) {
  if (day1TransExtra[i]) day1Rest.push(day1TransExtra[i]);
  if (day1Info[i]) day1Rest.push(day1Info[i]);
}

// 2. Remaining 80% Vault (1,280 = 640 trans + 640 info) in Round-Robin alternating trans/info
const vaultTrans = pullRoundRobin(bySiloTrans, 640);
const vaultInfo = pullRoundRobin(bySiloInfo, 640);
const vaultQueue = [];
for (let i = 0; i < 640; i++) {
  vaultQueue.push(vaultTrans[i]);
  vaultQueue.push(vaultInfo[i]);
}

if (selectedFlagship.length !== 20 || day1Rest.length !== 300 || vaultQueue.length !== 1280) {
  throw new Error(
    `Math mismatch: flagship=${selectedFlagship.length}, day1Rest=${day1Rest.length}, vault=${vaultQueue.length}`
  );
}

// Assign uniform daily release dates for Vault: 10%/month = 160 articles per 30 days -> 240 days (2026-12-13..2027-08-09)
function addDaysIso(baseIso, days) {
  const d = new Date(`${baseIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const vaultWithDates = [];
let vCursor = 0;
let dayOffset = 1; // Day 1 after 2026-12-12 -> 2026-12-13
while (vCursor < vaultQueue.length) {
  const dIdx = dayOffset - 1;
  const dailyQuota = Math.floor(((dIdx + 1) * 160) / 30) - Math.floor((dIdx * 160) / 30);
  const relDate = addDaysIso(LAUNCH_DATE, dayOffset);
  for (let k = 0; k < dailyQuota && vCursor < vaultQueue.length; k++) {
    vaultWithDates.push({
      ...vaultQueue[vCursor++],
      seoStatus: "vault",
      releaseAt: relDate,
    });
  }
  dayOffset++;
}

const fullPlan = [
  ...selectedFlagship.map((x) => ({ ...x, seoStatus: "indexed", releaseAt: LAUNCH_DATE })),
  ...day1Rest.map((x) => ({ ...x, seoStatus: "indexed", releaseAt: LAUNCH_DATE })),
  ...vaultWithDates,
].map((item, idx) => ({
  order: idx + 1,
  slug: item.slug,
  category: item.category,
  type: item.type,
  primaryKeyword: item.primaryKeyword,
  suggestedTitle: item.suggestedTitle,
  equipmentFocus: item.equipmentFocus,
  audience: item.audience || "podcasters y creadores",
  ...(item.imageSubject ? { imageSubject: item.imageSubject } : {}),
  ...(item.imageAltBase ? { imageAltBase: item.imageAltBase } : {}),
  requiresImage: Boolean(item.requiresImage),
  seoStatus: item.seoStatus,
  releaseAt: item.releaseAt,
  status: "pending",
}));

fs.writeFileSync(PLAN_PATH, fullPlan.map((x) => JSON.stringify(x)).join("\n") + "\n");

const transTotal = fullPlan.filter((x) => x.type === "transactional").length;
const infoTotal = fullPlan.filter((x) => x.type === "informational").length;
const imgTotal = fullPlan.filter((x) => x.requiresImage).length;
const day1Total = fullPlan.filter((x) => x.seoStatus === "indexed").length;
const vaultTotal = fullPlan.filter((x) => x.seoStatus === "vault").length;

console.log("=== SEO PLAN GENERATED (data/seo-plan.json) ===");
console.log(`Total new articles: ${fullPlan.length} (transactional=${transTotal}, informational=${infoTotal})`);
console.log(`Requires AI image:  ${imgTotal}/20 (all in Day-1 indexed wave)`);
console.log(`Day-1 Active (20%): ${day1Total} (releaseAt=${LAUNCH_DATE})`);
console.log(`ISR Vault (80%):    ${vaultTotal} (${vaultWithDates[0].releaseAt} -> ${vaultWithDates[vaultWithDates.length - 1].releaseAt}, ${dayOffset - 1} days)`);

const bySiloCheck = {};
for (const x of fullPlan) {
  if (!bySiloCheck[x.category]) bySiloCheck[x.category] = { trans: 0, info: 0, img: 0 };
  if (x.type === "transactional") bySiloCheck[x.category].trans++;
  else bySiloCheck[x.category].info++;
  if (x.requiresImage) bySiloCheck[x.category].img++;
}
console.table(bySiloCheck);
