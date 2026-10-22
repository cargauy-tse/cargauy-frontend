import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { InformacionEmpresa } from "../../../components/empresas/InformacionEmpresa";

export const metadata: Metadata = {
  title: "Detalle de la empresa - carga.uy Frontoffice",
};

export default function GestionEmpresaPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.companyDetail.title">
      <InformacionEmpresa />
    </PaginaProtegida>
  );
}
