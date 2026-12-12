import type { Metadata } from "next";
import Link from "next/link";
import SimplePage from "@/components/SimplePage";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre Nosotros y Metodología Editorial",
  description: `Conoce la metodología de evaluación acústica y producción de podcasts de ${SITE_NAME} (${SITE_OWNER}).`,
  alternates: { canonical: `${SITE_URL}/sobre-nosotros/` },
};

export default function SobreNosotrosPage() {
  return (
    <SimplePage
      title="Sobre Nosotros y Metodología Técnica"
      subtitle="Cómo evaluamos micrófonos, interfaces XLR, consolas, auriculares y estudios de video podcast en Podcasters.live."
    >
      <h2>Nuestra Misión Editorial</h2>
      <p>
        <strong>{SITE_NAME}</strong> nació con un objetivo directo: ayudar a podcasters, locutores,
        entrevistadores y creadores de live streaming hispanohablantes a tomar decisiones de
        equipamiento basadas en física acústica real y no en marketing superficial.
      </p>

      <h2>Metodología de Evaluación de Equipamiento de Audio</h2>
      <p>
        En lugar de asignar puntuaciones arbitrarias o inventar testimonios de compradores, cada
        guía comparativa de {SITE_NAME} audita cinco parámetros medibles:
      </p>
      <ul>
        <li>
          <strong>Adecuación acústica de cápsula y patrón polar:</strong> comportamiento real en
          habitaciones domésticas sin tratar frente a cabinas tratadas (rechazo fuera de eje a 90° y
          180°).
        </li>
        <li>
          <strong>Presupuesto de ganancia y piso de ruido (EIN):</strong> relación entre la
          sensibilidad del micrófono (en dBV) y la ganancia limpia real de la interfaz o consola,
          indicando con precisión cuándo hace falta un preamplificador in-line.
        </li>
        <li>
          <strong>Arquitectura de conectividad y escalabilidad:</strong> diferencias prácticas entre
          USB-C plug-and-play, híbridos USB-C/XLR y consolas multipista con grabación autónoma en SD
          y <em>mix-minus</em>.
        </li>
        <li>
          <strong>Flujo de postproducción y estándares broadcast:</strong> compatibilidad con
          grabación a 24-bit/48 kHz, monitoreo directo sin latencia y exportación normalizada a{" "}
          <strong>-16 LUFS</strong> (Spotify/Apple Podcasts) y <strong>-14 LUFS</strong> (YouTube).
        </li>
        <li>
          <strong>Relación rendimiento-inversión:</strong> alternativas reales en Amazon España y
          Amazon EE. UU. para presupuestos desde inicio hasta estudio multicámara.
        </li>
      </ul>

      <h2>Titularidad y Contacto</h2>
      <p>
        {SITE_NAME} es un proyecto editorial independiente perteneciente a{" "}
        <strong>{SITE_OWNER}</strong>, domiciliado en <strong>{SITE_CITY}</strong>. Para
        correcciones técnicas, sugerencias de modelos o consultas editoriales, escríbenos a{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a> o visita nuestra página de{" "}
        <Link href="/contacto/">Contacto</Link>.
      </p>
    </SimplePage>
  );
}
