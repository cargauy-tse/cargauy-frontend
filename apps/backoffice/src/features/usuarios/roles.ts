const ETIQUETAS_ROL: Record<string, string> = {
  ADMINISTRADOR: "Administrador",
  AUTORIDAD: "Autoridad",
  ENCARGADO_EMPRESA: "Encargado de empresa",
  CHOFER: "Chofer",
  FUNCIONARIO: "Funcionario",
};

export const ROLES_GUBUY = ["CHOFER", "FUNCIONARIO", "ENCARGADO_EMPRESA"] as const;
export const ROLES_INTERNO = ["ADMINISTRADOR", "AUTORIDAD"] as const;

export const opcionesRoles = (roles: readonly string[]) =>
  roles.map((r) => ({ value: r, label: ETIQUETAS_ROL[r] ?? r }));

export function etiquetaRol(rol: string): string {
  const etiqueta = ETIQUETAS_ROL[rol];
  if (etiqueta) return etiqueta;
  const texto = rol.replace(/_/g, " ").toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
