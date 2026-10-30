import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { CrearEncargado } from "../../../components/encargados/CrearEncargado";

export const metadata: Metadata = {
  title: "Agregar encargado - carga.uy Frontoffice",
};

export default function CrearEncargadoPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.newManager.title">
      <CrearEncargado />
    </PaginaProtegida>
  );
}
