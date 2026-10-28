import type { EstadoGuia } from "../guias/types";

/** ResumenVehiculoDto (GET /empresas/{id}/vehiculos). */
export type ResumenVehiculo = {
  id: string;
  matricula: string;
  marca: string;
  modelo: string;
  /** kg */
  capacidad: number;
  empresaId: string;
  vencimientoItv: string | null;
  vencimientoPnc: string | null;
};

/** DetalleItvDto. */
export type DetalleItv = {
  id: string;
  /** yyyy-MM-dd. */
  fechaVencimiento: string;
  nombreArchivo: string | null;
  urlArchivo: string | null;
};

/** DetallePncDto. */
export type DetallePnc = DetalleItv & {
  numero: string;
};

/** DetalleVehiculoDto (GET /vehiculos/{id}). */
/** ResumenGuiaDto: guía asignada a un vehículo. */
export type GuiaVehiculo = {
  id: string;
  rubroCliente: string;
  tipoCarga: string;
  /** kg */
  pesoCarga: number;
  /** yyyy-MM-dd */
  fecha: string;
  origen: string;
  destino: string;
  estado: EstadoGuia;
};

export type DetalleVehiculo = {
  id: string;
  matricula: string;
  marca: string;
  modelo: string;
  /** kg */
  peso: number;
  /** kg */
  capacidad: number;
  empresaId: string;
  /** null si todavía no cargó su ITV. */
  itv: DetalleItv | null;
  /** null si todavía no cargó su PNC. */
  pnc: DetallePnc | null;
  /** De la más reciente a la más vieja. Vacía para los choferes. */
  guias: GuiaVehiculo[];
};

/** PaginaDto: la página empieza en 1. */
export type Pagina<T> = {
  contenido: T[];
  page: number;
  size: number;
  totalElementos: number;
  totalPaginas: number;
};

export type ListarVehiculosArgs = {
  empresaId: string;
  page: number;
  size: number;
  /** Filtra por matrícula; vacío no filtra. */
  search?: string;
};

/** CrearVehiculoDto (POST /vehiculos). */
export type CrearVehiculoArgs = {
  matricula: string;
  marca: string;
  modelo: string;
  /** kg */
  peso: number;
  /** kg */
  capacidad: number;
  empresaId: string;
};

/** ModificarVehiculoDto (PUT /vehiculos/{id}). */
export type ModificarVehiculoArgs = {
  id: string;
  matricula: string;
  marca: string;
  modelo: string;
  /** kg */
  peso: number;
  /** kg */
  capacidad: number;
};

/** PUT /vehiculos/{id}/itv (multipart). */
export type ReemplazarItvArgs = {
  id: string;
  /** yyyy-MM-dd. */
  fechaVencimiento: string;
  archivo: File;
};

/** PUT /vehiculos/{id}/pnc (multipart). */
export type ReemplazarPncArgs = ReemplazarItvArgs & {
  numero: string;
};
