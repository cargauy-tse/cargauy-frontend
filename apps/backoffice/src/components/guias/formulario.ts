// Los mismos formatos que las guías del frontoffice
import type { AsignacionGuia } from "../../features/guias/types";

/** "Apellido, Nombre", o null si no tiene chofer asignado. */
export function nombreChofer(guia: AsignacionGuia): string | null {
  if (!guia.choferNombre && !guia.choferApellido) return null;
  return [guia.choferApellido, guia.choferNombre].filter(Boolean).join(", ");
}

const formatoFechaHora = new Intl.DateTimeFormat("es-UY", {
  dateStyle: "short",
  timeStyle: "short",
  // es-UY usa 12 horas ("3:05 p. m.") por defecto
  hourCycle: "h23",
  timeZone: "America/Montevideo",
});

/** Instante ISO-8601 → fecha y hora de Uruguay, en 24 horas. */
export function formatearFechaHora(instante: string): string {
  const fecha = new Date(instante);
  return Number.isNaN(fecha.getTime()) ? instante : formatoFechaHora.format(fecha);
}

/** Hoy en Uruguay, en ISO (yyyy-MM-dd). */
export function hoyEnMontevideo(): string {
  // en-CA formatea como yyyy-MM-dd
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montevideo" }).format(new Date());
}

const formatoSoloFecha = new Intl.DateTimeFormat("es-UY", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Montevideo",
});

/** Instante ISO-8601 → fecha de Uruguay (dd/MM/yyyy), sin la hora. */
export function formatearFechaDeInstante(instante: string): string {
  const fecha = new Date(instante);
  return Number.isNaN(fecha.getTime()) ? instante : formatoSoloFecha.format(fecha);
}

/** yyyy-MM-dd → dd/MM/yyyy, sin pasar por Date (que la tomaría en UTC). */
export function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${anio}`;
}

const formatoKg = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 3 });

export function formatearKg(valor: number): string {
  return formatoKg.format(valor);
}

const formatoKm = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });

export function formatearKm(valor: number): string {
  return `${formatoKm.format(valor)} km`;
}

/** Segundos → "5 h 9 min" (o "45 min"). */
export function formatearDuracion(segundos: number): string {
  const minutos = Math.round(segundos / 60);
  const horas = Math.floor(minutos / 60);
  return horas ? `${horas} h ${minutos % 60} min` : `${minutos} min`;
}

/** Si la respuesta fue un 404 (la guía no existe). */
export function esNoEncontrada(error: unknown): boolean {
  return (error as { status?: unknown } | undefined)?.status === 404;
}
