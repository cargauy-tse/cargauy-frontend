"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Text } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { TablaPaginada, type AccionModificar, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useListarGuiasQuery } from "../../features/guias/guiasApi";
import type { EstadoGuia, ResumenGuia, Rubro, TipoCarga } from "../../features/guias/types";
import { t } from "../../i18n";
import { guias } from "../../i18n/es/guias";
import { EtiquetaBadge } from "./EtiquetaBadge";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import { FiltroEstadoGuia } from "./FiltroEstadoGuia";
import { FiltroRubroGuia } from "./FiltroRubroGuia";
import { FiltroTipoCargaGuia } from "./FiltroTipoCargaGuia";
import { esModificable, formatearFecha, nombreChofer } from "./formulario";
import classes from "./AltaGuia.module.css";

const TAMANIO_INICIAL = 10;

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

/**
 * Botón de modificar de las grillas de guías del encargado. Las que ya no se
 * pueden modificar (DA004) quedan con el botón deshabilitado, igual que en el detalle.
 */
export function accionModificarGuia(
  navegar: (ruta: string) => void,
): AccionModificar<Pick<ResumenGuia, "id" | "estado" | "fecha">> {
  return {
    texto: t("guias.detalle.modify"),
    describirFila: (g) => formatearFecha(g.fecha),
    deshabilitada: (g) => !esModificable(g),
    motivoDeshabilitada: t("guias.detalle.lockedTitle"),
    onClick: (g) => navegar(`/guias/${encodeURIComponent(g.id)}/modificar`),
  };
}

/** Guías de la empresa activa, para el encargado. */
export function GestionGuias() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const [filtro, setFiltro] = useState<Filtro>(null);
  const [rubro, setRubro] = useState<Rubro | null>(null);
  const [tipoCarga, setTipoCarga] = useState<TipoCarga | null>(null);
  const [empresaPrevia, setEmpresaPrevia] = useState(empresa?.id);

  // al cambiar de empresa se vuelve a la primera página
  if (empresa?.id !== empresaPrevia) {
    setEmpresaPrevia(empresa?.id);
    setPagina(1);
  }

  const { data, isFetching, isError } = useListarGuiasQuery(
    {
      empresaId: empresa?.id ?? "",
      page: pagina,
      size: tamanio,
      search: busquedaDiferida,
      estados: filtro ? [filtro] : [],
      rubros: rubro ? [rubro] : [],
      tiposCarga: tipoCarga ? [tipoCarga] : [],
      sort: ordenDe(filtro),
    },
    // la lista cambia cuando el chofer registra eventos desde la app
    { skip: !empresa, refetchOnMountOrArgChange: 30 },
  );

  return (
    <TablaPaginada
      etiqueta={t("guias.listado.tableLabel")}
      columnas={columnas}
      filas={data?.contenido ?? []}
      obtenerClave={(g) => g.id}
      pagina={pagina}
      tamanio={tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={setPagina}
      onCambiarTamanio={(nuevo) => {
        setTamanio(nuevo);
        setPagina(1);
      }}
      onClickFila={(g) => router.push(`/guias/${encodeURIComponent(g.id)}`)}
      accionModificar={accionModificarGuia(router.push)}
      busqueda={busqueda}
      onCambiarBusqueda={(valor) => {
        setBusqueda(valor);
        setPagina(1);
      }}
      filtros={
        <>
          <FiltroRubroGuia
            value={rubro}
            onChange={(valor) => {
              setRubro(valor);
              setPagina(1);
            }}
          />
          <FiltroTipoCargaGuia
            value={tipoCarga}
            onChange={(valor) => {
              setTipoCarga(valor);
              setPagina(1);
            }}
          />
          <FiltroEstadoGuia
            value={filtro}
            onChange={(estado) => {
              setFiltro(estado);
              setPagina(1);
            }}
          />
        </>
      }
      filtrosActivos={filtro !== null || rubro !== null || tipoCarga !== null}
      cargando={isFetching || !empresa}
      error={isError}
      accionCrear={{
        texto: t("guias.listado.newGuide"),
        onClick: () => router.push("/guias/nueva"),
      }}
      textos={{
        vacio: t("guias.listado.table.empty"),
        sinResultados: t("guias.listado.table.noResults"),
        error: t("guias.listado.table.error"),
        filasPorPagina: t("guias.listado.table.rowsPerPage"),
        buscar: t("guias.listado.table.search"),
        mostrando: (from, to, total) =>
          t("guias.listado.table.showing", { from, to, total }),
      }}
    />
  );
}
