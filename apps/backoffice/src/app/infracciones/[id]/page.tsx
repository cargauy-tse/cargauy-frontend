import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleInfraccion } from "../../../components/infracciones/DetalleInfraccion";

export const metadata: Metadata = {
  title: "Detalle de la infracción - carga.uy Backoffice",
};

export default function DetalleInfraccionPage({ params, searchParams }: PageProps<"/infracciones/[id]">) {
  return (
    <PaginaProtegida rol={["ADMINISTRADOR", "AUTORIDAD"]} titleKey="layout.pages.infractionDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleInfraccionConId params={params} searchParams={searchParams} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleInfraccionConId({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  // el registro de auditoría desde el que se llegó, para volver a él
  const { auditoria } = await searchParams;
  return <DetalleInfraccion id={id} auditoriaId={typeof auditoria === "string" ? auditoria : undefined} />;
}
