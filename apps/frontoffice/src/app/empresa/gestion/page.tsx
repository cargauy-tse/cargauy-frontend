import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";

export const metadata: Metadata = {
  title: "Gestión de empresa - carga.uy Frontoffice",
};

export default function GestionEmpresaPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.companyManagement.title" />
  );
}
