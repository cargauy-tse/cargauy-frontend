import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleChofer } from "../../../components/choferes/DetalleChofer";

export const metadata: Metadata = {
  title: "Detalle del chofer - carga.uy Frontoffice",
};

export default function DetalleChoferPage({ params }: PageProps<"/choferes/[id]">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.driverDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleChoferConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleChoferConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleChofer id={id} />;
}
