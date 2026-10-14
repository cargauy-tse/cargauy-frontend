import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionUsuarios } from "../../components/usuarios/GestionUsuarios";

export const metadata: Metadata = {
  title: "Gestión de usuarios - carga.uy Backoffice",
};

export default function UsuariosPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.users.title">
      <GestionUsuarios />
    </PaginaProtegida>
  );
}
