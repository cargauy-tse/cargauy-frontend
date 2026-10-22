import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { SubirPermisoEmpresa } from "../../../components/empresas/SubirPermisoEmpresa";

export const metadata: Metadata = {
  title: "Subir permiso - carga.uy Frontoffice",
};

export default function SubirPermisoPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.uploadPermit.title">
      <SubirPermisoEmpresa />
    </PaginaProtegida>
  );
}
