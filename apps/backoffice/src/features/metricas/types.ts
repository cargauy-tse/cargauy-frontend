/** Respuestas de GET /admin/metricas y de los health checks públicos (/health/*). */

export type EstadoInstancia = "UP" | "STALE";

/** Percentiles de una ventana de duraciones recientes, en milisegundos. */
export type Latencia = {
  muestras: number;
  p50: number;
  p95: number;
  p99: number;
  max: number;
};

/** Contadores acumulados de un componente desde que arrancó la instancia. */
export type Medicion = {
  procesados: number;
  descartados: number;
  errores: Record<string, number>;
  latenciaMs: Latencia | null;
  demoraMs: Latencia | null;
  lag: number | null;
};

export type InstanciaMetricas = {
  instancia: string;
  estado: EstadoInstancia;
  inicio: string | null;
  tomadaEn: string | null;
  mediciones: Record<string, Medicion>;
};

export type Metricas = {
  generado: string;
  logica: InstanciaMetricas;
  /** null si el backend no pudo leer Mongo. */
  ingesta: InstanciaMetricas[] | null;
};

export type EstadoChequeo = "UP" | "DOWN" | "NO_CONFIGURADO";

export type Salud = {
  estado: EstadoChequeo;
  chequeos: Record<string, EstadoChequeo>;
};

/** Componente de la API REST dentro de las mediciones de la lógica. */
export const COMPONENTE_API = "api";
