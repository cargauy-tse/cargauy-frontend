import { Badge, type BadgeProps } from "@mantine/core";
import type { EstadoInfraccion } from "../../features/infracciones/types";
import { t } from "../../i18n";

export const COLORES_ESTADO: Record<EstadoInfraccion, string> = {
  NOTIFICADA: "yellow",
  EN_DESCARGO: "primary",
  CONFIRMADA: "red",
  DESESTIMADA: "gray",
};

export function EstadoInfraccionBadge({
  estado,
  ...props
}: { estado: EstadoInfraccion } & Omit<BadgeProps, "color">) {
  return (
    <Badge color={COLORES_ESTADO[estado]} variant="light" radius="xl" {...props}>
      {t(`infracciones.estados.${estado}`)}
    </Badge>
  );
}
