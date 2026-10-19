import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { SubirDocumentoVehiculo } from "../../../../components/vehiculos/SubirDocumentoVehiculo";

export const metadata: Metadata = {
  title: "Subir ITV - carga.uy Frontoffice",
};

export default function SubirItvPage({ params }: PageProps<"/vehiculos/[id]/itv">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.uploadItv.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <SubirItvConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function SubirItvConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SubirDocumentoVehiculo id={id} tipo="itv" />;
}
