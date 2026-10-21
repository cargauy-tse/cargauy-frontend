import type { Metadata } from "next";
import { Suspense } from "react";
import { Text } from "@mantine/core";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { ModificarGuia } from "../../../../components/guias/ModificarGuia";
import { t } from "../../../../i18n";

export const metadata: Metadata = {
  title: "Modificar guía - carga.uy Frontoffice",
};

export default function ModificarGuiaPage({ params }: PageProps<"/guias/[id]/modificar">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.editGuide.title">
      <Text c="dimmed" mt="xs" mb="xl" maw="62ch">
        {t("guias.modificar.subtitle")}
      </Text>
      <Suspense fallback={<p>Cargando...</p>}>
        <ModificarGuiaConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function ModificarGuiaConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ModificarGuia id={id} />;
}
