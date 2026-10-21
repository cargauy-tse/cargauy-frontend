import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionChoferes } from "../../components/choferes/GestionChoferes";

export const metadata: Metadata = {
  title: "Choferes - carga.uy Frontoffice",
};

export default function ChoferesPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.drivers.title">
      <GestionChoferes />
    </PaginaProtegida>
  );
}
