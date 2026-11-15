import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionGuias } from "../../components/guias/GestionGuias";

export const metadata: Metadata = {
  title: "Guías - carga.uy Backoffice",
};

export default function GuiasPage() {
  return (
    <PaginaProtegida rol="AUTORIDAD" titleKey="layout.pages.guides.title">
      <GestionGuias />
    </PaginaProtegida>
  );
}
