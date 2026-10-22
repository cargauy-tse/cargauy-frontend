import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleEmpresa } from "../../../components/empresas/DetalleEmpresa";

export const metadata: Metadata = {
  title: "Detalle de la empresa - carga.uy Frontoffice",
};

export default function DetalleEmpresaPage({ params }: PageProps<"/empresas/[id]">) {
  return (
    <PaginaProtegida roles={["FUNCIONARIO"]} titleKey="layout.pages.companyDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleEmpresaConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleEmpresaConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleEmpresa id={id} />;
}
