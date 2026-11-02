import dayjs from "dayjs";
import { es } from "../../i18n/es";

const LOCALE = "es-UY";

const entero = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const porcentaje = new Intl.NumberFormat(LOCALE, { style: "percent", maximumFractionDigits: 1 });
const ms = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });
const segundos = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 2 });

export function formatearEntero(n: number): string {
  return entero.format(n);
}

export function formatearPorcentaje(proporcion: number): string {
  return porcentaje.format(proporcion);
}

/** Milisegundos legibles: "0,42 ms", "180 ms", "1,25 s". */
export function formatearDuracion(milisegundos: number): string {
  if (milisegundos >= 1000) return `${segundos.format(milisegundos / 1000)} s`;
  return `${ms.format(milisegundos)} ms`;
}

export function formatearHora(fecha: string): string {
  return dayjs(fecha).format("HH:mm:ss");
}

export function totalErrores(errores: Record<string, number>): number {
  return Object.values(errores).reduce((suma, n) => suma + n, 0);
}

const NOMBRES: Record<string, string> = es.metricas.components;

/** Nombre legible de un componente (grupo de consumidor, "api", "tracking"). */
export function nombreComponente(componente: string): string {
  return NOMBRES[componente] ?? componente;
}
