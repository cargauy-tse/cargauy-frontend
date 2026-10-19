import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { CrearVehiculo } from "../../../components/vehiculos/CrearVehiculo";

export const metadata: Metadata = {
  title: "Crear vehículo - carga.uy Frontoffice",
};

export default function CrearVehiculoPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.newVehicle.title">
      <CrearVehiculo />
    </PaginaProtegida>
  );
}
