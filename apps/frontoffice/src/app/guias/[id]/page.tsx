import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleGuia } from "../../../components/guias/DetalleGuia";

export const metadata: Metadata = {
  title: "Detalle de la guía - carga.uy Frontoffice",
};

export default function DetalleGuiaPage({ params }: PageProps<"/guias/[id]">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.guideDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleGuiaConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleGuiaConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleGuia id={id} />;
}
