import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";

/** Cuerpo de todos los errores de la API (ErrorDto del backend). */
export type ErrorApi = {
  estado: number;
  /** Motivo estable (CodigoError del backend): es lo que se traduce. */
  codigo: string;
  /** Descripción para desarrolladores, no para mostrar al usuario. */
  mensaje: string;
  detalles?: string[];
};

/** Error de una mutation/query de RTK Query, en una forma fácil de traducir. */
export type ErrorNormalizado = {
  /** Código HTTP, o null si no hubo respuesta (sin red, CORS, etc.). */
  estado: number | null;
  /** CodigoError del backend, si vino. */
  codigo: string | null;
  detalles: string[];
};

export function normalizarError(
  error: FetchBaseQueryError | SerializedError | undefined,
): ErrorNormalizado | null {
  if (!error) return null;
  if (!("status" in error)) return { estado: null, codigo: null, detalles: [] };
  const estado = typeof error.status === "number" ? error.status : null;
  const data = error.data as Partial<ErrorApi> | undefined;
  return {
    estado,
    codigo: typeof data?.codigo === "string" ? data.codigo : null,
    detalles: Array.isArray(data?.detalles) ? data.detalles : [],
  };
}
