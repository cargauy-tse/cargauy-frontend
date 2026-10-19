import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { AltaEmpresa } from "../../../components/empresas/AltaEmpresa";

export const metadata: Metadata = {
  title: "Alta de empresa - carga.uy Frontoffice",
};

/** Caso de uso 3.4.8: el funcionario da de alta una empresa y le asocia su encargado. */
export default function AltaEmpresaPage() {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.newCompany.title">
      <AltaEmpresa />
    </PaginaProtegida>
  );
}
