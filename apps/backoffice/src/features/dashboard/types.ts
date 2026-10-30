/** Respuesta de GET /dashboard (DashboardDto del backend). */

export const TIPOS_CARGA = ["GENERAL", "GRANEL", "REFRIGERADA", "PELIGROSA"] as const;
export type TipoCarga = (typeof TIPOS_CARGA)[number];

export type Granularidad = "DIA" | "SEMANA" | "MES";

/** Origen o destino del viaje. */
export type ExtremoViaje = "origen" | "destino";

export type Zona = {
  latitud: number;
  longitud: number;
  radioKm: number;
};

/** Filtros que elige la autoridad. Sin fechas: el backend usa los últimos 12 meses. */
export type FiltrosDashboard = {
  desde?: string; // yyyy-MM-dd
  hasta?: string;
  tiposCarga: TipoCarga[];
  /** El viaje sale de esta zona. */
  zonaOrigen: Zona | null;
  /** El viaje llega a esta zona. Con las dos: de una a la otra. */
  zonaDestino: Zona | null;
};

export type Habilitacion = {
  registrados: number;
  habilitados: number;
};

export type ViajesPeriodo = {
  desde: string;
  hasta: string;
  viajes: number;
  pesoKg: number;
};

export type VolumenRubro = {
  rubro: string;
  viajes: number;
  pesoKg: number;
};

export type InfraccionesTipo = {
  tipo: string;
  detectadas: number;
  confirmadas: number;
  desestimadas: number;
  enProceso: number;
  tasaConfirmacion: number | null;
};

export type ResumenInfracciones = Omit<InfraccionesTipo, "tipo"> & {
  /** Con filtro de tipo de carga o zonas solo cuentan las infracciones con guía. */
  soloConGuia: boolean;
};

export type Dashboard = {
  filtros: {
    desde: string;
    hasta: string;
    tiposCarga: TipoCarga[];
    zonaOrigen: Zona | null;
    zonaDestino: Zona | null;
  };
  generado: string;
  fechaHabilitacion: string;
  /** Empresas registradas, sin las dadas de baja. */
  empresas: number;
  vehiculos: Habilitacion;
  granularidad: Granularidad;
  viajesPorPeriodo: ViajesPeriodo[];
  viajes: number;
  pesoKg: number;
  volumenPorRubro: VolumenRubro[];
  infraccionesPorTipo: InfraccionesTipo[];
  infracciones: ResumenInfracciones;
};
