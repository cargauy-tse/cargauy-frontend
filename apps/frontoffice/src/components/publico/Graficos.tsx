"use client";

import { Tooltip, VisuallyHidden } from "@mantine/core";
import classes from "./Publico.module.css";

const formatoEntero = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 0 });
const formatoToneladas = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });
const formatoMesCorto = new Intl.DateTimeFormat("es-UY", { month: "short", timeZone: "UTC" });
const formatoMesLargo = new Intl.DateTimeFormat("es-UY", { month: "long", year: "numeric", timeZone: "UTC" });

export const formatearEntero = (n: number) => formatoEntero.format(n);

/** kg → "1.234,5" (toneladas). */
export const formatearToneladas = (kg: number) => formatoToneladas.format(kg / 1000);

/** "2026-10" → fecha UTC del día 1 (sin corrimiento de huso). */
const fechaDeMes = (mes: string) => {
  const [anio, numero] = mes.split("-").map(Number);
  return new Date(Date.UTC(anio, numero - 1, 1));
};

export const nombreMesCorto = (mes: string) => formatoMesCorto.format(fechaDeMes(mes)).replace(".", "");
export const nombreMesLargo = (mes: string) => formatoMesLargo.format(fechaDeMes(mes));

export type Barra = {
  clave: string;
  etiqueta: string;
  valor: number;
  /** Texto del valor al lado de la barra. */
  texto: string;
  /** Texto del tooltip (detalle de la barra). */
  detalle?: string;
};

/**
 * Barras horizontales de una sola serie. Cada fila lleva su valor escrito,
 * así que el gráfico se lee sin depender del color ni del tooltip.
 */
export function BarrasHorizontales({
  barras,
  etiqueta,
}: {
  barras: Barra[];
  /** Nombre accesible de la lista. */
  etiqueta: string;
}) {
  const maximo = Math.max(1, ...barras.map((b) => b.valor));
  return (
    <ul className={classes.barras} aria-label={etiqueta}>
      {barras.map((b) => (
        <li key={b.clave}>
          <Tooltip
              label={b.detalle ?? b.texto}
              withArrow
              position="top-start"
              disabled={!b.detalle}
              multiline
              maw={280}
            >
              <div className={classes.barraFila} tabIndex={b.detalle ? 0 : undefined}>
                <span className={classes.barraEtiqueta}>{b.etiqueta}</span>
                <span className={classes.barraPista}>
                  <span
                    className={classes.barra}
                    style={{ width: `calc((100% - 9rem) * ${b.valor / maximo})` }}
                    aria-hidden
                  />
                  <span className={classes.barraValor}>{b.texto}</span>
                  {b.detalle && <VisuallyHidden>{b.detalle}</VisuallyHidden>}
                </span>
              </div>
            </Tooltip>
        </li>
      ))}
    </ul>
  );
}

export type Columna = {
  /** yyyy-MM. */
  mes: string;
  valor: number;
  detalle: string;
};

/** Columnas de los 12 meses, con el valor encima de cada una. */
export function ColumnasMensuales({
  columnas,
  etiqueta,
}: {
  columnas: Columna[];
  etiqueta: string;
}) {
  const maximo = Math.max(1, ...columnas.map((c) => c.valor));
  return (
    <div>
      <ul className={classes.columnas} aria-label={etiqueta}>
        {columnas.map((c) => (
          <li key={c.mes} style={{ height: "100%", minWidth: 0 }}>
            <Tooltip
              label={c.detalle}
              withArrow
              multiline
              maw={260}
            >
              <div className={classes.columna} tabIndex={0}>
                <span className={classes.columnaValor} aria-hidden>
                  {formatearEntero(c.valor)}
                </span>
                <span
                  className={classes.columnaBarra}
                  style={{ height: `calc((100% - 1.2rem) * ${c.valor / maximo})` }}
                  aria-hidden
                />
                <VisuallyHidden>{c.detalle}</VisuallyHidden>
              </div>
            </Tooltip>
          </li>
        ))}
      </ul>
      <div className={classes.meses} aria-hidden>
        {columnas.map((c) => (
          <span key={c.mes}>{nombreMesCorto(c.mes)}</span>
        ))}
      </div>
    </div>
  );
}
