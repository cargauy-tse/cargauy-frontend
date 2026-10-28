/**
 * Un valor publicado de la información pública (CeldaEstadisticaDto). Si no
 * alcanza el umbral de empresas viene suprimido: sin empresas, cantidad ni valor.
 */
export type CeldaEstadistica = {
  /** Valor de la dimensión (rubro, "2026-10", tipo de carga...); null en el total. */
  clave: string | null;
  suprimida: boolean;
  empresas: number | null;
  /** Lo que cuenta la tabla: vehículos, viajes o infracciones. */
  cantidad: number | null;
  /** Magnitud sumada en kg (capacidad o carga), si la tabla tiene una. */
  valor: number | null;
};

export type TablaEstadistica = {
  filas: CeldaEstadistica[];
  total: CeldaEstadistica;
};

/** GET /publico/estadisticas (EstadisticasPublicasDto). */
export type EstadisticasPublicas = {
  /** Mínimo de empresas distintas por valor publicado (AC05). */
  umbralEmpresas: number;
  /** Período de viajes e infracciones (yyyy-MM-dd, inclusive). */
  desde: string;
  hasta: string;
  /** ISO-8601. */
  generadoEn: string;
  /** cantidad = vehículos, valor = capacidad de carga (kg). */
  empresasPorRubro: TablaEstadistica;
  /** Claves VIGENTE, VENCIDO y SIN_PERMISO; cuenta empresas. */
  empresasPorPermiso: TablaEstadistica;
  /** Claves yyyy-MM; cantidad = viajes finalizados, valor = carga (kg). */
  viajesPorMes: TablaEstadistica;
  viajesPorTipoCarga: TablaEstadistica;
  /** cantidad = infracciones confirmadas. */
  infraccionesPorTipo: TablaEstadistica;
};

export type ResultadoValidacion =
  | "VIGENTE"
  | "VENCIDO"
  | "EMPRESA_DADA_DE_BAJA"
  | "NO_ENCONTRADO";

/** GET /publico/permisos/validacion (ValidacionPermisoDto). */
export type ValidacionPermiso = {
  resultado: ResultadoValidacion;
  /** Datos de la empresa: null si el resultado es NO_ENCONTRADO. */
  nombreEmpresa: string | null;
  numeroEmpresa: string | null;
  rubro: string | null;
  /** yyyy-MM-dd. */
  fechaVencimiento: string | null;
  /** Día (en Uruguay) contra el que se evaluó la vigencia, yyyy-MM-dd. */
  fechaConsulta: string;
};

export type ValidarPermisoArgs = {
  numero: string;
  codigo: string;
};
