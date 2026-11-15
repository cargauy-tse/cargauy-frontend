import { Badge, type BadgeProps } from "@mantine/core";
import type { EstadoGuia } from "../../features/guias/types";
import { t } from "../../i18n";

const COLORES: Record<EstadoGuia, string> = {
  INCOMPLETA: "yellow",
  PENDIENTE: "primary",
  EN_CURSO: "teal",
  FINALIZADA: "gray",
  NO_REALIZADA: "red",
};

export function EstadoGuiaBadge({ estado, ...props }: { estado: EstadoGuia } & Omit<BadgeProps, "color">) {
  return (
    <Badge color={COLORES[estado]} variant="light" radius="sm" {...props}>
      {t(`guias.alta.estados.${estado}`)}
    </Badge>
  );
}
