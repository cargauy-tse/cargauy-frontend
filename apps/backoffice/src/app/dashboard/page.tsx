import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";

export const metadata: Metadata = {
  title: "Dashboard - carga.uy Backoffice",
};

export default function DashboardPage() {
  return <PaginaProtegida rol="AUTORIDAD" titleKey="layout.pages.dashboard.title" />;
}
