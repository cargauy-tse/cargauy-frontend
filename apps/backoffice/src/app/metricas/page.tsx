import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { MetricasSistema } from "../../components/metricas/MetricasSistema";

export const metadata: Metadata = {
  title: "Métricas del sistema - carga.uy Backoffice",
};

export default function MetricasPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.metrics.title">
      <MetricasSistema />
    </PaginaProtegida>
  );
}
