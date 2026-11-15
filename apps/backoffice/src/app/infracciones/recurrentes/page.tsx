import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { GestionInfraccionesRecurrentes } from "../../../components/infracciones/GestionInfraccionesRecurrentes";

export const metadata: Metadata = {
  title: "Infracciones recurrentes - carga.uy Backoffice",
};

export default function InfraccionesRecurrentesPage() {
  return (
    <PaginaProtegida rol="AUTORIDAD" titleKey="layout.pages.recurringInfractions.title">
      <GestionInfraccionesRecurrentes />
    </PaginaProtegida>
  );
}
