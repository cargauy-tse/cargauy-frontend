import type { ColumnaTabla } from "@cargauy/tabla-paginada";
import type { ResumenChofer } from "../../features/choferes/types";
import { t } from "../../i18n";

export const columnas: ColumnaTabla<ResumenChofer>[] = [
  { clave: "ci", encabezado: t("choferes.columns.ci"), render: (c) => c.ci },
  { clave: "nombre", encabezado: t("choferes.columns.firstName"), render: (c) => c.nombre },
  { clave: "apellido", encabezado: t("choferes.columns.lastName"), render: (c) => c.apellido },
];
