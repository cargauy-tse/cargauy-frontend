import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { ModificarVehiculo } from "../../../../components/vehiculos/ModificarVehiculo";

export const metadata: Metadata = {
  title: "Modificar vehículo - carga.uy Frontoffice",
};

export default function ModificarVehiculoPage({ params }: PageProps<"/vehiculos/[id]/modificar">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.editVehicle.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <ModificarVehiculoConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function ModificarVehiculoConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ModificarVehiculo id={id} />;
}
