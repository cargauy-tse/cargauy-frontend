import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";

export const metadata: Metadata = {
  title: "Auditoría - carga.uy Backoffice",
};

export default function AuditoriaPage() {
  return <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.audit.title" />;
}
