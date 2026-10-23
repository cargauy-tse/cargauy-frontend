"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "@mantine/core";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useListarBandejaQuery } from "../../features/infracciones/infraccionesApi";
import {
  TIPOS_INFRACCION,
  estaPorResolver,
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

type Grupo = "pending" | "resolved";

const OPCIONES_TIPO = TIPOS_INFRACCION.map((v) => ({ value: v, label: t(`infracciones.tipos.${v}`) }));
const OPCIONES_ESTADO: Record<Grupo, { value: EstadoInfraccion; label: string }[]> = {
  pending: (["NOTIFICADA", "EN_DESCARGO"] as const).map((v) => ({ value: v, label: t(`infracciones.estados.${v}`) })),
  resolved: (["CONFIRMADA", "DESESTIMADA"] as const).map((v) => ({ value: v, label: t(`infracciones.estados.${v}`) })),
};

const columnas: ColumnaTabla<ResumenInfraccion>[] = [
  {
    clave: "creado",
    encabezado: t("infracciones.columns.creado"),
    render: (i) => <time dateTime={i.creado}>{formatearFechaDeInstante(i.creado)}</time>,
  },
  {
    clave: "empresa",
    encabezado: t("infracciones.funcionario.empresa"),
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

function TablaInfracciones({ grupo, infracciones, cargando, error }: {
  grupo: Grupo;
  infracciones: ResumenInfraccion[];
  cargando: boolean;
  error: boolean;
}) {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [tipo, setTipo] = useState<TipoInfraccion | null>(null);
  const [estado, setEstado] = useState<EstadoInfraccion | null>(null);

  const filtradas = useMemo(
    () => infracciones.filter((i) => (!tipo || i.tipo === tipo) && (!estado || i.estado === estado)),
    [infracciones, tipo, estado],
  );

  const totalPaginas = Math.ceil(filtradas.length / tamanio);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const filas = filtradas.slice((paginaActual - 1) * tamanio, paginaActual * tamanio);

  return (
    <TablaPaginada
      etiqueta={t(`infracciones.funcionario.tableLabel.${grupo}`)}
      columnas={columnas}
      filas={filas}
      obtenerClave={(i) => i.id}
      onClickFila={(i) => router.push(`/funcionario/infracciones/${encodeURIComponent(i.id)}`)}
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
            opciones={OPCIONES_ESTADO[grupo]}
            etiqueta={t("infracciones.filter.estado")}
            etiquetaQuitar={t("infracciones.filter.clearEstado")}
            renderOpcion={(o) => <EstadoInfraccionBadge estado={o.value} />}
          />
        </>
      }
      filtrosActivos={tipo !== null || estado !== null}
      cargando={cargando}
      error={error}
      textos={{
        vacio: t(grupo === "pending" ? "infracciones.funcionario.emptyPending" : "infracciones.funcionario.emptyResolved"),
        sinResultados: t("infracciones.table.noResults"),
        error: t("infracciones.table.error"),
        filasPorPagina: t("infracciones.table.rowsPerPage"),
        buscar: "",
        mostrando: (from, to, total) => t("infracciones.table.showing", { from, to, total }),
      }}
    />
  );
}

/** Infracciones de todas las empresas, para el funcionario: a resolver y resueltas. */
export function GestionInfraccionesFuncionario() {
  const { data, isFetching, isError } = useListarBandejaQuery(undefined, {
    refetchOnMountOrArgChange: 30,
  });

  const { aResolver, resueltas } = useMemo(() => {
    const ahora = new Date();
    // de la más reciente a la más vieja
    const ordenadas = [...(data ?? [])].sort((a, b) => b.creado.localeCompare(a.creado));
    return {
      aResolver: ordenadas.filter((i) => estaPorResolver(i, ahora)),
      resueltas: ordenadas.filter((i) => i.estado === "CONFIRMADA" || i.estado === "DESESTIMADA"),
    };
  }, [data]);

  return (
    <Tabs defaultValue="pending" keepMounted={false} mt="md">
      <Tabs.List aria-label={t("infracciones.tabs.label")}>
        <Tabs.Tab value="pending">{t("infracciones.funcionario.tabs.pending")}</Tabs.Tab>
        <Tabs.Tab value="resolved">{t("infracciones.funcionario.tabs.resolved")}</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="pending" pt="md">
        <TablaInfracciones grupo="pending" infracciones={aResolver} cargando={isFetching} error={isError} />
      </Tabs.Panel>
      <Tabs.Panel value="resolved" pt="md">
        <TablaInfracciones grupo="resolved" infracciones={resueltas} cargando={isFetching} error={isError} />
      </Tabs.Panel>
    </Tabs>
  );
}
