export const metricas = {
  subtitle:
    "Estado de las dependencias y funcionamiento de cada instancia del sistema. Los contadores son acumulados desde que arrancó cada instancia.",
  updatedAt: "Actualizado a las {hora}",
  autoRefresh: "Se actualiza cada {segundos} s",
  refresh: "Actualizar",
  loading: "Cargando métricas",
  loadErrorTitle: "No se pudieron cargar las métricas",
  errorGeneric: "Ocurrió un error al consultar las métricas. Intentá de nuevo.",
  retry: "Reintentar",
  health: {
    noResponse: "Sin respuesta",
    live: "Aplicación",
    liveDescription: "Componente central del sistema",
    checks: {
      postgres: "PostgreSQL",
      mongo: "MongoDB",
      kafka: "Kafka",
    },
    checkDescriptions: {
      postgres: "Base de datos principal",
      mongo: "Base de datos de tracking",
      kafka: "Mensajería de eventos",
    },
    status: {
      UP: "Operativo",
      DOWN: "Caído",
      NO_CONFIGURADO: "No configurado",
    },
  },
  logic: {
    title: "Lógica",
    consumers: "Consumidores de Kafka",
    noConsumers: "Todavía no hay consumidores con actividad en esta instancia.",
  },
  ingestion: {
    unavailable: "No se pudieron obtener las métricas de la ingesta.",
  },
  measurement: {
    processed: "Procesados",
    discarded: "Descartados",
    errors: "Errores",
    errorRate: "{porcentaje} del total",
    noPending: "Sin mensajes pendientes",
    pending: "{cantidad} mensajes pendientes",
    latency: "Latencia",
    samples: "Últimas {muestras} muestras",
    noSamples: "Sin muestras todavía",
    errorsByType: "Errores por tipo",
    units: {
      api: "requests",
      consumer: "mensajes",
      ingestion: "eventos",
    },
    latencyPer: {
      api: "por request",
      consumer: "por mensaje",
      ingestion: "por lote",
    },
  },
  components: {
    api: "API REST",
    "infracciones-recurrentes": "Infracciones recurrentes",
    "auditoria-eventos-viaje": "Auditoría de eventos de viaje",
    "auditoria-ruta-viaje": "Auditoría de ruta de viaje",
    tracking: "Ingesta de tracking",
  },
} as const;
