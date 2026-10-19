import { es, type I18nKey } from "./es";

// Por ahora solo hay español; para sumar idiomas, agregar diccionarios acá.
export function t(key: I18nKey, params?: Record<string, string | number>): string {
  let value: unknown = es;
  for (const part of key.split(".")) {
    value = (value as Record<string, unknown>)[part];
  }
  const text = value as string;
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) =>
    name in params ? String(params[name]) : match,
  );
}

export type { I18nKey };
