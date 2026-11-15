import { t, type I18nKey } from "../../i18n";

/**
 * Rubros de empresa: datos precargados del sistema (no tienen ABM), deben
 * coincidir con el enum Rubro del backend.
 */
export const RUBROS = [
  "AGROPECUARIO",
  "ALIMENTOS",
  "COMBUSTIBLES",
  "CONSTRUCCION",
  "FORESTAL",
  "OTRO",
] as const;

export type Rubro = (typeof RUBROS)[number];

export function nombreRubro(rubro: string): string {
  return (RUBROS as readonly string[]).includes(rubro)
    ? t(`empresas.rubros.${rubro}` as I18nKey)
    : rubro;
}

/** Opciones para un Select de Mantine. */
export function opcionesRubros() {
  return RUBROS.map((value) => ({ value, label: nombreRubro(value) }));
}
