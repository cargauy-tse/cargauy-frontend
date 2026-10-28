import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../../components/auth/PaginaProtegida";
import { DetalleEncargado } from "../../../../../components/encargados/DetalleEncargado";

export const metadata: Metadata = {
  title: "Detalle del encargado - carga.uy Frontoffice",
};

export default function DetalleEncargadoFuncionarioPage({ params }: PageProps<"/empresas/[id]/encargados/[encargadoId]">) {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.managerDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleEncargadoConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleEncargadoConId({ params }: { params: Promise<{ id: string; encargadoId: string }> }) {
  const { id, encargadoId } = await params;
  return <DetalleEncargado id={encargadoId} empresaId={id} />;
}
