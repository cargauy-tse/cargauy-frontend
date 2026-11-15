"use client";

import { Badge, Table, Text } from "@mantine/core";
import type { EvidenciaEventoNoNotificado as Evidencia, EventoViaje, Pesaje } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante, formatearFechaHora } from "../../features/infracciones/formato";
import { kg } from "./TablaEventosCarga";
import classes from "./DetalleInfraccion.module.css";
import { GuiaDeLaEvidencia } from "./GuiaDeLaEvidencia";

const numeros = { fontVariantNumeric: "tabular-nums" } as const;

const COLORES: Record<EventoViaje["tipo"], string> = {
  INICIO: "gray",
  CARGA: "green",
  DESCARGA: "orange",
  INCIDENTE: "gray",
  FIN: "gray",
};

function pesoEvento(e: EventoViaje) {
  if (e.peso == null) return "—";
  if (e.tipo === "CARGA") return `+${kg(e.peso)}`;
  if (e.tipo === "DESCARGA") return `−${kg(e.peso)}`;
  return kg(e.peso);
}

function FilaPesaje({ pesaje }: { pesaje: Pesaje }) {
  return (
    <Table.Tr>
      <Table.Td>{formatearFechaHora(pesaje.fecha)}</Table.Td>
      <Table.Td>
        <Badge variant="light" radius="sm" color="primary">
          {t("infracciones.detalle.eventoNoNotificado.pesaje")}
        </Badge>
      </Table.Td>
      <Table.Td ta="right" style={numeros}>
        {kg(pesaje.peso)}
      </Table.Td>
    </Table.Tr>
  );
}

/**
 * Evidencia de EVENTO_NO_NOTIFICADO: un resumen con los dos pesajes consecutivos y la diferencia entre ellos, y una
 * tabla con los pesajes y los eventos notificados entre ambos, donde falta la carga o descarga que la explique.
 */
export function EvidenciaEventoNoNotificado({
  evidencia,
  rutaGuias,
}: {
  evidencia: Partial<Evidencia> & {
    guiaId: string;
    matricula: string;
    inicioViaje: string;
    pesajeAnterior: Pesaje;
    pesajeSiguiente: Pesaje;
    toleranciaKg: number;
  };
  /** Con la ruta del detalle de las guías, la guía es un enlace. */
  rutaGuias?: string;
}) {
  const { pesajeAnterior, pesajeSiguiente } = evidencia;
  const diferencia = evidencia.diferencia ?? pesajeSiguiente.peso - pesajeAnterior.peso;
  const eventos = evidencia.eventos ?? [];
  // "{guia}" queda sin reemplazar para poner la guía en su lugar
  const [antes, despues] = t("infracciones.detalle.eventoNoNotificado.resumen", {
    fecha: formatearFechaDeInstante(evidencia.inicioViaje),
    matricula: evidencia.matricula,
    pesoAnterior: kg(pesajeAnterior.peso),
    fechaAnterior: formatearFechaHora(pesajeAnterior.fecha),
    pesoSiguiente: kg(pesajeSiguiente.peso),
    fechaSiguiente: formatearFechaHora(pesajeSiguiente.fecha),
  }).split("{guia}");

  return (
    <>
      <Text className={classes.resumen}>
        {antes}
        <GuiaDeLaEvidencia guiaId={evidencia.guiaId} rutaGuias={rutaGuias}>
          {t("infracciones.detalle.eventoNoNotificado.guia")}
        </GuiaDeLaEvidencia>
        {despues}{" "}
        {t(
          diferencia > 0
            ? "infracciones.detalle.eventoNoNotificado.aumento"
            : "infracciones.detalle.eventoNoNotificado.disminucion",
          { diferencia: kg(Math.abs(diferencia)), tolerancia: kg(evidencia.toleranciaKg) },
        )}{" "}
        {eventos.length === 0
          ? t("infracciones.detalle.eventoNoNotificado.sinEventos")
          : eventos.length === 1
            ? t("infracciones.detalle.eventoNoNotificado.unEvento")
            : t("infracciones.detalle.eventoNoNotificado.eventos", { cantidad: eventos.length })}
      </Text>
      {eventos.length > 0 && (
        <Table.ScrollContainer minWidth={400}>
          <Table verticalSpacing="xs" withTableBorder aria-label={t("infracciones.detalle.eventoNoNotificado.listaLabel")}>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>{t("infracciones.detalle.eventoNoNotificado.columnas.fecha")}</Table.Th>
                <Table.Th>{t("infracciones.detalle.eventoNoNotificado.columnas.registro")}</Table.Th>
                <Table.Th ta="right">{t("infracciones.detalle.eventoNoNotificado.columnas.peso")}</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              <FilaPesaje pesaje={pesajeAnterior} />
              {eventos.map((e) => (
                <Table.Tr key={e.id}>
                  <Table.Td>{formatearFechaHora(e.timestamp)}</Table.Td>
                  <Table.Td>
                    <Badge variant="light" radius="sm" color={COLORES[e.tipo]}>
                      {t(`infracciones.detalle.eventosCarga.tipos.${e.tipo}`)}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="right" style={numeros}>
                    {pesoEvento(e)}
                  </Table.Td>
                </Table.Tr>
              ))}
              <FilaPesaje pesaje={pesajeSiguiente} />
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </>
  );
}
