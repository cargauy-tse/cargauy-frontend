"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Group, Tabs } from "@mantine/core";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useInfraccionesNoVistas } from "../../features/infracciones/useInfraccionesNoVistas";
import { useListarInfraccionesQuery } from "../../features/infracciones/infraccionesApi";
import { TIPOS_INFRACCION, type EstadoInfraccion, type ResumenInfraccion, type TipoInfraccion } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante } from "../guias/formulario";
import { EtiquetaBadge } from "../guias/EtiquetaBadge";
import { FiltroBadgeGuia } from "../guias/FiltroBadgeGuia";
import { EstadoInfraccionBadge } from "./EstadoInfraccionBadge";

const TAMANIO_INICIAL = 10;

type Grupo = "pending" | "resolved";

const ESTADOS_PENDIENTES: EstadoInfraccion[] = ["NOTIFICADA", "EN_DESCARGO"];
const ESTADOS_RESUELTOS: EstadoInfraccion[] = ["CONFIRMADA", "DESESTIMADA"];

const OPCIONES_TIPO = TIPOS_INFRACCION.map((v) => ({ value: v, label: t(`infracciones.tipos.${v}`) }));
const OPCIONES_ESTADO: Record<Grupo, { value: EstadoInfraccion; label: string }[]> = {
  pending: ESTADOS_PENDIENTES.map((v) => ({ value: v, label: t(`infracciones.estados.${v}`) })),
  resolved: ESTADOS_RESUELTOS.map((v) => ({ value: v, label: t(`infracciones.estados.${v}`) })),
};

/** El valor crudo si el backend agrega un tipo que el front todavía no conoce. */
function tipoDe(i: ResumenInfraccion): string {
  return t(`infracciones.tipos.${i.tipo}`) ?? i.tipo;
}

function crearColumnas(noVistas: ReadonlyMap<string, string>): ColumnaTabla<ResumenInfraccion>[] {
  return [
    {
      clave: "creado",
      encabezado: t("infracciones.columns.creado"),
      render: (i) => <time dateTime={i.creado}>{formatearFechaDeInstante(i.creado)}</time>,
    },
    {
      clave: "tipo",
      encabezado: t("infracciones.columns.tipo"),
      render: (i) => <EtiquetaBadge>{tipoDe(i)}</EtiquetaBadge>,
    },
    {
      clave: "estado",
      encabezado: t("infracciones.columns.estado"),
      render: (i) => (
        <Group justify="space-between" wrap="nowrap">
          <EstadoInfraccionBadge estado={i.estado} />
          {noVistas.has(i.id) && (
            <Box w={10} h={10} bg="red" style={{ borderRadius: "50%" }} role="img" aria-label={t("infracciones.unseen")} />
          )}
        </Group>
      ),
    },
  ];
}

function TablaInfracciones({ grupo, infracciones, cargando, error, noVistas }: {
  noVistas: ReadonlyMap<string, string>;
  grupo: Grupo;
  infracciones: ResumenInfraccion[];
  cargando: boolean;
  error: boolean;
}) {
  const router = useRouter();
  const columnas = useMemo(() => crearColumnas(noVistas), [noVistas]);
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
      etiqueta={t(`infracciones.tableLabel.${grupo}`)}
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
        vacio: t(grupo === "pending" ? "infracciones.table.emptyPending" : "infracciones.table.emptyResolved"),
        sinResultados: t("infracciones.table.noResults"),
        error: t("infracciones.table.error"),
        filasPorPagina: t("infracciones.table.rowsPerPage"),
        buscar: "",
        mostrando: (from, to, total) => t("infracciones.table.showing", { from, to, total }),
      }}
    />
  );
}

/** Infracciones de la empresa activa, para el encargado: pendientes y resueltas. */
export function GestionInfracciones() {
  const { empresa } = useEmpresaActiva();
  const noVistas = useInfraccionesNoVistas();
  const { data, isFetching, isError } = useListarInfraccionesQuery(empresa?.id ?? "", {
    skip: !empresa,
  });

  const { pendientes, resueltas } = useMemo(() => {
    // de la más reciente a la más vieja
    const ordenadas = [...(data ?? [])].sort((a, b) => b.creado.localeCompare(a.creado));
    return {
      pendientes: ordenadas.filter((i) => ESTADOS_PENDIENTES.includes(i.estado)),
      resueltas: ordenadas.filter((i) => !ESTADOS_PENDIENTES.includes(i.estado)),
    };
  }, [data]);

  const cargando = isFetching || !empresa;

  return (
    <Tabs defaultValue="pending" keepMounted={false} mt="md">
      <Tabs.List aria-label={t("infracciones.tabs.label")}>
        <Tabs.Tab value="pending">{t("infracciones.tabs.pending")}</Tabs.Tab>
        <Tabs.Tab value="resolved">{t("infracciones.tabs.resolved")}</Tabs.Tab>
      </Tabs.List>
      {/* key: al cambiar de empresa cada tabla vuelve a la primera página */}
      <Tabs.Panel value="pending" pt="md">
        <TablaInfracciones key={empresa?.id} grupo="pending" infracciones={pendientes} cargando={cargando} error={isError} noVistas={noVistas} />
      </Tabs.Panel>
      <Tabs.Panel value="resolved" pt="md">
        <TablaInfracciones key={empresa?.id} grupo="resolved" infracciones={resueltas} cargando={cargando} error={isError} noVistas={noVistas} />
      </Tabs.Panel>
    </Tabs>
  );
}
