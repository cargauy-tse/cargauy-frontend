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

export type Ubicacion = { latitud: number; longitud: number };

/** Evento GPS del vehículo. */
export type EventoTracking = {
  matricula: string;
  /** ISO-8601. */
  timestamp: string;
  ubicacion: Ubicacion;
  /** Solo en DESVIO_DE_RUTA. */
  fueraDeTolerancia?: boolean;
};

/** Evento de viaje registrado por el chofer. */
export type EventoViaje = {
  id: string;
  tipo: "INICIO" | "CARGA" | "DESCARGA" | "INCIDENTE" | "FIN";
  /** ISO-8601. */
  timestamp: string;
  guiaId: string;
  /** yyyy-MM-dd. */
  fechaGuia: string | null;
  ubicacion: Ubicacion | null;
  /** kg; solo CARGA/DESCARGA. */
  peso: number | null;
};

/** Base de las evidencias de un viaje (instantes ISO-8601). */
type EvidenciaViaje = {
  guiaId: string | null;
  matricula: string | null;
  inicioViaje: string | null;
  finViaje: string | null;
};

export type EvidenciaExcesoDeCargaExplicito = {
  matricula: string | null;
  fechaPesaje: string | null;
  pesoRegistrado: number | null;
  pesoVehiculo: number | null;
  capacidad: number | null;
  toleranciaKg: number | null;
  pesoMaximoPermitido: number | null;
  exceso: number | null;
};

export type EvidenciaViajeSinGuia = {
  matricula: string | null;
  fecha: string | null;
  cantidadEventosTracking: number | null;
  eventosTracking: EventoTracking[] | null;
};

export type EvidenciaVehiculoSinHabilitacionVigente = {
  matricula: string | null;
  fecha: string | null;
  vencimientoPermisoNacionalDeCirculacion: string | null;
  permisoNacionalDeCirculacionVigente: boolean | null;
  vencimientoInspeccionTecnicaVehicular: string | null;
  inspeccionTecnicaVehicularVigente: boolean | null;
  cantidadEventosTracking: number | null;
  eventosTracking: EventoTracking[] | null;
};

export type InconsistenciaSecuencia = { cargaAntes: number | null; pesoDescargado: number | null; eventos: EventoViaje[] | null };

export type EvidenciaSecuenciaDeEventosImposible = EvidenciaViaje & {
  inconsistencias: InconsistenciaSecuencia[] | null;
};

export type EvidenciaExcesoDeCargaImplicito = EvidenciaViaje & {
  eventos: EventoViaje[] | null;
  cargaAcumulada: number | null;
  pesoVehiculo: number | null;
  capacidad: number | null;
  toleranciaKg: number | null;
  cargaMaximaPermitida: number | null;
  exceso: number | null;
};

export type Pesaje = { fecha: string; peso: number };

export type EvidenciaEventoNoNotificado = EvidenciaViaje & {
  pesajeAnterior: Pesaje | null;
  pesajeSiguiente: Pesaje | null;
  /** kg; puede ser negativa. */
  diferencia: number | null;
  toleranciaKg: number | null;
  eventos: EventoViaje[] | null;
};

export type EvidenciaDesvioDeRuta = EvidenciaViaje & {
  toleranciaMetros: number | null;
  mayorDesvioMetros: number | null;
  posicionesFueraDeTolerancia: number | null;
  posicionesAuditadas: number | null;
  /** Ruta esperada de la guía en formato Encoded Polyline; las infracciones viejas no la traen. */
  rutaEsperada: string | null;
  eventosTracking: EventoTracking[] | null;
};

/**
 * Evidencia según el tipo de infracción. Las infracciones viejas pueden traer otro formato,
 * así que las claves son parciales y puede haber claves desconocidas.
 */
export type Evidencia =
  | { tipo: "EXCESO_DE_CARGA_EXPLICITO"; evidencia: Partial<EvidenciaExcesoDeCargaExplicito> }
  | { tipo: "VIAJE_SIN_GUIA"; evidencia: Partial<EvidenciaViajeSinGuia> }
  | { tipo: "VEHICULO_SIN_HABILITACION_VIGENTE"; evidencia: Partial<EvidenciaVehiculoSinHabilitacionVigente> }
  | { tipo: "SECUENCIA_DE_EVENTOS_IMPOSIBLE"; evidencia: Partial<EvidenciaSecuenciaDeEventosImposible> }
  | { tipo: "EXCESO_DE_CARGA_IMPLICITO"; evidencia: Partial<EvidenciaExcesoDeCargaImplicito> }
  | { tipo: "EVENTO_NO_NOTIFICADO"; evidencia: Partial<EvidenciaEventoNoNotificado> }
  | { tipo: "DESVIO_DE_RUTA"; evidencia: Partial<EvidenciaDesvioDeRuta> };

/** Evidencia vieja o desconocida: se muestra clave a clave. */
export type EvidenciaDesconocida = Record<string, unknown>;

/** AutorDto: el usuario que presentó el descargo o resolvió la infracción. */
export type Autor = { id: string; nombre: string; apellido: string; ci: string };

/** DetalleInfraccionDto (GET /infracciones/{id}). */
export type DetalleInfraccion = ResumenInfraccion & {
  evidencia: (Evidencia["evidencia"] & EvidenciaDesconocida) | null;
  /** autor null en los descargos y resoluciones viejos, anteriores a que se registrara. */
  descargo: { descripcion: string; presentado: string; autor: Autor | null } | null;
  resolucion: { decision: "CONFIRMAR" | "DESESTIMAR"; fundamento: string; resuelto: string; autor: Autor | null } | null;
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
