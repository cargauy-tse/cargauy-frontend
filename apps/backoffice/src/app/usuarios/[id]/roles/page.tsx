import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { AsignarRol } from "../../../../components/usuarios/AsignarRol";

export const metadata: Metadata = {
  title: "Asignar rol - carga.uy Backoffice",
};

export default function AsignarRolPage({ params }: PageProps<"/usuarios/[id]/roles">) {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="usuarios.assignRole.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <AsignarRolConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function AsignarRolConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AsignarRol id={id} />;
}
