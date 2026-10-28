/** Valores del enum TipoInfraccion del backend. */
export const TIPOS_INFRACCION = [
  "EXCESO_DE_CARGA_EXPLICITO",
  "EXCESO_DE_CARGA_IMPLICITO",
  "VEHICULO_SIN_HABILITACION_VIGENTE",
  "VIAJE_SIN_GUIA",
  "DESVIO_DE_RUTA",
  "EVENTO_NO_NOTIFICADO",
  "SECUENCIA_DE_EVENTOS_IMPOSIBLE",
] as const;
export type TipoInfraccion = (typeof TIPOS_INFRACCION)[number];

export const TIPOS_INFRACCION_RECURRENTE = [
  "EXCESO_DE_CARGA_RECURRENTE",
  "VEHICULO_SIN_HABILITACION_VIGENTE_RECURRENTE",
  "VIAJE_SIN_GUIA_RECURRENTE",
  "DESVIO_DE_RUTA_RECURRENTE",
  "EVENTO_NO_NOTIFICADO_RECURRENTE",
  "SECUENCIA_DE_EVENTOS_IMPOSIBLE_RECURRENTE",
] as const;
export type TipoInfraccionRecurrente = (typeof TIPOS_INFRACCION_RECURRENTE)[number];

/** Valores del enum EstadoInfraccion del backend. */
export const ESTADOS_INFRACCION = ["NOTIFICADA", "EN_DESCARGO", "DESESTIMADA", "CONFIRMADA"] as const;
export type EstadoInfraccion = (typeof ESTADOS_INFRACCION)[number];

/** ResumenInfraccionDto (GET /empresas/{id}/infracciones). */
export type ResumenInfraccion = {
  id: string;
  tipo: TipoInfraccion;
  estado: EstadoInfraccion;
  empresaId: string;
  empresaNombre: string;
  vehiculoId: string | null;
  matricula: string | null;
  /** ISO-8601. */
  creado: string;
  /** ISO-8601; null mientras no se notificó a la empresa. */
  limiteDescargo: string | null;
};

/** DetalleInfraccionDto (GET /infracciones/{id}). */
export type DetalleInfraccion = ResumenInfraccion & {
  evidencia: Record<string, unknown> | null;
  descargo: { descripcion: string; presentado: string } | null;
  resolucion: { decision: "CONFIRMAR" | "DESESTIMAR"; fundamento: string; resuelto: string } | null;
  puedePresentarDescargo: boolean;
};

export type ResumenInfraccionRecurrente = {
  id: string;
  tipo: TipoInfraccionRecurrente;
  empresaId: string;
  empresaNombre: string;
  fecha: string;
  infracciones: string[];
};

/** ResumenNotificacionDto (GET /notificaciones). */
export type ResumenNotificacion = {
  id: string;
  infraccionId: string;
  empresaId: string;
  leida: boolean;
};

export type ListarInfraccionesArgs = {
  empresaId: string;
  page: number;
  size: number;
};


/** Pendiente de resolver por el funcionario: en descargo, o notificada con el plazo del descargo vencido. */
export function estaPorResolver(i: Pick<ResumenInfraccion, "estado" | "limiteDescargo">, ahora = new Date()): boolean {
  if (i.estado === "EN_DESCARGO") return true;
  return i.estado === "NOTIFICADA" && i.limiteDescargo !== null && new Date(i.limiteDescargo) < ahora;
}
