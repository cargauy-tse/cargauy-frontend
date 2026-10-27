import type { FormRulesRecord, UseFormReturnType } from "@mantine/form";
import type { ResolvedPlaceAddress } from "@cargauy/google-maps";
import type { ErrorApi } from "../../features/auth/types";
import { RUBROS, TIPOS_CARGA } from "../../features/guias/types";
import type { AsignacionGuia, DetalleGuia, Rubro, RutaGuia, TipoCarga } from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { guias } from "../../i18n/es/guias";

/** Valores del formulario del paso 1; los numéricos quedan en "" mientras están vacíos. */
export type ValoresGuia = {
  rubroCliente: Rubro | "";
  tipoCarga: TipoCarga | "";
  pesoCarga: number | "";
  fecha: string;
  origen: string;
  /** Dirección abreviada que se guarda; vacía: se envía el texto de `origen`. */
  origenEnvio: string;
  origenLatitud: number | "";
  origenLongitud: number | "";
  destino: string;
  destinoEnvio: string;
  destinoLatitud: number | "";
  destinoLongitud: number | "";
  /** Ruta calculada entre origen y destino; null mientras se calcula o si no se pudo. */
  rutaEsperada: RutaGuia | null;
};

export type FormGuia = UseFormReturnType<ValoresGuia>;

export const VALORES_INICIALES: ValoresGuia = {
  rubroCliente: "",
  tipoCarga: "",
  pesoCarga: "",
  fecha: "",
  origen: "",
  origenEnvio: "",
  origenLatitud: "",
  origenLongitud: "",
  destino: "",
  destinoEnvio: "",
  destinoLatitud: "",
  destinoLongitud: "",
  rutaEsperada: null,
};

/** Campos del primer paso del alta (carga y fecha)*/
export const CAMPOS_DATOS_VIAJE = ["rubroCliente", "tipoCarga", "pesoCarga", "fecha"] as const;

/** Campos del paso del recorrido */
export const CAMPOS_RECORRIDO = [
  "origen",
  "destino",
  "origenLatitud",
  "origenLongitud",
  "destinoLatitud",
  "destinoLongitud",
  "rutaEsperada",
] as const;

function requerido(v: string | number) {
  return String(v).trim() ? null : t("guias.alta.validation.required");
}

/** Sin nombre del lugar ya hay un error en ese campo: no se repite en las coordenadas. */
function coordenada(v: string | number, lugar: string, limite: number, mensaje: string) {
  if (!lugar.trim()) return null;
  if (v === "" || typeof v !== "number" || Number.isNaN(v)) {
    return t("guias.alta.validation.required");
  }
  return Math.abs(v) > limite ? mensaje : null;
}

/** Las mismas reglas que valida el backend al crear y al modificar. */
export const VALIDACION_GUIA: FormRulesRecord<ValoresGuia> = {
  rubroCliente: requerido,
  tipoCarga: requerido,
  pesoCarga: (v) => {
    if (v === "") return t("guias.alta.validation.required");
    return typeof v === "number" && v > 0 ? null : t("guias.alta.validation.pesoPositive");
  },
  fecha: (v) => {
    if (!v) return t("guias.alta.validation.required");
    // fechas ISO: la comparación de strings respeta el orden
    return v < hoyEnMontevideo() ? t("guias.alta.validation.fechaPasada") : null;
  },
  origen: requerido,
  destino: requerido,
  origenLatitud: (v, valores) => coordenada(v, valores.origen, 90, t("guias.alta.validation.latitud")),
  origenLongitud: (v, valores) => coordenada(v, valores.origen, 180, t("guias.alta.validation.longitud")),
  destinoLatitud: (v, valores) => coordenada(v, valores.destino, 90, t("guias.alta.validation.latitud")),
  destinoLongitud: (v, valores) => {
    const error = coordenada(v, valores.destino, 180, t("guias.alta.validation.longitud"));
    if (error || !valores.destino.trim()) return error;
    const mismoLugar =
      valores.origenLatitud === valores.destinoLatitud && valores.origenLongitud === valores.destinoLongitud;
    return mismoLugar ? t("guias.alta.validation.mismoLugar") : null;
  },
  // sin origen o destino ya hay un error en esos campos
  rutaEsperada: (v, valores) =>
    v || !valores.origen.trim() || !valores.destino.trim() ? null : t("guias.alta.validation.rutaPendiente"),
};

/** Valores del formulario a partir de una guía guardada (para modificarla). */
export function valoresDeGuia(guia: DetalleGuia): ValoresGuia {
  const rubro = RUBROS.find((r) => r === guia.rubroCliente);
  const tipo = TIPOS_CARGA.find((c) => c === guia.tipoCarga);
  return {
    rubroCliente: rubro ?? "",
    tipoCarga: tipo ?? "",
    pesoCarga: guia.pesoCarga,
    fecha: guia.fecha,
    origen: guia.origen,
    origenEnvio: "",
    origenLatitud: guia.ubicacionOrigen.latitud,
    origenLongitud: guia.ubicacionOrigen.longitud,
    destino: guia.destino,
    destinoEnvio: "",
    destinoLatitud: guia.ubicacionDestino.latitud,
    destinoLongitud: guia.ubicacionDestino.longitud,
    // se vuelve a calcular al mostrar el paso del recorrido
    rutaEsperada: null,
  };
}

