import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description: `Términos de uso de los contenidos, calculadoras y enlaces publicados en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/terminos-y-condiciones/` },
};

export default function TerminosPage() {
  return (
    <SimplePage
      title="Términos y Condiciones"
      subtitle={`Condiciones generales de acceso y uso de ${SITE_NAME}, propiedad de ${SITE_OWNER}.`}
    >
      <h2>1. Aceptación de los Términos</h2>
      <p>
        El acceso y navegación por <strong>{SITE_URL}</strong> implica la aceptación de estos
        términos. El portal es propiedad de <strong>{SITE_OWNER}</strong>, domiciliado en{" "}
        <strong>{SITE_CITY}</strong> (<a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>).
      </p>

      <h2>2. Uso Permitido del Contenido</h2>
      <p>
        Los artículos técnicos, tablas acústicas y el configurador interactivo de estudio tienen
        carácter estrictamente informativo y orientativo. Queda prohibido el raspado masivo
        automatizado, la republicación sin permiso y cualquier uso ilícito de los recursos del
        sitio.
      </p>

      <h2>3. Enlaces Externos y Precios</h2>
      <p>
        {SITE_NAME} no vende directamente hardware ni procesa pagos de comercio electrónico. Las
        compras se completan en plataformas externas como Amazon España o Amazon Estados Unidos bajo
        los términos, garantías y devoluciones de cada vendedor.
      </p>
    </SimplePage>
  );
}
