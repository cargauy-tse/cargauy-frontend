"use client";

import { Text } from "@mantine/core";
import type { EvidenciaExcesoDeCargaImplicito as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante } from "../../features/infracciones/formato";
import { kg, movimientos, TablaEventosCarga } from "./TablaEventosCarga";
import classes from "./DetalleInfraccion.module.css";
import { GuiaDeLaEvidencia } from "./GuiaDeLaEvidencia";

/**
 * Evidencia de EXCESO_DE_CARGA_IMPLICITO: un resumen con la carga acumulada según los eventos y la carga máxima
 * permitida, seguido de las cargas y descargas que se usaron para calcularla.
 */
export function EvidenciaExcesoDeCargaImplicito({
  evidencia,
  rutaGuias,
}: {
  evidencia: Partial<Evidencia> & {
    guiaId: string;
    matricula: string;
    inicioViaje: string;
    cargaAcumulada: number;
    capacidad: number;
    toleranciaKg: number;
    cargaMaximaPermitida: number;
  };
  /** Con la ruta del detalle de las guías, la guía es un enlace. */
  rutaGuias?: string;
}) {
  const lista = movimientos(evidencia.eventos ?? [], { sinNegativa: true });
  const exceso = evidencia.exceso ?? evidencia.cargaAcumulada - evidencia.cargaMaximaPermitida;
  // "{guia}" queda sin reemplazar para poner la guía en su lugar
  const [antes, despues] = t("infracciones.detalle.excesoImplicito.resumen", {
    fecha: formatearFechaDeInstante(evidencia.inicioViaje),
    matricula: evidencia.matricula,
    carga: kg(evidencia.cargaAcumulada),
  }).split("{guia}");

  return (
    <>
      <Text className={classes.resumen}>
        {antes}
        <GuiaDeLaEvidencia guiaId={evidencia.guiaId} rutaGuias={rutaGuias}>
          {t("infracciones.detalle.excesoImplicito.guia")}
        </GuiaDeLaEvidencia>
        {despues}{" "}
        {t("infracciones.detalle.excesoImplicito.regla", {
          capacidad: kg(evidencia.capacidad),
          tolerancia: kg(evidencia.toleranciaKg),
          maximo: kg(evidencia.cargaMaximaPermitida),
          exceso: kg(exceso),
        })}
        {/* las infracciones viejas no traen los eventos */}
        {lista.length > 0 && <> {t("infracciones.detalle.excesoImplicito.eventos", { cantidad: lista.length })}</>}
      </Text>
      {lista.length > 0 && (
        <TablaEventosCarga
          movimientos={lista}
          // en rojo la carga que supera el máximo permitido
          resaltar={(m) => m.acumulada > evidencia.cargaMaximaPermitida}
          label={t("infracciones.detalle.excesoImplicito.listaLabel")}
        />
      )}
    </>
  );
}
