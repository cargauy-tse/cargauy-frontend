import { es, type I18nKey } from "./es";

// Por ahora solo hay español; para sumar idiomas, agregar diccionarios acá.
export function t(key: I18nKey): string {
  let value: unknown = es;
  for (const part of key.split(".")) {
    value = (value as Record<string, unknown>)[part];
  }
  return value as string;
}

export type { I18nKey };
