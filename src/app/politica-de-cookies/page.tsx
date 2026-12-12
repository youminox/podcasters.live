import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de Cookies",
  description: `Información sobre el uso de cookies técnicas, de analítica, afiliación y publicidad en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/politica-de-cookies/` },
};

export default function PoliticaCookiesPage() {
  return (
    <SimplePage
      title="Política de Cookies"
      subtitle={`Detalle de las cookies y almacenamiento local empleados en ${SITE_NAME}.`}
    >
      <h2>1. Qué son las Cookies</h2>
      <p>
        Las cookies y el almacenamiento local del navegador son pequeños archivos que permiten
        recordar preferencias técnicas, medir el rendimiento editorial del sitio y mostrar anuncios
        acordes a tus intereses.
      </p>

      <h2>2. Tipos de Cookies Utilizadas</h2>
      <ul>
        <li>
          <strong>Cookies técnicas y almacenamiento local:</strong> mantienen el identificador
          anónimo del Asesor de Audio IA y la tienda regional seleccionada (Amazon España o Amazon
          EE. UU.).
        </li>
        <li>
          <strong>Cookies de publicidad (Google AdSense):</strong> gestionadas por Google para
          publicar anuncios y medir su eficacia. Puedes gestionar tus preferencias en la página de
          Configuración de Anuncios de Google.
        </li>
        <li>
          <strong>Cookies de afiliación (Amazon Associates):</strong> al hacer clic en un enlace
          hacia Amazon.es o Amazon.com, Amazon puede asignar una cookie de seguimiento para
          reconocer la referencia editorial sin alterar el precio final del producto.
        </li>
      </ul>

      <h2>3. Control y Contacto</h2>
      <p>
        Puedes bloquear o eliminar cookies desde la configuración de tu navegador (Chrome, Safari,
        Firefox o Edge). Para dudas sobre esta política, escribe a{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a> (Titular: {SITE_OWNER}, {SITE_CITY}).
      </p>
    </SimplePage>
  );
}
