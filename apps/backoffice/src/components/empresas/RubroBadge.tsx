import { Badge, type BadgeProps } from "@mantine/core";
import { nombreRubro } from "../../features/empresas/rubros";

export function RubroBadge({ rubro, ...props }: { rubro: string } & Omit<BadgeProps, "color" | "variant" | "radius">) {
  return (
    <Badge variant="light" color="primary" radius="sm" {...props}>
      {nombreRubro(rubro)}
    </Badge>
  );
}
