/**
 * Roles que ingresan al frontoffice con gub.uy (R08). El chofer usa la app
 * móvil; administradores y autoridades entran por el backoffice (R09).
 */
export const ROLES_LOGIN = [
  { rol: "ENCARGADO_EMPRESA", optionKey: "login.asEmployer" },
  { rol: "FUNCIONARIO", optionKey: "login.asOfficial" },
] as const;

export type RolLogin = (typeof ROLES_LOGIN)[number]["rol"];

export function esRolLogin(rol: string): rol is RolLogin {
  return ROLES_LOGIN.some((r) => r.rol === rol);
}

/**
 * Datos de la sesión (respuesta de GET /auth/me). El token no viaja al
 * JavaScript: el backend lo guarda en una cookie httpOnly.
 */
export type Sesion = {
  rol: RolLogin;
  /** ISO-8601. */
  expiraEn: string;
};

/** Respuesta de GET /auth/me: el rol puede ser de otra app (la cookie es una sola por navegador). */
export type SesionApi = { rol: string; expiraEn: string };
