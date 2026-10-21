import type { EstadoGuia } from "../guias/types";
import type { Pagina } from "../vehiculos/types";

/** ResumenChoferDto (GET /empresas/{id}/choferes). El id es el del usuario. */
export type ResumenChofer = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
};

export type ListarChoferesArgs = {
  empresaId: string;
  page: number;
  size: number;
  /** Filtra por cédula, nombre y apellido; vacío no filtra. */
  search?: string;
};

export type PaginaChoferes = Pagina<ResumenChofer>;

export type CrearChoferArgs = {
  empresaId: string;
  ci: string;
};

/** ResumenGuiaDto: guía asignada a un chofer. */
export type GuiaChofer = {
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

/** DetalleChoferDto (GET /empresas/{id}/choferes/{choferId}). El id es el del usuario. */
export type DetalleChofer = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  email: string;
  fechaNacimiento: string;
  guias: GuiaChofer[];
};

export type ObtenerChoferArgs = {
  empresaId: string;
  choferId: string;
};
