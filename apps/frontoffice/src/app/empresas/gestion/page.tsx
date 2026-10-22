import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { GestionEmpresas } from "../../../components/empresas/GestionEmpresas";

export const metadata: Metadata = {
  title: "Empresas - carga.uy Frontoffice",
};

export default function GestionEmpresasPage() {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.companies.title">
      <GestionEmpresas />
    </PaginaProtegida>
  );
}
