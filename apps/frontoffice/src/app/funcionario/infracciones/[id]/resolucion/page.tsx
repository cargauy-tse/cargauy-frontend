import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../../components/auth/PaginaProtegida";
import { ResolucionInfraccion } from "../../../../../components/infracciones/ResolucionInfraccion";

export const metadata: Metadata = {
  title: "Resolver infracción - carga.uy Frontoffice",
};

export default function ResolucionInfraccionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.infractionResolution.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <ResolucionConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function ResolucionConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ResolucionInfraccion id={id} />;
}
