import { choferes } from "./choferes";
import { encargados } from "./encargados";
import { empresas } from "./empresas";
import { guias } from "./guias";
import { infracciones } from "./infracciones";
import { layout } from "./layout";
import { login } from "./login";
import { perfil } from "./perfil";
import { publico } from "./publico";
import { vehiculos } from "./vehiculos";

export const es = {
  choferes,
  empresas,
  encargados,
  layout,
  login,
  perfil,
  publico,
  guias,
  infracciones,
  vehiculos,
} as const;


type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type I18nKey = Paths<typeof es>;
