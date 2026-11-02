export type TipoNodo = "TRACKING" | "BALANZAS" | "PDI";

export type EstadoNodo = "DESCONOCIDO" | "ENCENDIDO" | "APAGADO" | "SIN_RESPUESTA";

export const TIPOS_NODO: TipoNodo[] = ["TRACKING", "BALANZAS", "PDI"];

/** Por ahora solo los nodos de tracking se pueden encender, apagar y consultar. */
export const esControlable = (tipo: TipoNodo) => tipo === "TRACKING";

export type DetalleNodo = {
  id: string;
  tipo: TipoNodo;
  nombre: string;
  urlApi: string;
  estado: EstadoNodo;
  /** ISO-8601. */
  ultimoChequeo: string | null;
  ultimoError: string | null;
  /** ISO-8601. Solo en los de tracking: último evento guardado con su nombre. */
  ultimaActividad: string | null;
  eventosUltimaHora: number | null;
  creado: string;
};

export type Pagina<T> = {
  contenido: T[];
  page: number;
  size: number;
  totalElementos: number;
  totalPaginas: number;
};

export type ListarNodosArgs = {
  page: number;
  size: number;
  tipo?: TipoNodo;
};

export type CrearNodoArgs = {
  tipo: TipoNodo;
  nombre: string;
  urlApi: string;
};

export type ModificarNodoArgs = {
  id: string;
  nombre: string;
  urlApi: string;
};

export type AccionNodo = "encender" | "apagar" | "verificar";

export type ConfiguracionNodos = {
  intervaloChequeoSegundos: number;
};

export const LIMITES_INTERVALO = { min: 10, max: 3600 };

/** Mismo patrón que valida el backend (NodoPerifericoDtos.PATRON_NOMBRE). */
export const PATRON_NOMBRE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
