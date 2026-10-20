export type ResumenUsuario = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  fechaBaja: string | null;
  roles?: string[];
};

export type DetalleUsuario = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  email: string;
  fechaNacimiento: string;
  fechaBaja: string | null;
  roles?: string[];
  creado: string;
  actualizado: string;
};

export type ModificarUsuarioArgs = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  email: string;
  fechaNacimiento: string;
};

export type TipoUsuario = "GUBUY" | "INTERNO";

export type CrearUsuarioArgs = Omit<ModificarUsuarioArgs, "id"> & {
  roles: string[];
  contrasenia?: string;
};

export type Pagina<T> = {
  contenido: T[];
  page: number;
  size: number;
  totalElementos: number;
  totalPaginas: number;
};

export type PaginacionArgs = {
  page: number;
  size: number;
};

export type EstadoUsuario = "ACTIVO" | "BAJA";

export type ListarUsuariosArgs = PaginacionArgs & {
  search?: string;
  estado?: EstadoUsuario;
  rol?: string;
};
