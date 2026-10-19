import type { Metadata } from "next";
import { PerfilUsuarioFrontoffice } from "../../components/perfil/PerfilUsuarioFrontoffice";

export const metadata: Metadata = {
  title: "Perfil de usuario - carga.uy Frontoffice",
};

export default function PerfilPage() {
  return <PerfilUsuarioFrontoffice />;
}
