/**
 * Tipos de la API de guías (DTOs del backend: datatypes/guia y empresa).
 * Los ids son UUID; las fechas viajan en ISO (yyyy-MM-dd).
 */

/** Valores del enum Rubro del backend (provisorios, ver entidades/enums/Rubro.java). */
export const RUBROS = [
  "AGROPECUARIO",
  "ALIMENTOS",
  "COMBUSTIBLES",
  "CONSTRUCCION",
  "FORESTAL",
  "OTRO",
] as const;
export type Rubro = (typeof RUBROS)[number];

/** Valores del enum TipoCarga del backend (provisorios, ver entidades/enums/TipoCarga.java). */
export const TIPOS_CARGA = ["GENERAL", "GRANEL", "REFRIGERADA", "PELIGROSA"] as const;
export type TipoCarga = (typeof TIPOS_CARGA)[number];

export const ESTADOS_GUIA = ["INCOMPLETA", "PENDIENTE", "EN_CURSO", "FINALIZADA", "NO_REALIZADA"] as const;
export type EstadoGuia = (typeof ESTADOS_GUIA)[number];

/** Punto en grados decimales (WGS 84). */
export type Coordenada = { latitud: number; longitud: number };

/** ResumenEmpresaDto (GET /empresas/mias). */
export type EmpresaResumen = {
  id: string;
  nombre: string;
  numero: string;
  rubro: string;
  /** ISO-8601; null si está activa. Una empresa dada de baja no ingresa guías. */
  fechaBaja: string | null;
};

/** VehiculoDisponibleDto (GET /empresas/{id}/guias/vehiculos-disponibles). */
export type VehiculoDisponible = {
  id: string;
  matricula: string;
  marca: string;
  modelo: string;
  /** kg */
  capacidad: number;
  /** Guías que ya tiene asignadas ese día: se puede asignar igual, con aviso. */
  viajesEseDia: number;
};

/** ChoferDisponibleDto (GET /empresas/{id}/guias/choferes-disponibles). El id es el del usuario. */
export type ChoferDisponible = {
  id: string;
  ci: string;
  nombre: string;
  apellido: string;
  /** Guías que ya tiene ese día (de cualquier empresa): se puede asignar igual, con aviso. */
  viajesEseDia: number;
};

/**
 * RutaGuiaDto: ruta esperada calculada con Google Routes API al crear o
 * modificar la guía (GET /guias/{id}/ruta devuelve la guardada).
 */
export type RutaGuia = {
  /** Trazado en formato Encoded Polyline de Google (precisión 5). */
  polilinea: string;
  /** Distancia de manejo según Google. */
  distanciaKm: number;
  /** Duración estimada de manejo según Google. */
  duracionSegundos: number;
};

/**
 * RecorridoGuiaDto: recorrido real según las posiciones del Sistema de Tracking
 * (GET /guias/{id}/recorrido). 404 RECORRIDO_NO_ENCONTRADO si el viaje no
 * empezó o no hay posiciones.
 */
export type RecorridoGuia = {
  /** Distancia recorrida, sumando las rectas entre posiciones consecutivas. */
  distanciaKm: number;
  /** Instantes de la primera y la última posición. */
  desde: string;
  hasta: string;
  /** El viaje sigue en curso: van a seguir llegando posiciones. */
  enCurso: boolean;
  /** En orden. */
  posiciones: PosicionRecorrido[];
};

export type PosicionRecorrido = {
  timestamp: string;
  latitud: number;
  longitud: number;
  /** Más lejos de la ruta esperada que la tolerancia de desvío. */
  fueraDeRuta: boolean;
};

/** CrearGuiaDto (POST /guias). */
export type CrearGuia = {
  empresaId: string;
  rubroCliente: Rubro;
  tipoCarga: TipoCarga;
  /** kg */
  pesoCarga: number;
  fecha: string;
  origen: string;
  destino: string;
  ubicacionOrigen: Coordenada;
  ubicacionDestino: Coordenada;
  rutaEsperada: RutaGuia;
  vehiculoId: string | null;
  choferId: string | null;
};

/** Matrícula y nombre del chofer asignados; null si no tiene. */
export type AsignacionGuia = {
  vehiculoMatricula: string | null;
  choferNombre: string | null;
  choferApellido: string | null;
};

/** DetalleGuiaDto. */
export type DetalleGuia = Omit<CrearGuia, "rubroCliente" | "tipoCarga" | "rutaEsperada"> &
  AsignacionGuia & {
    id: string;
    rubroCliente: string;
    tipoCarga: string;
    estado: EstadoGuia;
    creado: string;
  };

/** ResumenGuiaDto (GET /empresas/{id}/guias). */
export type ResumenGuia = AsignacionGuia & {
  id: string;
  empresaId: string;
  /** Solo viene en el listado de todas las guías (GET /guias, para el funcionario). */
  empresaNombre?: string;
  rubroCliente: string;
  tipoCarga: string;
  /** kg */
  pesoCarga: number;
  fecha: string;
  origen: string;
  destino: string;
  estado: EstadoGuia;
  vehiculoId: string | null;
  choferId: string | null;
};

export type ListarGuiasArgs = {
  empresaId: string;
  page: number;
  size: number;
  /** Origen, destino o matrícula; vacío no filtra. */
  search?: string;
  /** Vacío: todos los estados. */
  estados?: readonly EstadoGuia[];
  /** Vacío: todos los rubros del cliente. */
  rubros?: readonly Rubro[];
  /** Vacío: todos los tipos de carga. */
  tiposCarga?: readonly TipoCarga[];
  /** Campo y dirección, como "fecha,desc". */
  sort?: string;
};

/** Listado de las guías de todas las empresas: los mismos filtros, sin empresa. */
export type ListarTodasGuiasArgs = Omit<ListarGuiasArgs, "empresaId">;

/** ModificarGuiaDto (PUT /guias/{id}): reemplaza todos los datos; la empresa no cambia. */
export type ModificarGuia = Omit<CrearGuia, "empresaId"> & { id: string };

export type TipoEventoViaje = "INICIO" | "CARGA" | "DESCARGA" | "INCIDENTE" | "FIN";

/** DetalleEventoViajeDto (GET /guias/{id}/eventos). */
export type EventoViaje = {
  id: string;
  guiaId: string;
  tipo: TipoEventoViaje;
  /** Cuándo ocurrió, según el dispositivo (ISO-8601). */
  timestamp: string;
  /** kg; solo en CARGA y DESCARGA. */
  peso: number | null;
  /** Solo en INCIDENTE. */
  descripcion: string | null;
  /** Fotos del INCIDENTE; las URL vencen. */
  archivos: { nombre: string | null; url: string }[] | null;
  /** Solo en FIN: lo registró el sistema al vencer el plazo del viaje. */
  autogenerado: boolean | null;
  /** Dónde ocurrió, según el dispositivo; null si no la informó. */
  ubicacion: Coordenada | null;
  creado: string;
};

export type ConsultaDisponibilidad = {
  empresaId: string;
  fecha: string;
  pesoCarga: number;
  /** Al modificar: la guía que no se cuenta en los viajes del día. */
  guiaId?: string;
};
