"use client";

import { Text } from "@mantine/core";
import type { ColumnaTabla } from "@cargauy/tabla-paginada";
import type { EstadoGuia, ResumenGuia } from "../../features/guias/types";
import { t } from "../../i18n";
import { guias } from "../../i18n/es/guias";
import { EtiquetaBadge } from "./EtiquetaBadge";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import { formatearFecha, nombreChofer } from "./formulario";
import classes from "./ColumnasGuias.module.css";

/** Sin estado elegido se listan todas, de la más reciente a la más vieja. */
type Filtro = EstadoGuia | null;

/**
 * Las que están por hacerse se ordenan de la más próxima a la más lejana; las
 * terminadas, de la más reciente a la más vieja.
 */
export function ordenDe(filtro: Filtro): string {
  return filtro === null || filtro === "FINALIZADA" || filtro === "NO_REALIZADA"
    ? "fecha,desc"
    : "fecha,asc";
}

/** El valor crudo si el backend agrega uno que el front todavía no conoce. */
function etiquetaDe(grupo: "rubros" | "tiposCarga", valor: string): string {
  const etiquetas: Record<string, string> =
    grupo === "rubros" ? guias.alta.rubros : guias.alta.tiposCarga;
  return etiquetas[valor] ?? valor;
}

function SinAsignar() {
  return (
    <Text span size="sm" c="dimmed">
      {t("guias.listado.unassigned")}
    </Text>
  );
}

export const columnaFecha: ColumnaTabla<ResumenGuia> = {
  clave: "fecha",
  encabezado: t("guias.listado.columns.fecha"),
  render: (g) => formatearFecha(g.fecha),
};

export const columnaRubro: ColumnaTabla<ResumenGuia> = {
  clave: "rubroCliente",
  encabezado: t("guias.listado.columns.rubroCliente"),
  render: (g) => <EtiquetaBadge>{etiquetaDe("rubros", g.rubroCliente)}</EtiquetaBadge>,
};

export const columnaTipoCarga: ColumnaTabla<ResumenGuia> = {
  clave: "tipoCarga",
  encabezado: t("guias.listado.columns.tipoCarga"),
  render: (g) => <EtiquetaBadge>{etiquetaDe("tiposCarga", g.tipoCarga)}</EtiquetaBadge>,
};

export const columnaEstado: ColumnaTabla<ResumenGuia> = {
  clave: "estado",
  encabezado: t("guias.listado.columns.estado"),
  render: (g) => <EstadoGuiaBadge estado={g.estado} />,
};

export const columnas: ColumnaTabla<ResumenGuia>[] = [
  columnaFecha,
  {
    clave: "vehiculo",
    encabezado: t("guias.listado.columns.vehiculo"),
    render: (g) =>
      g.vehiculoMatricula ? (
        <span className={classes.plate}>{g.vehiculoMatricula}</span>
      ) : (
        <SinAsignar />
      ),
  },
  {
    clave: "chofer",
    encabezado: t("guias.listado.columns.chofer"),
    render: (g) => nombreChofer(g) ?? <SinAsignar />,
  },
  columnaRubro,
  columnaTipoCarga,
  columnaEstado,
];
