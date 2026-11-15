import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionInfracciones } from "../../components/infracciones/GestionInfracciones";

export const metadata: Metadata = {
  title: "Infracciones - carga.uy Backoffice",
};

export default function InfraccionesPage() {
  return (
    <PaginaProtegida rol="AUTORIDAD" titleKey="layout.pages.infractions.title">
      <GestionInfracciones />
    </PaginaProtegida>
  );
}
