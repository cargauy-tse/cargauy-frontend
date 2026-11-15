import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionEmpresas } from "../../components/empresas/GestionEmpresas";

export const metadata: Metadata = {
  title: "Empresas - carga.uy Backoffice",
};

export default function EmpresasPage() {
  return (
    <PaginaProtegida rol="AUTORIDAD" titleKey="layout.pages.companies.title">
      <GestionEmpresas />
    </PaginaProtegida>
  );
}
