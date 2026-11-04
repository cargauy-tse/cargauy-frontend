export const nodos = {
  subtitle:
    "Sistemas externos que se integran con carga.uy. Puede haber varios nodos de tracking y varios de balanzas: todos se pueden encender y apagar desde acá, y su estado se consulta automáticamente cada cierto intervalo.",
  tableLabel: "Listado de nodos periféricos",
  newNode: "Agregar nodo",
  columns: {
    name: "Nombre",
    type: "Tipo",
    url: "URL de la API",
    status: "Estado",
    lastCheck: "Último chequeo",
    lastActivity: "Último evento",
    eventsLastHour: "Eventos (1 h)",
    actions: "Acciones",
  },
  types: {
    TRACKING: "Tracking",
    BALANZAS: "Balanzas",
  },
  states: {
    DESCONOCIDO: "Sin consultar",
    ENCENDIDO: "Encendido",
    APAGADO: "Apagado",
    SIN_RESPUESTA: "Sin respuesta",
  },
  table: {
    filterType: "Filtrar por tipo",
    allTypes: "Todos los tipos",
    empty: "Todavía no hay nodos registrados.",
    noResults: "No hay nodos de ese tipo.",
    error: "No se pudo cargar el listado de nodos.",
    rowsPerPage: "Filas por página",
    search: "Buscar",
    showing: "Mostrando {from}–{to} de {total}",
  },
  actions: {
    menu: "Acciones del nodo {nombre}",
    turnOn: "Encender",
    turnOff: "Apagar",
    check: "Consultar estado ahora",
    edit: "Editar",
    delete: "Eliminar",
  },
  form: {
    createTitle: "Agregar nodo periférico",
    editTitle: "Editar nodo {nombre}",
    type: "Tipo",
    typeDescription:
      "Tracking: publica posiciones; apagado, deja de publicarlas. Balanzas: carga.uy le pide los pesajes; apagado, no responde y las auditorías de pesajes esperan a que vuelva.",
    name: "Nombre",
    nameDescription: {
      TRACKING:
        "Tiene que ser igual a la variable TRACKING_PROVEEDOR del nodo: es el nombre con el que llegan sus eventos.",
      BALANZAS:
        "Identifica la balanza en la evidencia de las infracciones. Conviene que sea igual a la variable NODO_NOMBRE del nodo.",
    },
    url: "URL de la API",
    urlDescription: {
      TRACKING: "Dirección base de la API de control, por ejemplo https://tracking-sur.example.com",
      BALANZAS: "Dirección base del nodo (sin /pesajes), por ejemplo https://balanzas-este.example.com",
    },
    required: "Campo obligatorio.",
    invalidName: "Solo letras, números, punto, guion y guion bajo, empezando por letra o número.",
    invalidUrl: "Tiene que empezar con http:// o https://",
    cancel: "Cancelar",
    save: "Guardar",
    create: "Agregar",
  },
  delete: {
    title: "Eliminar nodo",
    body: "Se va a eliminar el nodo {nombre} de la tabla. No lo apaga: si es de tracking y está publicando eventos, sigue haciéndolo; si es de balanzas, carga.uy deja de pedirle pesajes.",
    cancel: "Cancelar",
    confirm: "Eliminar",
  },
  settings: {
    title: "Chequeo de estado",
    description:
      "Cada cuánto se consulta el estado de los nodos. El cambio se aplica en la próxima consulta, sin reiniciar nada.",
    interval: "Intervalo",
    unit: "segundos",
    outOfRange: "Tiene que estar entre {min} y {max} segundos.",
    save: "Guardar",
    saved: "Intervalo guardado.",
    loadError: "No se pudo cargar el intervalo de chequeo.",
  },
  errors: {
    generic: "No se pudo completar la operación. Intentá de nuevo.",
    NODO_PERIFERICO_NO_ENCONTRADO: "El nodo ya no existe. Actualizá el listado.",
    NODO_PERIFERICO_DUPLICADO: "Ya hay un nodo de ese tipo con ese nombre.",
    NODO_PERIFERICO_SIN_RESPUESTA:
      "El nodo no respondió. Quedó marcado como «Sin respuesta»; revisá que esté levantado y que la URL y el token sean correctos.",
    TIPO_NODO_INVALIDO: "El tipo de nodo no es válido.",
    URL_NODO_INVALIDA: "La URL tiene que ser http(s)://host[:puerto][/ruta], sin parámetros.",
    DATOS_INVALIDOS: "Revisá los datos ingresados.",
  },
};
