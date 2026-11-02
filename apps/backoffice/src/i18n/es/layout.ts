export const layout = {
  nav: {
    audit: "Auditoría",
    settings: "Configuración",
  },
  pages: {
    dashboard: { title: "Dashboard" },
    users: { title: "Usuarios" },
    userDetail: { title: "Detalle del usuario" },
    nodes: { title: "Nodos periféricos" },
    rules: { title: "Reglas de fiscalización" },
    tasks: { title: "Tareas programadas" },
    auditInfractions: { title: "Auditoría de infracciones", nav: "Infracciones" },
    auditDetail: { title: "Detalle de auditoría" },
    infractionDetail: { title: "Detalle de la infracción" },
    profile: { title: "Perfil de usuario" },
    metrics: { title: "Métricas del sistema", nav: "Métricas" },
  },
} as const;
