import type { Metadata } from "next";
import { Text } from "@mantine/core";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { GestionNodos } from "../../components/nodos/GestionNodos";
import { t } from "../../i18n";

export const metadata: Metadata = {
  title: "Nodos periféricos - carga.uy Backoffice",
};

export default function NodosPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.nodes.title">
      <Text c="dimmed" mt="xs" mb="xl" maw="70ch">
        {t("nodos.subtitle")}
      </Text>
      <GestionNodos />
    </PaginaProtegida>
  );
}
