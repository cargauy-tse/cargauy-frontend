export const ROLES_LOGIN = [
  { slug: "autoridad", rol: "AUTORIDAD", optionKey: "login.asAuthority" },
  { slug: "administrador", rol: "ADMINISTRADOR", optionKey: "login.asAdmin" },
] as const;

export type RolLogin = (typeof ROLES_LOGIN)[number]["rol"];

export function esRolLogin(rol: string): rol is RolLogin {
  return ROLES_LOGIN.some((r) => r.rol === rol);
}

export type LoginRequest = {
  ci: string;
  contrasenia: string;
  rol: RolLogin;
};

/**
 * Datos de la sesión (respuesta de POST /auth/login y GET /auth/me). El token
 * no viaja al JavaScript: el backend lo guarda en una cookie httpOnly.
 */
export type Sesion = {
  rol: string;
  expiraEn: string;
  ci?: string;
  nombre?: string;
  apellido?: string;
};

export type ErrorApi = {
  estado: number;
  codigo: string;
  mensaje: string;
  detalles?: string[];
};

export const RUTAS_ADMIN = [
  { href: "/usuarios", labelKey: "layout.pages.users.title" },
] as const;

export const RUTAS_AUDITORIA = [
  { href: "/auditoria/infracciones", labelKey: "layout.pages.auditInfractions.nav" },
  { href: "/auditoria/tareas", labelKey: "layout.pages.tasks.title" },
] as const;

export const RUTAS_CONFIGURACION = [
  { href: "/nodos", labelKey: "layout.pages.nodes.title" },
  { href: "/reglas", labelKey: "layout.pages.rules.title" },
] as const;

export const RUTA_METRICAS = { href: "/metricas", labelKey: "layout.pages.metrics.nav" } as const;

export function rutaInicio(rol: string | undefined): string {
  if (rol === "ADMINISTRADOR") return RUTAS_ADMIN[0].href;
  if (rol === "AUTORIDAD") return "/dashboard";
  return "/login";
}
