import type { Metadata } from "next";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { PistaAuditoria } from "../../../components/auditoria/PistaAuditoria";

export const metadata: Metadata = {
  title: "Auditoría de infracciones - carga.uy Backoffice",
};

export default function AuditoriaInfraccionesPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.auditInfractions.title">
      <PistaAuditoria />
    </PaginaProtegida>
  );
}
