import type { Metadata } from "next";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";

export const metadata: Metadata = {
  title: "Notificaciones - carga.uy Frontoffice",
};

export default function NotificacionesPage() {
  return <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.notifications.title" />;
}
