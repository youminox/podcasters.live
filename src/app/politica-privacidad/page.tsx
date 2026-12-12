import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: `Política de privacidad y tratamiento de datos personales de ${SITE_NAME}, titular ${SITE_OWNER}.`,
  alternates: { canonical: `${SITE_URL}/politica-privacidad/` },
};

export default function PoliticaPrivacidadPage() {
  return (
    <SimplePage
      title="Política de Privacidad"
      subtitle={`Cómo tratamos y protegemos los datos de navegación y consultas en ${SITE_NAME}.`}
    >
      <h2>1. Responsable del Tratamiento</h2>
      <p>
        El responsable del tratamiento de los datos recabados a través de {SITE_URL} es{" "}
        <strong>{SITE_OWNER}</strong>, domiciliado en <strong>{SITE_CITY}</strong>, correo de
        contacto: <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>

      <h2>2. Datos Recopilados y Finalidad</h2>
      <ul>
        <li>
          <strong>Consultas por correo electrónico:</strong> utilizadas exclusivamente para responder
          solicitudes editoriales, técnicas o legales.
        </li>
        <li>
          <strong>Asesor de Audio IA (Chat Online):</strong> almacena un identificador técnico local
          anónimo y el historial de la consulta técnica para brindar recomendaciones precisas de
          equipamiento y mejorar el catálogo de artículos. No introduzcas datos sensibles ni
          bancarios en el chat.
        </li>
        <li>
          <strong>Publicidad y Analítica (Google AdSense):</strong> Google y sus socios pueden usar
          cookies para mostrar anuncios relevantes conforme a tu configuración de privacidad y las
          políticas de Google.
        </li>
      </ul>

      <h2>3. Derechos del Usuario</h2>
      <p>
        Puedes ejercer en cualquier momento tus derechos de acceso, rectificación, supresión,
        limitación u oposición enviando un correo a{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a> indicando el motivo de tu solicitud.
      </p>
    </SimplePage>
  );
}
