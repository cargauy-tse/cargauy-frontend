import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaProtegida } from "../../../../components/auth/PaginaProtegida";
import { DetalleAuditoria } from "../../../../components/auditoria/DetalleAuditoria";

export const metadata: Metadata = {
  title: "Detalle de auditoría - carga.uy Backoffice",
};

export default function DetalleAuditoriaPage({ params }: PageProps<"/auditoria/infracciones/[id]">) {
  return (
    <PaginaProtegida rol="ADMINISTRADOR" titleKey="layout.pages.auditDetail.title">
      <Suspense fallback={<p>Cargando...</p>}>
        <DetalleAuditoriaConId params={params} />
      </Suspense>
    </PaginaProtegida>
  );
}

async function DetalleAuditoriaConId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DetalleAuditoria id={id} />;
}
