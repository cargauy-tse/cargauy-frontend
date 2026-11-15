import type { ColumnaTabla } from "@cargauy/tabla-paginada";
import type { ResumenVehiculo } from "../../features/vehiculos/types";
import { t } from "../../i18n";

export const columnas: ColumnaTabla<ResumenVehiculo>[] = [
  { clave: "matricula", encabezado: t("vehiculos.columns.plate"), render: (v) => v.matricula },
  { clave: "marca", encabezado: t("vehiculos.columns.brand"), render: (v) => v.marca },
  { clave: "modelo", encabezado: t("vehiculos.columns.model"), render: (v) => v.modelo },
  { clave: "capacidad", encabezado: t("vehiculos.columns.capacity"), render: (v) => v.capacidad },
];
