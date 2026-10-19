import type { UseFormReturnType } from "@mantine/form";
import type { ErrorApi } from "../../features/auth/types";
import type { Rubro, TipoCarga } from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { guias } from "../../i18n/es/guias";

/** Valores del formulario del paso 1; los numéricos quedan en "" mientras están vacíos. */
export type ValoresGuia = {
  empresaId: string;
  rubroCliente: Rubro | "";
  tipoCarga: TipoCarga | "";
  pesoCarga: number | "";
  fecha: string;
  origen: string;
  origenLatitud: number | "";
  origenLongitud: number | "";
  destino: string;
  destinoLatitud: number | "";
  destinoLongitud: number | "";
};

export type FormGuia = UseFormReturnType<ValoresGuia>;

/** Hoy en Uruguay, en ISO (yyyy-MM-dd): el backend valida la fecha con esa zona. */
export function hoyEnMontevideo(): string {
  // en-CA formatea como yyyy-MM-dd
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Montevideo" }).format(new Date());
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

export function reemplazar(texto: string, valores: Record<string, string>): string {
  return Object.entries(valores).reduce((acc, [k, v]) => acc.replace(`{${k}}`, v), texto);
}

export function codigoDeError(error: unknown): string | undefined {
  return (error as { data?: Partial<ErrorApi> } | undefined)?.data?.codigo;
}

/** Texto para el usuario según el código del backend (ErrorDto.codigo). */
export function mensajeDeError(error: unknown): string {
  const codigo = codigoDeError(error);
  const clave = codigo && codigo in guias.alta.errors ? codigo : "DESCONOCIDO";
  return t(`guias.alta.errors.${clave}` as I18nKey);
}
