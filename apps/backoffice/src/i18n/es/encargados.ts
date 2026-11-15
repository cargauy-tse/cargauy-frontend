export const encargados = {
  tableLabel: "Listado de encargados",
  columns: {
    ci: "Cédula",
    firstName: "Nombre",
    lastName: "Apellido",
  },
  table: {
    empty: "La empresa no tiene encargados registrados.",
    noResults: "No hay encargados que coincidan con la búsqueda.",
    error: "No se pudo cargar el listado de encargados. Intentá nuevamente.",
    search: "Buscar por cédula, nombre o apellido",
    rowsPerPage: "Filas por página",
    showing: "Mostrando {from}–{to} de {total}",
  },
  detail: {
    backToCompany: "Volver a la empresa",
    personalData: "Datos de usuario",
    ci: "Cédula de identidad",
    name: "Nombre",
    surname: "Apellido",
    email: "Correo electrónico",
    birthDate: "Fecha de nacimiento",
    notAvailable: "No disponible",
    notFound: "No se encontró el encargado.",
    error: "No se pudo cargar el encargado. Intentá nuevamente.",
  },
} as const;
