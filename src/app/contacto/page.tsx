import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import OpenChatButton from "@/components/OpenChatButton";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: `Contacta con el equipo editorial de ${SITE_NAME} (${SITE_OWNER}, ${SITE_CITY}).`,
  alternates: { canonical: `${SITE_URL}/contacto/` },
};

export default function ContactoPage() {
  return (
    <SimplePage
      title="Contacto"
      subtitle={`Canal oficial de soporte editorial, correcciones técnicas y consultas legales de ${SITE_NAME}.`}
    >
      <h2>Correo Oficial</h2>
      <p>
        Si deseas proponer un análisis técnico de micrófonos o interfaces, reportar un dato
        desactualizado o realizar una consulta legal o comercial, escríbenos directamente a:
      </p>
      <p>
        <strong>Email:</strong>{" "}
        <a href={`mailto:${SITE_EMAIL}`} className="font-bold">
          {SITE_EMAIL}
        </a>
        <br />
        <strong>Titular responsable:</strong> {SITE_OWNER}
        <br />
        <strong>Domicilio:</strong> {SITE_CITY}
      </p>

      <h2>¿Necesitas Ayuda Inmediata para Elegir tu Equipo?</h2>
      <p>
        Para consultas rápidas sobre compatibilidad de micrófonos XLR, ganancia de interfaces o
        tratamiento acústico de tu habitación, utiliza nuestro Asesor de Ingeniería de Audio IA en
        tiempo real:
      </p>
      <div className="not-prose my-5">
        <OpenChatButton label="Abrir Asesor de Audio IA" />
      </div>
    </SimplePage>
  );
}
