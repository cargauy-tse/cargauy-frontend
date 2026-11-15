import { auditoria } from "./auditoria";
import { choferes } from "./choferes";
import { dashboard } from "./dashboard";
import { empresas } from "./empresas";
import { encargados } from "./encargados";
import { guias } from "./guias";
import { infracciones } from "./infracciones";
import { layout } from "./layout";
import { login } from "./login";
import { nodos } from "./nodos";
import { metricas } from "./metricas";
import { reglas } from "./reglas";
import { tareas } from "./tareas";
import { usuarios } from "./usuarios";
import { vehiculos } from "./vehiculos";

export const es = {
  auditoria,
  choferes,
  dashboard,
  empresas,
  encargados,
  guias,
  infracciones,
  layout,
  login,
  nodos,
  metricas,
  reglas,
  tareas,
  usuarios,
  vehiculos,
} as const;


type Paths<T, P extends string = ""> = {
  [K in keyof T & string]: T[K] extends string
    ? `${P}${K}`
    : Paths<T[K], `${P}${K}.`>;
}[keyof T & string];

export type I18nKey = Paths<typeof es>;
