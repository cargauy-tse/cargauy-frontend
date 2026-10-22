import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { ModificarUsuario } from "../../../../components/usuarios/ModificarUsuario";

export const metadata: Metadata = {
  title: "Modificar usuario - carga.uy Backoffice",
};

export default function ModificarUsuarioPage({ params }: PageProps<"/usuarios/[id]/modificar">) {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="usuarios.modify.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <ModificarUsuarioConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function ModificarUsuarioConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ModificarUsuario id={id} />;
}
