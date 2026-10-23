import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionInfracciones } from "../../components/infracciones/GestionInfracciones";

export const metadata: Metadata = {
  title: "Infracciones - carga.uy Frontoffice",
};

export default function InfraccionesPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.infractions.title">
      <GestionInfracciones />
    </PaginaProtegida>
  );
}
