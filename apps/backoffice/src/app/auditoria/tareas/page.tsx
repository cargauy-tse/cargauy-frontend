import type { Metadata } from "next";
import { Text } from "@mantine/core";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { TareasProgramadas } from "../../../components/tareas/TareasProgramadas";
import { t } from "../../../i18n";

export const metadata: Metadata = {
  title: "Tareas programadas - carga.uy Backoffice",
};

export default function TareasPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.tasks.title">
      <Text c="dimmed" mt="xs" mb="xl" maw="62ch">
        {t("tareas.subtitle")}
      </Text>
      <TareasProgramadas />
    </PaginaProtegida>
  );
}
