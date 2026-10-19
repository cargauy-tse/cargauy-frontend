import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../components/auth/PaginaProtegida";
import { DetalleUsuario } from "../../../components/usuarios/DetalleUsuario";

export const metadata: Metadata = {
  title: "Detalle de usuario - carga.uy Backoffice",
};

export default function DetalleUsuarioPage({ params }: PageProps<"/usuarios/[id]">) {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.userDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleUsuarioConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleUsuarioConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleUsuario id={id} />;
}
