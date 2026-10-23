import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { DescargoInfraccion } from "../../../../components/infracciones/DescargoInfraccion";

export const metadata: Metadata = {
  title: "Descargo de la infracción - carga.uy Frontoffice",
};

export default function DescargoInfraccionPage({ params }: PageProps<"/infracciones/[id]/descargo">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.infractionDefense.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DescargoInfraccionConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DescargoInfraccionConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DescargoInfraccion id={id} />;
}
