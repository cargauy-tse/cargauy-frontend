import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { GestionInfraccionesFuncionario } from "../../../components/infracciones/GestionInfraccionesFuncionario";

export const metadata: Metadata = {
  title: "Infracciones - carga.uy Frontoffice",
};

export default function InfraccionesFuncionarioPage() {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.infractions.title">
      <GestionInfraccionesFuncionario />
    </PaginaProtegida>
  );
}
