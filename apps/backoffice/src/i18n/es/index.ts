import { dashboard } from "./dashboard";
import { layout } from "./layout";
import { login } from "./login";
import { reglas } from "./reglas";
import { usuarios } from "./usuarios";

export const es = {
  dashboard,
  layout,
  login,
  reglas,
  usuarios,
} as const;


type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type I18nKey = Paths<typeof es>;
