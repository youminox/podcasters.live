import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso Legal",
  description: `Información legal y datos identificativos del titular de ${SITE_NAME}: ${SITE_OWNER} (${SITE_CITY}).`,
  alternates: { canonical: `${SITE_URL}/aviso-legal/` },
};

export default function AvisoLegalPage() {
  return (
    <SimplePage
      title="Aviso Legal"
      subtitle={`Datos identificativos, condiciones de uso y propiedad intelectual de ${SITE_NAME}.`}
    >
      <h2>1. Datos Identificativos del Titular</h2>
      <p>
        En cumplimiento de la normativa aplicable de transparencia digital, se informa que el sitio
        web <strong>{SITE_URL}</strong> ({SITE_NAME}) pertenece y es operado por{" "}
        <strong>{SITE_OWNER}</strong>, domiciliado en <strong>{SITE_CITY}</strong>, con correo
        electrónico de contacto oficial{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>

      <h2>2. Objeto del Sitio Web</h2>
      <p>
        {SITE_NAME} es una publicación informativa y comparativa dedicada al análisis técnico de
        equipamiento de audio para podcasting, streaming y grabación vocal (micrófonos dinámicos y
        de condensador, interfaces XLR, consolas multipista, auriculares cerrados, tratamiento
        acústico y video podcast).
      </p>

      <h2>3. Propiedad Intelectual</h2>
      <p>
        Todos los textos, tablas comparativas, código fuente, arquitectura editorial e imágenes
        propias publicadas en {SITE_NAME} pertenecen a {SITE_OWNER} o se utilizan bajo licencia.
        Queda prohibida su reproducción total o parcial con fines comerciales sin autorización
        previa por escrito. Las marcas comerciales citadas (Shure, Rode, Focusrite, Audio-Technica,
        Sony, Zoom, Elgato, entre otras) pertenecen a sus respectivos propietarios.
      </p>

      <h2>4. Exclusión de Responsabilidad</h2>
      <p>
        Las especificaciones técnicas y recomendaciones se elaboran con rigor a partir de fichas de
        fabricantes y criterios de ingeniería de sonido, pero los precios, disponibilidad y
        condiciones de envío dependen exclusivamente de los comercios enlazados (como Amazon España
        y Amazon Estados Unidos).
      </p>
    </SimplePage>
  );
}
