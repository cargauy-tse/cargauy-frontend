import dayjs from "dayjs";
import "dayjs/locale/es";
import type { Granularidad, ViajesPeriodo, Zona } from "./types";

const LOCALE = "es-UY";

const entero = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 1 });
const porcentajeFmt = new Intl.NumberFormat(LOCALE, {
  style: "percent",
  maximumFractionDigits: 1,
});

export function formatearEntero(n: number): string {
  return entero.format(n);
}

/** kg -> toneladas, con un decimal. */
export function toneladas(kg: number): number {
  return Math.round(kg / 100) / 10;
}

export function formatearToneladas(kg: number): string {
  return `${decimal.format(toneladas(kg))} t`;
}

/** Tasa entre 0 y 1; "—" si no hay detectadas. */
export function formatearTasa(tasa: number | null): string {
  return tasa === null ? "—" : porcentajeFmt.format(tasa);
}

export function formatearFecha(fecha: string): string {
  return dayjs(fecha).locale("es").format("DD/MM/YYYY");
}

/** Etiqueta corta del eje: "7 oct", "12 oct" (semana) u "oct 26". */
export function etiquetaPeriodo(p: ViajesPeriodo, g: Granularidad): string {
  const d = dayjs(p.desde).locale("es");
  return g === "MES" ? d.format("MMM YY") : d.format("D MMM");
}

/** Etiqueta larga (tooltip, tablas): el intervalo completo. */
export function descripcionPeriodo(p: ViajesPeriodo, g: Granularidad): string {
  if (g === "DIA") return formatearFecha(p.desde);
  if (g === "MES" && dayjs(p.desde).date() === 1) {
    const mes = dayjs(p.desde).locale("es").format("MMMM YYYY");
    return mes.charAt(0).toUpperCase() + mes.slice(1);
  }
  return `${formatearFecha(p.desde)} – ${formatearFecha(p.hasta)}`;
}

export function describirZona(zona: Zona): string {
  return `${decimal.format(zona.radioKm)} km alrededor de ${zona.latitud.toFixed(4)}, ${zona.longitud.toFixed(4)}`;
}
