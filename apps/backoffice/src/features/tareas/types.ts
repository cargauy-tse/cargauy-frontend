/** Respuesta de POST /tareas/auditoria-tracking. */
export type ResultadoAuditoriaTracking = {
  /** Inicio de la ventana auditada (instante ISO, según cuándo se guardó cada evento). */
  desde: string;
  /** Fin de la ventana, exclusive (instante ISO). */
  hasta: string;
  matriculasConActividad: number;
  viajesSinGuia: number;
  sinHabilitacionVigente: number;
  matriculasNoIdentificadas: number;
};

/** Respuesta de POST /tareas/auditoria-pesaje. */
export type ResultadoAuditoriaPesaje = {
  /** Primer día auditado (YYYY-MM-DD). */
  desde: string;
  /** Último día auditado, inclusive (YYYY-MM-DD). */
  hasta: string;
  pesajes: number;
  sinVehiculo: number;
  excesos: number;
  errores: number;
  /** Nodos de balanzas que no respondieron; sus días se auditan en una próxima ejecución. */
  nodosSinRespuesta: string[];
};
