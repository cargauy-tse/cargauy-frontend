import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";

export const metadata: Metadata = {
  title: "Reglas de fiscalización - carga.uy Backoffice",
};

export default function ReglasPage() {
  return <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.rules.title" />;
}
