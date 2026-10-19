/**
 * Tipos de la API de guías (DTOs del backend: datatypes/guia y empresa).
 * Los ids son UUID; las fechas viajan en ISO (yyyy-MM-dd).
 */

/** Valores del enum Rubro del backend (provisorios, ver entidades/enums/Rubro.java). */
export const RUBROS = [
  "AGROPECUARIO",
  "ALIMENTOS",
  "COMBUSTIBLES",
  "CONSTRUCCION",
  "FORESTAL",
  "OTRO",
] as const;
export type Rubro = (typeof RUBROS)[number];

/** Valores del enum TipoCarga del backend (provisorios, ver entidades/enums/TipoCarga.java). */
export const TIPOS_CARGA = ["GENERAL", "GRANEL", "REFRIGERADA", "PELIGROSA"] as const;
export type TipoCarga = (typeof TIPOS_CARGA)[number];

export type EstadoGuia = "INCOMPLETA" | "PENDIENTE" | "NO_REALIZADA" | "EN_CURSO" | "FINALIZADA";

/** Punto en grados decimales (WGS 84). */
export type Coordenada = { latitud: number; longitud: number };

/** ResumenEmpresaDto (GET /empresas/mias). */
export type EmpresaResumen = {
  id: string;
  nombre: string;
  numero: string;
  rubro: string;
  /** ISO-8601; null si está activa. Una empresa dada de baja no ingresa guías. */
  fechaBaja: string | null;
};

/** VehiculoDisponibleDto (GET /empresas/{id}/guias/vehiculos-disponibles). */
export type VehiculoDisponible = {
  id: string;
  matricula: string;
  marca: string;
  modelo: string;
  /** kg */
  capacidad: number;
  /** Guías que ya tiene asignadas ese día: se puede asignar igual, con aviso. */
  viajesEseDia: number;
};

/** ChoferDisponibleDto (GET /empresas/{id}/guias/choferes-disponibles). El id es el del usuario. */
export type ChoferDisponible = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  /** Guías que ya tiene ese día (de cualquier empresa): se puede asignar igual, con aviso. */
  viajesEseDia: number;
};

/** CrearGuiaDto (POST /guias). */
export type CrearGuia = {
  empresaId: string;
  rubroCliente: Rubro;
  tipoCarga: TipoCarga;
  /** kg */
  pesoCarga: number;
  fecha: string;
  origen: string;
  destino: string;
  ubicacionOrigen: Coordenada;
  ubicacionDestino: Coordenada;
  vehiculoId: string | null;
  choferId: string | null;
};

/** DetalleGuiaDto. */
export type DetalleGuia = Omit<CrearGuia, "rubroCliente" | "tipoCarga"> & {
  id: string;
  rubroCliente: string;
  tipoCarga: string;
  estado: EstadoGuia;
  creado: string;
};

export type ConsultaDisponibilidad = {
  empresaId: string;
  fecha: string;
  pesoCarga: number;
};
