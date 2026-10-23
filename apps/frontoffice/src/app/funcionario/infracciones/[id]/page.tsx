import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { DetalleInfraccion } from "../../../../components/infracciones/DetalleInfraccion";

export const metadata: Metadata = {
  title: "Detalle de la infracción - carga.uy Frontoffice",
};

export default function DetalleInfraccionFuncionarioPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.infractionDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleInfraccion id={id} comoFuncionario />;
}
