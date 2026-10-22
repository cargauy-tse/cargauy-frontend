import type { Rubro } from "./rubros";

/** Cuerpo de POST /empresas (alta de empresa, caso de uso 3.4.8). */
export type CrearEmpresaArgs = {
  nombre: string;
  razonSocial: string;
  numero: string;
  direccion: string;
  rubro: Rubro;
  /** Cédula del ciudadano que será el encargado (solo dígitos). */
  ciEncargado: string;
};

export type DetallePermiso = {
  id: string;
  codigoValidacion: string;
  /** yyyy-MM-dd. */
  fechaVencimiento: string;
  nombreArchivo: string | null;
  urlArchivo: string | null;
};

/** PUT /empresas/{id}/permiso (multipart). */
export type ReemplazarPermisoArgs = {
  id: string;
  codigoValidacion: string;
  /** yyyy-MM-dd. */
  fechaVencimiento: string;
  archivo: File;
};

/** Respuesta de GET/POST /empresas (DetalleEmpresaDto). */
export type DetalleEmpresa = {
  id: string;
  nombre: string;
  razonSocial: string;
  numero: string;
  direccion: string;
  rubro: string;
  /** null mientras la empresa no cargue su permiso. */
  permiso: DetallePermiso | null;
  /** ISO-8601; null si está activa (baja lógica). */
  fechaBaja: string | null;
};

/** Fila de GET /empresas (ResumenEmpresaDto). */
export type ResumenEmpresa = {
  id: string;
  nombre: string;
  razonSocial: string;
  numero: string;
  rubro: string;
  /** ISO-8601; null si está activa (baja lógica). */
  fechaBaja: string | null;
};

/** ResumenEncargadoDto (GET /empresas/{id}/encargados). El id es el del usuario. */
export type ResumenEncargado = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
};

export type ListarEncargadosArgs = {
  empresaId: string;
  page: number;
  size: number;
  /** Filtra por cédula, nombre y apellido; vacío no filtra. */
  search?: string;
};

export type ListarEmpresasArgs = {
  page: number;
  size: number;
  /** Filtra por nombre, número o razón social; vacío no filtra. */
  search?: string;
  /** Vacío: todos los rubros. */
  rubros?: Rubro[];
  /** Ej. "numero,asc". */
  sort?: string;
};
