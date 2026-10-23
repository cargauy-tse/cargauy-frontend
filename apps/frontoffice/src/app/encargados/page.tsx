import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionEncargados } from "../../components/encargados/GestionEncargados";

export const metadata: Metadata = {
  title: "Encargados - carga.uy Frontoffice",
};

export default function EncargadosPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.managers.title">
      <GestionEncargados />
    </PaginaProtegida>
  );
}
