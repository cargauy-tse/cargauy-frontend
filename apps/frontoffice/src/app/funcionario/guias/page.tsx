import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { GestionGuiasFuncionario } from "../../../components/guias/GestionGuiasFuncionario";

export const metadata: Metadata = {
  title: "Guías - carga.uy Frontoffice",
};

export default function GuiasFuncionarioPage() {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.guides.title">
      <GestionGuiasFuncionario />
    </PaginaProtegida>
  );
}
