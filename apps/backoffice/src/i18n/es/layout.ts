export const layout = {
  header: {
    skipToContent: "Pasar al contenido principal",
    brand: "carga.uy",
    login: "Iniciar sesión",
    logout: "Cerrar sesión",
    profile: "Perfil de usuario",
    userMenu: "Menú de usuario",
    nav: "Navegación principal",
  },
  footer: {
    title: "Pie de página",
    officialSite: "Sitio oficial de la República Oriental del Uruguay",
    accessibility: "Declaración de accesibilidad",
    terms: "Términos de uso",
    privacy: "Política de privacidad",
  },
  pages: {
    dashboard: { title: "Dashboard" },
    users: { title: "Gestión de usuarios" },
    nodes: { title: "Gestión de nodos periféricos" },
    rules: { title: "Reglas de fiscalización" },
    profile: {
      title: "Perfil de usuario",
      ci: "Cédula de identidad",
      name: "Nombre y apellido",
      role: "Rol",
    },
  },
} as const;
