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
