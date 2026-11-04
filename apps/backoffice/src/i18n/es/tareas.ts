export const tareas = {
  subtitle:
    "Auditorías que el sistema ejecuta automáticamente para detectar infracciones. Podés ejecutarlas ahora sin esperar al horario programado.",
  schedule: "Se ejecuta automáticamente todos los días a las {hora}.",
  run: "Ejecutar ahora",
  running: "Ejecutando la auditoría. Puede demorar unos minutos…",
  lastRunTitle: "Resultado de la ejecución",
  window: "Período auditado",
  windowRange: "{desde} al {hasta}",
  confirm: {
    title: "Ejecutar {tarea}",
    body: "La auditoría se ejecuta ahora con la configuración vigente y puede registrar nuevas infracciones. ¿Querés continuar?",
    cancel: "Cancelar",
    accept: "Ejecutar",
  },
  jobs: {
    tracking: {
      title: "Auditoría de tracking",
      description:
        "Cruza los eventos de tracking con las guías y las habilitaciones de los vehículos. Detecta viajes sin guía y vehículos sin habilitación vigente.",
      results: {
        matriculasConActividad: "Matrículas con actividad",
        viajesSinGuia: "Viajes sin guía",
        sinHabilitacionVigente: "Sin habilitación vigente",
        matriculasNoIdentificadas: "Matrículas no identificadas",
      },
    },
    pesaje: {
      title: "Auditoría de pesajes",
      description:
        "Consulta los pesajes de los nodos de balanzas y los compara con el peso máximo habilitado de cada vehículo. Detecta excesos de carga.",
      results: {
        pesajes: "Pesajes recibidos",
        sinVehiculo: "Matrículas sin vehículo",
        excesos: "Excesos de carga",
        errores: "Errores",
      },
      errorsTitle: "Algunas infracciones no se pudieron registrar",
      errors:
        "{cantidad} exceso(s) de carga no se registraron como infracción. Volvé a ejecutar la auditoría más tarde.",
      missingNodesTitle: "Algunos nodos de balanzas no respondieron",
      missingNodes:
        "No se auditaron los pesajes de: {nodos}. Se van a auditar en una próxima ejecución, cuando vuelvan a responder.",
    },
  },
  errorTitle: "No se pudo ejecutar la auditoría",
  errors: {
    TAREA_EN_EJECUCION:
      "La auditoría ya se está ejecutando. Esperá a que termine y volvé a intentarlo.",
    BALANZAS_NO_DISPONIBLE:
      "No hay nodos de balanzas registrados o no respondió ninguno. Intentá nuevamente más tarde.",
  },
  errorGeneric: "Ocurrió un error inesperado. Intentá nuevamente.",
} as const;
