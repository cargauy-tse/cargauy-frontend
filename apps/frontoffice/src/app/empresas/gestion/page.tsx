import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { BotonNuevaEmpresa } from "../../../components/empresas/BotonNuevaEmpresa";

export const metadata: Metadata = {
  title: "Empresas - carga.uy Frontoffice",
};

export default function GestionEmpresasPage() {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.companies.title">
      <BotonNuevaEmpresa />
    </PaginaProtegida>
  );
}