/**
 * "Calle número, ciudad, país" a partir de lo que devuelve Google: la calle
 * es el primer tramo de la dirección completa (con su abreviatura, p. ej.
 * "Bv. Aparicio Saravía 4461"), sin código postal ni departamento.
 */
export function direccionParaGuia(direccion: ResolvedPlaceAddress): string {
  const calle = direccion.formattedAddress.split(",")[0].trim();
  const partes = [calle, direccion.city, direccion.country].filter(Boolean);
  // al elegir una ciudad la "calle" es la ciudad misma: no se repite
  return partes.filter((parte, i) => parte !== partes[i - 1]).join(", ");
}

/** El cuerpo que esperan POST y PUT /guias, sin la empresa ni el id. */
export function cuerpoGuia(v: ValoresGuia, vehiculoId: string | null, choferId: string | null) {
  // el paso 1 ya validó que no haya campos vacíos
  return {
    rubroCliente: v.rubroCliente as Rubro,
    tipoCarga: v.tipoCarga as TipoCarga,
    pesoCarga: Number(v.pesoCarga),
    fecha: v.fecha,
    origen: (v.origenEnvio || v.origen).trim(),
    destino: (v.destinoEnvio || v.destino).trim(),
    ubicacionOrigen: { latitud: Number(v.origenLatitud), longitud: Number(v.origenLongitud) },
    ubicacionDestino: { latitud: Number(v.destinoLatitud), longitud: Number(v.destinoLongitud) },
    // el paso del recorrido no deja avanzar sin ruta
    rutaEsperada: v.rutaEsperada as RutaGuia,
    vehiculoId,
    choferId,
  };
}

export function esModificable(guia: Pick<DetalleGuia, "estado" | "fecha">): boolean {
  return (guia.estado === "INCOMPLETA" || guia.estado === "PENDIENTE") && guia.fecha > hoyEnMontevideo();
}

/** "Apellido, Nombre", o null si no tiene chofer asignado. */
export function nombreChofer(guia: AsignacionGuia): string | null {
  if (!guia.choferNombre && !guia.choferApellido) return null;
  return [guia.choferApellido, guia.choferNombre].filter(Boolean).join(", ");
}

const formatoFechaHora = new Intl.DateTimeFormat("es-UY", {
  dateStyle: "short",
  timeStyle: "short",
  // es-UY usa 12 horas ("3:05 p. m.") por defecto
  hourCycle: "h23",
  timeZone: "America/Montevideo",
});

/** Instante ISO-8601 → fecha y hora de Uruguay, en 24 horas. */
export function formatearFechaHora(instante: string): string {
  const fecha = new Date(instante);
  return Number.isNaN(fecha.getTime()) ? instante : formatoFechaHora.format(fecha);
}

/** Hoy en Uruguay, en ISO (yyyy-MM-dd): el backend valida la fecha con esa zona. */
export function hoyEnMontevideo(): string {
  // en-CA formatea como yyyy-MM-dd
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montevideo" }).format(new Date());
}

const formatoSoloFecha = new Intl.DateTimeFormat("es-UY", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Montevideo",
});

/** Instante ISO-8601 → fecha de Uruguay (dd/MM/yyyy), sin la hora. */
export function formatearFechaDeInstante(instante: string): string {
  const fecha = new Date(instante);
  return Number.isNaN(fecha.getTime()) ? instante : formatoSoloFecha.format(fecha);
}

/** yyyy-MM-dd → dd/MM/yyyy, sin pasar por Date (que la tomaría en UTC). */
export function formatearFecha(iso: string): string {
  const [anio, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${anio}`;
}

const formatoKg = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 3 });

export function formatearKg(valor: number): string {
  return formatoKg.format(valor);
}

const formatoKm = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });

export function formatearKm(valor: number): string {
  return `${formatoKm.format(valor)} km`;
}

/** Segundos → "5 h 9 min" (o "45 min"). */
export function formatearDuracion(segundos: number): string {
  const minutos = Math.round(segundos / 60);
  const horas = Math.floor(minutos / 60);
  return horas ? `${horas} h ${minutos % 60} min` : `${minutos} min`;
}

export function reemplazar(texto: string, valores: Record<string, string>): string {
  return Object.entries(valores).reduce((acc, [k, v]) => acc.replace(`{${k}}`, v), texto);
}

export function codigoDeError(error: unknown): string | undefined {
  return (error as { data?: Partial<ErrorApi> } | undefined)?.data?.codigo;
}

/** Si la respuesta fue un 404 (la guía no existe o es de otra empresa). */
export function esNoEncontrada(error: unknown): boolean {
  return (error as { status?: unknown } | undefined)?.status === 404;
}

/** Texto para el usuario según el código del backend (ErrorDto.codigo). */
export function mensajeDeError(error: unknown): string {
  const codigo = codigoDeError(error);
  const clave = codigo && codigo in guias.alta.errors ? codigo : "DESCONOCIDO";
  return t(`guias.alta.errors.${clave}` as I18nKey);
}
