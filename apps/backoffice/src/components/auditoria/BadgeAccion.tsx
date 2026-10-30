import { Badge } from "@mantine/core";
import { etiquetaAccion } from "../../features/auditoria/formato";
import type { AccionAuditoria } from "../../features/auditoria/types";

export function BadgeAccion({ accion }: { accion: AccionAuditoria }) {
  return (
    <Badge variant="light" color="primary" radius="sm">
      {etiquetaAccion(accion)}
    </Badge>
  );
}
