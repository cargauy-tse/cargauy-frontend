import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../../components/auth/PaginaProtegida";
import { DetalleVehiculo } from "../../../../../components/vehiculos/DetalleVehiculo";

export const metadata: Metadata = {
  title: "Detalle del vehículo - carga.uy Frontoffice",
};

export default function DetalleVehiculoFuncionarioPage({ params }: PageProps<"/empresas/[id]/vehiculos/[vehiculoId]">) {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.vehicleDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleVehiculoConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleVehiculoConId({ params }: { params: Promise<{ id: string; vehiculoId: string }> }) {
  const { id, vehiculoId } = await params;
  return <DetalleVehiculo id={vehiculoId} empresaId={id} />;
}
