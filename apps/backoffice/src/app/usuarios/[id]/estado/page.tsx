import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { CambiarEstadoUsuario } from "../../../../components/usuarios/CambiarEstadoUsuario";

export const metadata: Metadata = {
  title: "Estado de usuario - carga.uy Backoffice",
};

export default function CambiarEstadoUsuarioPage({ params }: PageProps<"/usuarios/[id]/estado">) {
  return (
    <PaginaProtegida rol="ADMINISTRADOR">
      <Suspense fallback={<p>Cargando...</p>}>
        <CambiarEstadoUsuarioConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function CambiarEstadoUsuarioConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CambiarEstadoUsuario id={id} />;
}
