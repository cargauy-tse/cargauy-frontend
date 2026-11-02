import type { ErrorApi } from "../auth/types";
import { es } from "../../i18n/es";
import { t, type I18nKey } from "../../i18n";
import type { EstadoNodo, TipoNodo } from "./types";

export const colorEstado: Record<EstadoNodo, string> = {
  DESCONOCIDO: "gray",
  ENCENDIDO: "green",
  APAGADO: "yellow",
  SIN_RESPUESTA: "red",
};

export function etiquetaEstado(estado: EstadoNodo): string {
  return t(`nodos.states.${estado}`);
}

export function etiquetaTipo(tipo: TipoNodo): string {
  return t(`nodos.types.${tipo}`);
}

/** Instante en hora local, compacto (dd/mm/aa hh:mm:ss, 24 h); "-" si no hay. */
export function formatearMomento(iso: string | null): string {
  if (!iso) return "-";
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? iso
    : fecha
        .toLocaleString("es-UY", {
          day: "2-digit",
          month: "2-digit",
          year: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        })
        .replace(",", "");
}

/** Traduce el CodigoError del backend; si no hay traducción, el texto genérico. */
export function mensajeDeError(error: unknown): string {
  const codigo = (error as { data?: Partial<ErrorApi> } | undefined)?.data?.codigo;
  if (codigo && codigo in es.nodos.errors) {
    return t(`nodos.errors.${codigo}` as I18nKey);
  }
  return t("nodos.errors.generic");
}
