import { t, type I18nKey } from "../../i18n";
import type { AccionAuditoria } from "./types";

export function etiquetaAccion(accion: AccionAuditoria): string {
  return t(`auditoria.actions.${accion}` as I18nKey);
}

// Si el backend suma un valor que todavía no tiene etiqueta, se muestra tal cual
function traducir(grupo: "states" | "types", valor: string): string {
  const texto = t(`auditoria.${grupo}.${valor}` as I18nKey);
  return texto ?? valor;
}

export function etiquetaEstado(estado: string | null): string | undefined {
  return estado ? traducir("states", estado) : undefined;
}

export function etiquetaTipo(tipo: string | null): string | undefined {
  return tipo ? traducir("types", tipo) : undefined;
}

/** Instante en hora local, con segundos: el orden de las acciones importa. */
export function formatearMomento(iso: string): string {
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? iso
    : fecha.toLocaleString("es-UY", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
}
