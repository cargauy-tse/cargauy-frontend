import { choferes } from "./choferes";
import { empresas } from "./empresas";
import { guias } from "./guias";
import { layout } from "./layout";
import { login } from "./login";
import { vehiculos } from "./vehiculos";

export const es = {
  choferes,
  empresas,
  layout,
  login,
  guias,
  vehiculos,
} as const;


type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type I18nKey = Paths<typeof es>;
