export const reglas = {
  subtitle:
    "Parámetros que usa el sistema para detectar infracciones de forma automática. Los cambios se aplican a toda la plataforma.",
  sections: {
    tolerances: {
      title: "Tolerancias",
      description: "Margen permitido antes de que una desviación se considere infracción.",
    },
    periods: {
      title: "Plazos",
      description: "Tiempos que rigen el descargo y la duración de los viajes.",
    },
    recurrence: {
      title: "Infracciones recurrentes",
      description: "Criterio para considerar recurrente a una infracción.",
    },
  },
  fields: {
    toleranciaExcesoCarga: {
      label: "Exceso de carga",
      description: "Peso en kilogramos por encima del máximo habilitado que se tolera.",
      unit: "kg",
    },
    toleranciaDesvioRutaMetros: {
      label: "Desvío de ruta",
      description: "Distancia máxima que el vehículo puede alejarse de la ruta esperada.",
      unit: "metros",
    },
    toleranciaDiferenciaPesoBalanzas: {
      label: "Diferencia de peso entre balanzas",
      description: "Diferencia máxima en kilogramos aceptada entre los pesos de las balanzas.",
      unit: "kg",
    },
    periodoDescargoHoras: {
      label: "Período de descargo",
      description: "Tiempo que tiene la empresa para presentar su descargo ante una infracción.",
      unit: "horas",
    },
    periodoMaximoViajeHoras: {
      label: "Duración máxima de un viaje",
      description: "Tiempo máximo que puede durar un viaje sin que el sistema lo finalice de forma automática.",
      unit: "horas",
    },
    cantidadInfraccionesRecurrentes: {
      label: "Cantidad de infracciones",
      description: "Cantidad de infracciones necesarias para considerar a la infracción como recurrente.",
      unit: "infracciones",
    },
    periodoInfraccionRecurrenteDias: {
      label: "Período de recurrencia",
      description: "Período en el que se consideran las infracciones para evaluar si son recurrentes.",
      unit: "días",
    },
  },
  required: "Ingresá un valor",
  outOfRange: "El valor debe estar entre {min} y {max}",
  save: "Guardar cambios",
  saveSuccessTitle: "Configuración actualizada",
  saveSuccess: "Las nuevas reglas de fiscalización ya están vigentes.",
  saveErrorTitle: "No se pudo guardar la configuración",
  loadErrorTitle: "No se pudo cargar la configuración",
  errorGeneric: "Ocurrió un error inesperado. Intentá nuevamente.",
  retry: "Reintentar",
  loading: "Cargando configuración",
} as const;
