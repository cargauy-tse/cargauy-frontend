import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleEncargado } from "../../../components/encargados/DetalleEncargado";

export const metadata: Metadata = {
  title: "Detalle del encargado - carga.uy Frontoffice",
};

export default function DetalleEncargadoPage({ params }: PageProps<"/encargados/[id]">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.managerDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleEncargadoConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleEncargadoConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleEncargado id={id} />;
}
