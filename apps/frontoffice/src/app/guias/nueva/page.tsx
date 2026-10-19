import type { Metadata } from "next";
import { Text } from "@mantine/core";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { AltaGuia } from "../../../components/guias/AltaGuia";
import { t } from "../../../i18n";

export const metadata: Metadata = {
  title: "Ingresar guía - carga.uy",
};

export default function NuevaGuiaPage() {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.newGuide.title">
      <Text c="dimmed" mt="xs" mb="xl" maw="62ch">
        {t("guias.alta.subtitle")}
      </Text>
      <AltaGuia />
    </PaginaProtegida>
  );
}
