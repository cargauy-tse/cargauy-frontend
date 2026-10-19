export const guias = {
  alta: {
    subtitle:
      "Registrá un viaje de carga contratado y asignale un vehículo y un chofer de tu empresa.",
    company: "Empresa",
    companyPlaceholder: "Elegí la empresa",
    loadingCompanies: "Cargando tus empresas",
    noCompaniesTitle: "No tenés empresas asociadas",
    noCompanies:
      "Para ingresar guías tenés que ser encargado de al menos una empresa. Consultá con un funcionario del MTOP.",
    noActiveCompaniesTitle: "Tus empresas están dadas de baja",
    noActiveCompanies:
      "Una empresa dada de baja no puede ingresar guías. Si es un error, consultá con un funcionario del MTOP.",
    steps: {
      data: { label: "Datos del viaje", description: "Carga, fecha y recorrido" },
      assignment: { label: "Asignación", description: "Vehículo y chofer" },
    },
    sections: {
      load: "Carga",
      route: "Recorrido",
    },
    fields: {
      rubroCliente: {
        label: "Rubro del cliente",
        placeholder: "Elegí un rubro",
      },
      tipoCarga: {
        label: "Tipo de carga",
        placeholder: "Elegí un tipo",
      },
      pesoCarga: {
        label: "Peso de la carga",
        description: "Peso declarado de la mercadería, sin el vehículo.",
        unit: "kg",
      },
      fecha: {
        label: "Fecha del viaje",
      },
      origen: {
        label: "Origen",
        placeholder: "Ej. Montevideo",
      },
      destino: {
        label: "Destino",
        placeholder: "Ej. Salto",
      },
      latitud: "Latitud",
      longitud: "Longitud",
      coordinatesHint:
        "Al elegir una localidad de la lista se completan sus coordenadas. Podés ajustarlas para indicar el punto exacto.",
    },
    rubros: {
      AGROPECUARIO: "Agropecuario",
      ALIMENTOS: "Alimentos",
      COMBUSTIBLES: "Combustibles",
      CONSTRUCCION: "Construcción",
      FORESTAL: "Forestal",
      OTRO: "Otro",
    },
    tiposCarga: {
      GENERAL: "General",
      GRANEL: "A granel",
      REFRIGERADA: "Refrigerada",
      PELIGROSA: "Peligrosa",
    },
    validation: {
      required: "Completá este campo",
      pesoPositive: "El peso tiene que ser mayor a 0",
      fechaPasada: "La fecha no puede ser anterior a hoy",
      latitud: "Ingresá una latitud entre -90 y 90",
      longitud: "Ingresá una longitud entre -180 y 180",
      mismoLugar: "El destino no puede coincidir con el origen",
    },
    assignment: {
      summary: "{fecha} · {origen} → {destino} · {peso} kg",
      editData: "Editar datos",
      vehicles: "Vehículo",
      vehiclesHint: "Con permiso de circulación e ITV vigentes para la fecha y capacidad para la carga.",
      drivers: "Chofer",
      driversHint: "Choferes activos de la empresa.",
      capacity: "Capacidad {capacidad} kg",
      ci: "CI {ci}",
      clear: "Quitar selección",
      loading: "Buscando disponibles",
      noVehiclesTitle: "No hay vehículos disponibles",
      noVehicles:
        "Ningún vehículo de la empresa tiene la habilitación vigente para esa fecha y capacidad para {peso} kg. Probá con otra fecha.",
      noDriversTitle: "La empresa no tiene choferes",
      noDrivers: "No hay choferes activos asociados a la empresa. Podés ingresar la guía igual y asignarle el chofer más adelante.",
      busyBadge: "Tiene viaje ese día",
      busyBadgeMany: "{n} viajes ese día",
      busyVehicleTitle: "Este vehículo ya tiene un viaje ese día",
      busyVehicle:
        "{nombre} ya tiene {viajes} asignado el {fecha}. Podés asignarlo igual: verificá que los horarios no se superpongan.",
      busyDriverTitle: "Este chofer ya tiene un viaje ese día",
      busyDriver:
        "{nombre} ya tiene {viajes} asignado el {fecha}. Podés asignarlo igual: verificá que los horarios no se superpongan.",
      oneTrip: "un viaje",
      manyTrips: "{n} viajes",
      changeDate: "Cambiar la fecha",
      incompleteHint:
        "Sin vehículo y chofer la guía queda incompleta. Podés asignarlos más adelante.",
      loadError: "No se pudo consultar la disponibilidad.",
      retry: "Reintentar",
    },
    back: "Volver",
    next: "Continuar",
    submit: "Ingresar guía",
    success: {
      title: "Guía ingresada",
      pending: "El viaje quedó asignado y pendiente de inicio.",
      incomplete: "La guía quedó incompleta: falta asignarle vehículo y chofer.",
      vehicle: "Vehículo",
      driver: "Chofer",
      none: "Sin asignar",
      another: "Ingresar otra guía",
    },
    estados: {
      INCOMPLETA: "Incompleta",
      PENDIENTE: "Pendiente",
      NO_REALIZADA: "No realizada",
      EN_CURSO: "En curso",
      FINALIZADA: "Finalizada",
    },
    saveErrorTitle: "No se pudo ingresar la guía",
    errors: {
      FECHA_PASADA: "La fecha del viaje no puede ser anterior a hoy.",
      ORIGEN_IGUAL_DESTINO: "El origen y el destino no pueden coincidir.",
      CAPACIDAD_EXCEDIDA: "La carga supera la capacidad del vehículo elegido.",
      ITV_NO_VIGENTE: "El vehículo elegido no tiene la ITV vigente para la fecha del viaje.",
      PNC_NO_VIGENTE:
        "El vehículo elegido no tiene el permiso nacional de circulación vigente para la fecha del viaje.",
      VEHICULO_NO_ENCONTRADO: "El vehículo elegido ya no está disponible.",
      CHOFER_NO_ENCONTRADO: "El chofer elegido ya no trabaja para la empresa.",
      EMPRESA_NO_ENCONTRADA: "No tenés acceso a esa empresa.",
      EMPRESA_DADA_DE_BAJA: "La empresa está dada de baja: no puede ingresar guías.",
      RUBRO_INVALIDO: "El rubro elegido no es válido.",
      TIPO_CARGA_INVALIDO: "El tipo de carga elegido no es válido.",
      FECHA_INVALIDA: "La fecha no tiene un formato válido.",
      DATOS_INVALIDOS: "Hay datos inválidos. Revisá el formulario.",
      DESCONOCIDO: "Ocurrió un error inesperado. Intentá nuevamente.",
    },
  },
} as const;
