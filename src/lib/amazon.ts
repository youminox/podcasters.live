import { AMAZON_TAG_ES, AMAZON_TAG_US } from "@/lib/site";

export type AmazonStoreRegion = "ES" | "US";

export interface AmazonProductRecommendation {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  features: string[];
  categoryType: "mic" | "interface" | "headphones" | "accessories" | "acoustic" | "video";
  asinUS?: string;
  asinES?: string;
  queryUS: string;
  queryES: string;
  ctaLabel: string;
}

/**
 * Generates an official Amazon Affiliate link with automatic geolocation store support:
 * - Spain / Europe (ES): amazon.es with tag=charlielingan-21
 * - USA & Latin America (US): amazon.com with tag=charlielingan-20
 */
export function buildAmazonUrl(
  product: { asinES?: string; asinUS?: string; queryES?: string; queryUS?: string; query?: string },
  region: AmazonStoreRegion
): string {
  if (region === "ES") {
    if (product.asinES) {
      return `https://www.amazon.es/dp/${product.asinES}?tag=${AMAZON_TAG_ES}`;
    }
    const q = encodeURIComponent(product.queryES || product.query || "microfono podcast profesional");
    return `https://www.amazon.es/s?k=${q}&tag=${AMAZON_TAG_ES}`;
  }

  if (product.asinUS) {
    return `https://www.amazon.com/dp/${product.asinUS}?tag=${AMAZON_TAG_US}`;
  }
  const q = encodeURIComponent(product.queryUS || product.query || "podcast dynamic microphone");
  return `https://www.amazon.com/s?k=${q}&tag=${AMAZON_TAG_US}`;
}

/**
 * Detects whether the visitor browses from Spain/Europe (amazon.es -> charlielingan-21)
 * or USA/LATAM (amazon.com -> charlielingan-20).
 * Defaults to "ES" during SSR since Spain is #1 in GSC impressions.
 */
export function detectUserAmazonRegion(): AmazonStoreRegion {
  if (typeof window === "undefined") {
    return "ES";
  }
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    const lang = (navigator.language || "").toLowerCase();
    if (
      tz === "Europe/Madrid" ||
      tz === "Atlantic/Canary" ||
      tz === "Europe/Ceuta" ||
      tz.startsWith("Europe/") ||
      lang === "es-es"
    ) {
      return "ES";
    }
    return "US";
  } catch {
    return "ES";
  }
}

export const DEFAULT_PODCAST_CATALOG: Record<string, AmazonProductRecommendation> = {
  SHURE_MV7_PLUS: {
    id: "shure-mv7-plus",
    badge: "Top Híbrido USB-C / XLR",
    title: "Shure MV7+ — Micrófono Dinámico Broadcast USB-C y XLR",
    subtitle: "Rechazo vocal de estudio, DSP integrado con Popper Stopper digital y salida dual para crecer sin cambiar de micrófono.",
    features: [
      "Cápsula dinámica cardioide optimizada para habitaciones sin tratar",
      "Salidas simultáneas USB-C (24-bit/48 kHz) y XLR balanceado",
      "Monitoreo de auriculares sin latencia y panel táctil LED",
    ],
    categoryType: "mic",
    queryES: "Shure MV7+ microfono podcast USB XLR",
    queryUS: "Shure MV7+ podcast dynamic microphone USB-C XLR",
    ctaLabel: "Ver oferta en Amazon",
  },
  RODE_PODMIC_USB: {
    id: "rode-podmic-usb",
    badge: "Mejor Calidad-Precio Pro",
    title: "Rode PodMic USB — Micrófono Dinámico Broadcast Metálico",
    subtitle: "Chasis blindado todo metal con preamplificador Revolution interno y procesamiento APHEX en modo USB-C.",
    features: [
      "Doble conectividad XLR analógica y USB-C directa a PC o móvil",
      "Incluye filtro antipop externo profesional en la caja",
      "Excelente aislamiento frente a teclados, ventiladores y eco",
    ],
    categoryType: "mic",
    queryES: "Rode PodMic USB microfono podcast",
    queryUS: "Rode PodMic USB versatile dynamic broadcast microphone",
    ctaLabel: "Ver precio en Amazon",
  },
  SCARLETT_2I2_GEN4: {
    id: "scarlett-2i2-gen4",
    badge: "Interfaz Referencia 2 XLR",
    title: "Focusrite Scarlett 2i2 (4ª Gen) — Interfaz de Audio USB-C",
    subtitle: "69 dB de ganancia ultralimpa capaces de alimentar dinámicos exigentes como el SM7B sin preamplificador externo.",
    features: [
      "Dos preamplificadores XLR de 4ª generación con modo Air",
      "Auto Gain y Clip Safe para evitar saturaciones en entrevistas",
      "Rango dinámico de 120 dB y Loopback para grabar llamadas",
    ],
    categoryType: "interface",
    queryES: "Focusrite Scarlett 2i2 4a generacion interfaz audio",
    queryUS: "Focusrite Scarlett 2i2 4th Gen USB audio interface",
    ctaLabel: "Ver interfaz en Amazon",
  },
  RODECASTER_DUO: {
    id: "rodecaster-duo",
    badge: "Consola Todo en Uno",
    title: "Rodecaster Duo — Estudio Integrado de Producción y Streaming",
    subtitle: "Mezcladora multipista compacta con preamps Revolution (76 dB), grabación en microSD y Bluetooth mix-minus.",
    features: [
      "Dos entradas combo Neutrik XLR/TRS + receptor inalámbrico integrado",
      "Procesamiento Aphex en tiempo real (compresor, puerta y de-esser)",
      "Doble USB-C para conectar dos ordenadores o consolas a la vez",
    ],
    categoryType: "interface",
    queryES: "Rodecaster Duo consola podcast",
    queryUS: "Rode Rodecaster Duo integrated audio production studio",
    ctaLabel: "Ver consola en Amazon",
  },
  SONY_MDR_7506: {
    id: "sony-mdr-7506",
    badge: "Monitoreo Cerrado",
    title: "Sony MDR-7506 — Auriculares Cerrados de Estudio Broadcast",
    subtitle: "El estándar histórico en emisoras y cabinas de locución por su aislamiento cerrado y nitidez en frecuencias vocales.",
    features: [
      "Diseño cerrado circumaural sin fuga hacia el micrófono",
      "Impedancia de 63 Ohmios fácil de mover en cualquier interfaz",
      "Estructura plegable robusta con recambios disponibles",
    ],
    categoryType: "headphones",
    queryES: "Sony MDR-7506 auriculares estudio cerrados",
    queryUS: "Sony MDR-7506 professional studio monitor headphones",
    ctaLabel: "Ver auriculares en Amazon",
  },
  ELGATO_WAVE_ARM_LP: {
    id: "elgato-wave-arm-lp",
    badge: "Brazo Perfil Bajo",
    title: "Elgato Wave Mic Arm LP — Brazo Articulado Bajo para Video Podcast",
    subtitle: "Perfil horizontal despejado por debajo de los hombros para no tapar la cámara ni el monitor durante grabaciones.",
    features: [
      "Soporta hasta 2 kg (ideal para Shure SM7B, RE20 o PodMic)",
      "Canales magnéticos ocultos para guiar cables XLR y USB",
      "Rotación de 360 grados con cabezal de bola roscado 1/4, 3/8 y 5/8",
    ],
    categoryType: "accessories",
    queryES: "Elgato Wave Mic Arm LP brazo microfono perfil bajo",
    queryUS: "Elgato Wave Mic Arm LP low profile microphone arm",
    ctaLabel: "Ver brazo en Amazon",
  },
};
