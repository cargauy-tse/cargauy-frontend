import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleVehiculo } from "../../../components/vehiculos/DetalleVehiculo";

export const metadata: Metadata = {
  title: "Detalle del vehículo - carga.uy Frontoffice",
};

export default function DetalleVehiculoPage({ params }: PageProps<"/vehiculos/[id]">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.vehicleDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleVehiculoConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleVehiculoConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleVehiculo id={id} />;
}
