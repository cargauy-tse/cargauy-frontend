import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionVehiculos } from "../../components/vehiculos/GestionVehiculos";

export const metadata: Metadata = {
  title: "Vehículos - carga.uy Frontoffice",
};

export default function VehiculosPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.vehicles.title">
      <GestionVehiculos />
    </PaginaProtegida>
  );
}
