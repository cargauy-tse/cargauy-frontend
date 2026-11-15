"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useListarInfraccionesQuery } from "../../features/infracciones/infraccionesApi";
import {
  ESTADOS_INFRACCION,
  TIPOS_INFRACCION,
  type EstadoInfraccion,
  type ResumenInfraccion,
  type TipoInfraccion,
} from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante } from "../guias/formulario";
import { EtiquetaBadge } from "../guias/EtiquetaBadge";
import { FiltroBadgeGuia } from "../guias/FiltroBadgeGuia";
import { EstadoInfraccionBadge } from "./EstadoInfraccionBadge";

const TAMANIO_INICIAL = 10;

const OPCIONES_TIPO = TIPOS_INFRACCION.map((v) => ({ value: v, label: t(`infracciones.tipos.${v}`) }));
const OPCIONES_ESTADO = ESTADOS_INFRACCION.map((v) => ({ value: v, label: t(`infracciones.estados.${v}`) }));

const columnas: ColumnaTabla<ResumenInfraccion>[] = [
  {
    clave: "creado",
    encabezado: t("infracciones.columns.creado"),
    render: (i) => <time dateTime={i.creado}>{formatearFechaDeInstante(i.creado)}</time>,
  },
  {
    clave: "empresa",
    encabezado: t("infracciones.listado.empresa"),
    render: (i) => i.empresaNombre,
  },
  {
    clave: "tipo",
    encabezado: t("infracciones.columns.tipo"),
    render: (i) => <EtiquetaBadge>{t(`infracciones.tipos.${i.tipo}`) ?? i.tipo}</EtiquetaBadge>,
  },
  {
    clave: "estado",
    encabezado: t("infracciones.columns.estado"),
    render: (i) => <EstadoInfraccionBadge estado={i.estado} />,
  },
];

/**
 * Infracciones de todas las empresas, para la autoridad: las pendientes y las
 * resueltas juntas en una sola tabla, de la más reciente a la más vieja.
 */
export function GestionInfracciones() {
  const router = useRouter();
  const { data, isFetching, isError } = useListarInfraccionesQuery(undefined, {
    refetchOnMountOrArgChange: 30,
  });
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [tipo, setTipo] = useState<TipoInfraccion | null>(null);
  const [estado, setEstado] = useState<EstadoInfraccion | null>(null);

  const filtradas = useMemo(() => {
    const ordenadas = [...(data ?? [])].sort((a, b) => b.creado.localeCompare(a.creado));
    return ordenadas.filter((i) => (!tipo || i.tipo === tipo) && (!estado || i.estado === estado));
  }, [data, tipo, estado]);

  const totalPaginas = Math.ceil(filtradas.length / tamanio);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const filas = filtradas.slice((paginaActual - 1) * tamanio, paginaActual * tamanio);

  return (
    <TablaPaginada
      etiqueta={t("infracciones.listado.tableLabel")}
      columnas={columnas}
      filas={filas}
      obtenerClave={(i) => i.id}
      onClickFila={(i) => router.push(`/infracciones/${encodeURIComponent(i.id)}`)}
      pagina={paginaActual}
      tamanio={tamanio}
      totalElementos={filtradas.length}
      totalPaginas={totalPaginas}
      onCambiarPagina={setPagina}
      onCambiarTamanio={(nuevo) => {
        setTamanio(nuevo);
        setPagina(1);
      }}
      filtros={
        <>
          <FiltroBadgeGuia
            value={tipo}
            onChange={(valor) => {
              setTipo(valor);
              setPagina(1);
            }}
            opciones={OPCIONES_TIPO}
            etiqueta={t("infracciones.filter.tipo")}
            etiquetaQuitar={t("infracciones.filter.clearTipo")}
            ancho={280}
          />
          <FiltroBadgeGuia
            value={estado}
            onChange={(valor) => {
              setEstado(valor);
              setPagina(1);
            }}
            opciones={OPCIONES_ESTADO}
            etiqueta={t("infracciones.filter.estado")}
            etiquetaQuitar={t("infracciones.filter.clearEstado")}
            renderOpcion={(o) => <EstadoInfraccionBadge estado={o.value} />}
          />
        </>
      }
      filtrosActivos={tipo !== null || estado !== null}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("infracciones.listado.empty"),
        sinResultados: t("infracciones.table.noResults"),
        error: t("infracciones.table.error"),
        filasPorPagina: t("infracciones.table.rowsPerPage"),
        buscar: "",
        mostrando: (from, to, total) => t("infracciones.table.showing", { from, to, total }),
      }}
    />
  );
}
