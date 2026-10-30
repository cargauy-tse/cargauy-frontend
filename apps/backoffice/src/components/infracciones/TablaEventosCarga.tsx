"use client";

import { Badge, Table } from "@mantine/core";
import type { EventoViaje } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaHora, formatearKg } from "../../features/infracciones/formato";

export const kg = (valor: number) => `${formatearKg(valor)} kg`;

export type Movimiento = EventoViaje & { tipo: "CARGA" | "DESCARGA"; peso: number; acumulada: number };

/**
 * Las cargas y descargas con la carga acumulada tras cada una, como la reconstruye el backend: empieza vacío.
 * Con {@link sinNegativa} la carga no baja de cero; sin él, una descarga mayor a la carga la deja negativa.
 */
export function movimientos(eventos: EventoViaje[], { sinNegativa = false } = {}): Movimiento[] {
  let carga = 0;
  return eventos
    .filter((e): e is EventoViaje & { tipo: "CARGA" | "DESCARGA"; peso: number } =>
      (e.tipo === "CARGA" || e.tipo === "DESCARGA") && e.peso != null,
    )
    .map((e) => {
      carga = e.tipo === "CARGA" ? carga + e.peso : carga - e.peso;
      if (sinNegativa) carga = Math.max(0, carga);
      return { ...e, acumulada: carga };
    });
}

const numeros = { fontVariantNumeric: "tabular-nums" } as const;

/** Las cargas y descargas en orden; en rojo la carga acumulada que {@link resaltar} marca como inconsistente. */
export function TablaEventosCarga({
  movimientos,
  resaltar,
  label,
}: {
  movimientos: Movimiento[];
  resaltar: (m: Movimiento) => boolean;
  label: string;
}) {
  return (
    <Table.ScrollContainer minWidth={480}>
      <Table verticalSpacing="xs" withTableBorder aria-label={label}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>#</Table.Th>
            <Table.Th>{t("infracciones.detalle.eventosCarga.columnas.fecha")}</Table.Th>
            <Table.Th>{t("infracciones.detalle.eventosCarga.columnas.evento")}</Table.Th>
            <Table.Th ta="right">{t("infracciones.detalle.eventosCarga.columnas.peso")}</Table.Th>
            <Table.Th ta="right">{t("infracciones.detalle.eventosCarga.columnas.acumulada")}</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {movimientos.map((m, i) => {
            const esCarga = m.tipo === "CARGA";
            const resaltado = resaltar(m);
            return (
              <Table.Tr key={m.id}>
                <Table.Td c="dimmed">{i + 1}</Table.Td>
                <Table.Td>{formatearFechaHora(m.timestamp)}</Table.Td>
                <Table.Td>
                  <Badge variant="light" radius="sm" color={esCarga ? "green" : "orange"}>
                    {t(`infracciones.detalle.eventosCarga.tipos.${m.tipo}`)}
                  </Badge>
                </Table.Td>
                <Table.Td ta="right" style={numeros}>
                  {esCarga ? "+" : "−"}
                  {kg(m.peso)}
                </Table.Td>
                <Table.Td ta="right" fw={resaltado ? 700 : undefined} c={resaltado ? "red" : undefined} style={numeros}>
                  {m.acumulada < 0 ? `−${kg(-m.acumulada)}` : kg(m.acumulada)}
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}
