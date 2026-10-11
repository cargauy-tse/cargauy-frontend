import type { Metadata } from "next";
import { PerfilUsuarioBackoffice } from "../../components/perfil/PerfilUsuarioBackoffice";

export const metadata: Metadata = {
  title: "Perfil de usuario - carga.uy Backoffice",
};

export default function PerfilPage() {
  return <PerfilUsuarioBackoffice />;
}
