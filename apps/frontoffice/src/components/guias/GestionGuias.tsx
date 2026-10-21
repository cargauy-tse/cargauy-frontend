"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Text } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useListarGuiasQuery } from "../../features/guias/guiasApi";
import type { EstadoGuia, ResumenGuia } from "../../features/guias/types";
import { t } from "../../i18n";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import { FiltroEstadoGuia } from "./FiltroEstadoGuia";
import { formatearFecha, nombreChofer } from "./formulario";
import classes from "./AltaGuia.module.css";

const TAMANIO_INICIAL = 10;

/** Sin estado elegido se listan todas, de la más reciente a la más vieja. */
type Filtro = EstadoGuia | null;

/**
 * Las que están por hacerse se ordenan de la más próxima a la más lejana; las
 * terminadas, de la más reciente a la más vieja.
 */
function ordenDe(filtro: Filtro): string {
  return filtro === null || filtro === "FINALIZADA" || filtro === "NO_REALIZADA"
    ? "fecha,desc"
    : "fecha,asc";
}

function SinAsignar() {
  return (
    <Text span size="sm" c="dimmed">
      {t("guias.listado.unassigned")}
    </Text>
  );
}

const columnas: ColumnaTabla<ResumenGuia>[] = [
  {
    clave: "fecha",
    encabezado: t("guias.listado.columns.fecha"),
    render: (g) => formatearFecha(g.fecha),
  },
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
  {
    clave: "estado",
    encabezado: t("guias.listado.columns.estado"),
    render: (g) => <EstadoGuiaBadge estado={g.estado} />,
  },
];

/** Guías de la empresa activa, para el encargado. */
export function GestionGuias() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const [filtro, setFiltro] = useState<Filtro>(null);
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
      busqueda={busqueda}
      onCambiarBusqueda={(valor) => {
        setBusqueda(valor);
        setPagina(1);
      }}
      filtros={
        <FiltroEstadoGuia
          value={filtro}
          onChange={(estado) => {
            setFiltro(estado);
            setPagina(1);
          }}
        />
      }
      filtrosActivos={filtro !== null}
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
