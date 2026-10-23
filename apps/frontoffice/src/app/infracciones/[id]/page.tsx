import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleInfraccion } from "../../../components/infracciones/DetalleInfraccion";

export const metadata: Metadata = {
  title: "Detalle de la infracción - carga.uy Frontoffice",
};

export default function DetalleInfraccionPage({ params }: PageProps<"/infracciones/[id]">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.infractionDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleInfraccionConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleInfraccionConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleInfraccion id={id} />;
}
