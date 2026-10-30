// Los mismos formatos que el detalle de infracción del frontoffice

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

export function esNoEncontrada(error: unknown): boolean {
  return (error as { status?: unknown } | undefined)?.status === 404;
}
