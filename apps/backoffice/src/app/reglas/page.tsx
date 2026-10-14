import type { Metadata } from "next";
import { Text } from "@mantine/core";
import { PaginaProtegida } from "../../components/auth/PaginaProtegida";
import { ReglasFiscalizacion } from "../../components/reglas/ReglasFiscalizacion";
import { t } from "../../i18n";

export const metadata: Metadata = {
  title: "Reglas de fiscalización - carga.uy Backoffice",
};

export default function ReglasPage() {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.rules.title">
      <Text c="dimmed" mt="xs" mb="xl" maw="62ch">
        {t("reglas.subtitle")}
      </Text>
      <ReglasFiscalizacion />
    </PaginaProtegida>
  );
}
