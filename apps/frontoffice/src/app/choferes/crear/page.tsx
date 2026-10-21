import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { CrearChofer } from "../../../components/choferes/CrearChofer";

export const metadata: Metadata = {
  title: "Agregar chofer - carga.uy Frontoffice",
};

export default function CrearChoferPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.newDriver.title">
      <CrearChofer />
    </PaginaProtegida>
  );
}
