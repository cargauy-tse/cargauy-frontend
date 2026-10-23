import type { Pagina } from "../vehiculos/types";
import type { ResumenEncargado } from "../empresas/types";

export type { ResumenEncargado };

export type ListarEncargadosArgs = {
  empresaId: string;
  page: number;
  size: number;
  /** Filtra por cédula, nombre y apellido; vacío no filtra. */
  search?: string;
};

export type PaginaEncargados = Pagina<ResumenEncargado>;

export type CrearEncargadoArgs = {
  empresaId: string;
  ci: string;
};

/** DetalleEncargadoDto (GET /empresas/{id}/encargados/{encargadoId}). El id es el del usuario. */
export type DetalleEncargado = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  email: string;
  fechaNacimiento: string;
};

export type ObtenerEncargadoArgs = {
  empresaId: string;
  encargadoId: string;
};
