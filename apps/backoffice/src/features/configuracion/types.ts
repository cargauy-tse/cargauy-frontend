export type ConfiguracionFiscalizacion = {
  toleranciaExcesoCarga: number;
  toleranciaDesvioRutaMetros: number;
  toleranciaDiferenciaPesoBalanzas: number;
  periodoDescargoHoras: number;
  periodoMaximoViajeHoras: number;
  cantidadInfraccionesRecurrentes: number;
  periodoInfraccionRecurrenteDias: number;
};

export type ModificarConfiguracionFiscalizacion = ConfiguracionFiscalizacion;

export type CampoConfiguracion = keyof ConfiguracionFiscalizacion;

export const LIMITES_CONFIGURACION: Record<
  CampoConfiguracion,
  { min: number; max: number; decimales: number; permiteCero: boolean }
> = {
  toleranciaExcesoCarga: { min: 0, max: 9999.999, decimales: 3, permiteCero: true },
  toleranciaDesvioRutaMetros: { min: 0, max: 99999999, decimales: 2, permiteCero: true },
  toleranciaDiferenciaPesoBalanzas: { min: 0, max: 9999.999, decimales: 3, permiteCero: true },
  periodoDescargoHoras: { min: 1, max: 8760, decimales: 0, permiteCero: false },
  periodoMaximoViajeHoras: { min: 1, max: 8760, decimales: 0, permiteCero: false },
  cantidadInfraccionesRecurrentes: { min: 1, max: 1000, decimales: 0, permiteCero: false },
  periodoInfraccionRecurrenteDias: { min: 1, max: 3650, decimales: 0, permiteCero: false },
};
