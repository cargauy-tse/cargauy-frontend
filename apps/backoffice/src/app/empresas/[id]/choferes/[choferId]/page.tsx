import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../../components/auth/PaginaProtegida";
import { DetalleChofer } from "../../../../../components/choferes/DetalleChofer";

export const metadata: Metadata = {
  title: "Detalle del chofer - carga.uy Backoffice",
};

export default function DetalleChoferPage({ params }: PageProps<"/empresas/[id]/choferes/[choferId]">) {
  return (
    <PaginaProtegida rol="AUTORIDAD" titleKey="layout.pages.driverDetail.title">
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
