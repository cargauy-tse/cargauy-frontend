export const labels = {
  personalData: "Datos personales",
  account: "Cuenta",
  ci: "Cédula de identidad",
  name: "Nombre",
  surname: "Apellido",
  email: "Correo electrónico",
  birthDate: "Fecha de nacimiento",
  roles: "Roles",
  noRoles: "Sin roles asignados",
  notAvailable: "No disponible",
  error: "No pudimos cargar tu perfil.",
  retry: "Volver a intentar",
} as const;

const ETIQUETAS_ROL: Record<string, string> = {
  ADMINISTRADOR: "Administrador",
  AUTORIDAD: "Autoridad",
  ENCARGADO_EMPRESA: "Encargado de empresa",
  CHOFER: "Chofer",
  FUNCIONARIO: "Funcionario",
};

export function etiquetaRol(rol: string): string {
  const etiqueta = ETIQUETAS_ROL[rol];
  if (etiqueta) return etiqueta;
  const texto = rol.replace(/_/g, " ").toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
