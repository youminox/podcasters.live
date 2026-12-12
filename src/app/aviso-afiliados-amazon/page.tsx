import type { Metadata } from "next";
import SimplePage from "@/components/SimplePage";
import { SITE_CITY, SITE_EMAIL, SITE_NAME, SITE_OWNER, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Aviso de Afiliados de Amazon",
  description: `Declaración de transparencia del Programa de Afiliados de Amazon en ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/aviso-afiliados-amazon/` },
};

export default function AvisoAfiliadosPage() {
  return (
    <SimplePage
      title="Aviso de Afiliados de Amazon"
      subtitle="Transparencia editorial sobre nuestra monetización mediante el Programa de Afiliados de Amazon."
    >
      <h2>Participación en el Programa de Afiliados</h2>
      <p>
        <strong>{SITE_NAME}</strong>, propiedad de <strong>{SITE_OWNER}</strong> ({SITE_CITY}),
        participa en el Programa de Afiliados de Amazon Services LLC (Amazon Estados Unidos y
        Latinoamérica) y en el Programa de Afiliados de Amazon EU (Amazon España), programas de
        publicidad para afiliados diseñados para ofrecer a sitios web un modo de obtener comisiones
        por publicidad mediante enlaces hacia <strong>Amazon.com</strong> y{" "}
        <strong>Amazon.es</strong>.
      </p>

      <h2>Independencia Editorial</h2>
      <p>
        En calidad de Afiliado de Amazon, obtenemos ingresos por las compras adscritas que cumplen
        los requisitos aplicables. Esto <strong>nunca incrementa el precio final</strong> que paga
        el usuario. Nuestras selecciones y comparativas técnicas se basan en parámetros objetivos de
        ingeniería de audio (patrón polar, ganancia limpia, EIN, impedancia y durabilidad) y no en
        pagos de marcas.
      </p>

      <p>
        Todos los enlaces de afiliado están identificados técnicamente con el atributo{" "}
        <code>rel=&quot;nofollow sponsored&quot;</code>. Para cualquier consulta, escribe a{" "}
        <a href={`mailto:${SITE_EMAIL}`}>{SITE_EMAIL}</a>.
      </p>
    </SimplePage>
  );
}
