import type { Metadata } from "next";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { SubirPermisoEmpresa } from "../../../../components/empresas/SubirPermisoEmpresa";

export const metadata: Metadata = {
  title: "Agregar permiso - carga.uy Frontoffice",
};

export default function AgregarPermisoPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.newPermit.title">
      <SubirPermisoEmpresa />
    </PaginaProtegida>
  );
}
