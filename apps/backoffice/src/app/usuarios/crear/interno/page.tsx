import type { Metadata } from "next";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { CrearUsuario } from "../../../../components/usuarios/CrearUsuario";

export const metadata: Metadata = {
  title: "Nuevo usuario interno - carga.uy Backoffice",
};

export default function NuevoUsuarioInternoPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="usuarios.create.titleInternal">
      <CrearUsuario tipo="INTERNO" />
    </PaginaProtegida>
  );
}
