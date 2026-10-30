import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { SubirPermisoEmpresa } from "../../../../components/empresas/SubirPermisoEmpresa";

export const metadata: Metadata = {
  title: "Reemplazar permiso - carga.uy Frontoffice",
};

export default function ReemplazarPermisoPage({ params }: PageProps<"/empresa/permisos/[permisoId]">) {
  return (
    <PaginaProtegida roles={["ENCARGADO_EMPRESA"]} titleKey="layout.pages.replacePermit.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <ReemplazarPermisoConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function ReemplazarPermisoConId({ params }: { params: Promise<{ permisoId: string }> }) {
  const { permisoId } = await params;
  return <SubirPermisoEmpresa permisoId={permisoId} />;
}
