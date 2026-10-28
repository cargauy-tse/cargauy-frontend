import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../../components/auth/PaginaProtegida";
import { DetalleChofer } from "../../../../../components/choferes/DetalleChofer";

export const metadata: Metadata = {
  title: "Detalle del chofer - carga.uy Frontoffice",
};

export default function DetalleChoferFuncionarioPage({ params }: PageProps<"/empresas/[id]/choferes/[choferId]">) {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.driverDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleChoferConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleChoferConId({ params }: { params: Promise<{ id: string; choferId: string }> }) {
  const { id, choferId } = await params;
  return <DetalleChofer id={choferId} empresaId={id} />;
}
