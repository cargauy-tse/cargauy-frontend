import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { SubirDocumentoVehiculo } from "../../../../components/vehiculos/SubirDocumentoVehiculo";

export const metadata: Metadata = {
  title: "Subir PNC - carga.uy Frontoffice",
};

export default function SubirPncPage({ params }: PageProps<"/vehiculos/[id]/pnc">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.uploadPnc.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <SubirPncConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function SubirPncConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <SubirDocumentoVehiculo id={id} tipo="pnc" />;
}
