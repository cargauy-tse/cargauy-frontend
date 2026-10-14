import type { Metadata } from "next";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { CrearUsuario } from "../../../../components/usuarios/CrearUsuario";

export const metadata: Metadata = {
  title: "Nuevo usuario gub.uy - carga.uy Backoffice",
};

export default function NuevoUsuarioGubuyPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR">
      <CrearUsuario tipo="GUBUY" />
    </PaginaProtegida>
  );
}
