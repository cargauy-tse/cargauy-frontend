import type { ReactNode } from "react";
import Link from "next/link";
import { Anchor, Text } from "@mantine/core";

/**
 * La guía nombrada en el resumen de una evidencia: un enlace a su detalle si
 * quien la ve puede consultar guías (la autoridad), o solo el texto (el
 * administrador).
 */
export function GuiaDeLaEvidencia({
  guiaId,
  rutaGuias,
  children,
}: {
  guiaId: string;
  rutaGuias?: string;
  children: ReactNode;
}) {
  if (!rutaGuias) {
    return (
      <Text span inherit fw={600}>
        {children}
      </Text>
    );
  }
  return (
    <Anchor component={Link} href={`${rutaGuias}/${encodeURIComponent(guiaId)}`} inherit fw={600}>
      {children}
    </Anchor>
  );
}
