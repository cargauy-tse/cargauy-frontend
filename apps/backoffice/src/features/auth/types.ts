export const ROLES_LOGIN = [
  { slug: "autoridad", rol: "AUTORIDAD", optionKey: "login.asAuthority" },
  { slug: "administrador", rol: "ADMINISTRADOR", optionKey: "login.asAdmin" },
] as const;

export type RolLogin = (typeof ROLES_LOGIN)[number]["rol"];

export type LoginRequest = {
  ci: string;
  contrasenia: string;
  rol: RolLogin;
};

export type DetalleSesion = {
  token: string;
  tipo: string;
  expiraEn: string;
  rol: string;
  ci: string;
  nombre: string;
  apellido: string;
};

export type Sesion = DetalleSesion;

export type ErrorApi = {
  estado: number;
  codigo: string;
  mensaje: string;
  detalles?: string[];
};

export const RUTAS_ADMIN = [
  { href: "/usuarios", labelKey: "layout.pages.users.title" },
  { href: "/nodos", labelKey: "layout.pages.nodes.title" },
  { href: "/reglas", labelKey: "layout.pages.rules.title" },
] as const;

export function rutaInicio(rol: string | undefined): string {
  if (rol === "ADMINISTRADOR") return RUTAS_ADMIN[0].href;
  if (rol === "AUTORIDAD") return "/dashboard";
  return "/login";
}
