import { Badge } from "@mantine/core";

/** Rubro y tipo de carga de la guía, con el mismo estilo que el rubro de la empresa. */
export function EtiquetaBadge({ children }: { children: string }) {
  return (
    <Badge variant="light" color="primary" radius="sm">
      {children}
    </Badge>
  );
}
