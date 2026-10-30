import type { PaginacionArgs } from "../usuarios/types";

export const ACCIONES_AUDITORIA = [
  "DETECCION",
  "PRESENTACION_DESCARGO",
  "CONFIRMACION",
  "DESESTIMACION",
  "DETECCION_RECURRENTE",
] as const;

export type AccionAuditoria = (typeof ACCIONES_AUDITORIA)[number];

/** Un registro es de una infracción o de una infracción recurrente: el otro id viene en null. */
export type ResumenAuditoria = {
  id: string;
  timestamp: string;
  accion: AccionAuditoria;
  infraccionId: string | null;
  infraccionRecurrenteId: string | null;
  tipo: string | null;
  empresaId: string | null;
  empresaNombre: string | null;
  // null en las acciones automáticas del sistema
  usuarioId: string | null;
  usuarioNombre: string | null;
};

export type DetalleAuditoria = ResumenAuditoria & {
  estadoAnterior: string | null;
  estadoNuevo: string | null;
  // estado actual de la infracción; null en las recurrentes
  estadoInfraccion: string | null;
  matricula: string | null;
};

export type ListarAuditoriaArgs = PaginacionArgs & {
  accion?: AccionAuditoria;
  empresaId?: string;
  // yyyy-MM-dd, hasta inclusive
  desde?: string;
  hasta?: string;
};
