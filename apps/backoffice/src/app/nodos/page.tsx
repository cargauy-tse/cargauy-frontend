import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";

export const metadata: Metadata = {
  title: "Gestión de nodos periféricos - carga.uy Backoffice",
};

export default function NodosPage() {
  return <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.nodes.title" />;
}
