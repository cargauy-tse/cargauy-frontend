"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Button, Menu } from "@mantine/core";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useListarInfraccionesQuery, useListarRecurrentesQuery } from "../../features/infracciones/infraccionesApi";
import {
  TIPOS_INFRACCION_RECURRENTE,
  type ResumenInfraccion,
  type ResumenInfraccionRecurrente,
  type TipoInfraccionRecurrente,
} from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante } from "../guias/formulario";
import { EtiquetaBadge } from "../guias/EtiquetaBadge";
import { FiltroBadgeGuia } from "../guias/FiltroBadgeGuia";

const TAMANIO_INICIAL = 10;

const OPCIONES_TIPO = TIPOS_INFRACCION_RECURRENTE.map((v) => ({
  value: v,
  label: t(`infracciones.recurrentes.tipos.${v}`),
}));

const columnas: ColumnaTabla<ResumenInfraccionRecurrente>[] = [
  {
    clave: "fecha",
    encabezado: t("infracciones.recurrentes.columns.fecha"),
    render: (i) => <time dateTime={i.fecha}>{formatearFechaDeInstante(i.fecha)}</time>,
  },
  {
    clave: "empresa",
    encabezado: t("infracciones.recurrentes.columns.empresa"),
    render: (i) => i.empresaNombre,
  },
  {
    clave: "tipo",
    encabezado: t("infracciones.recurrentes.columns.tipo"),
    render: (i) => <EtiquetaBadge>{t(`infracciones.recurrentes.tipos.${i.tipo}`) ?? i.tipo}</EtiquetaBadge>,
  },
];

function InfraccionesDetectadas({ ids, resumenes }: { ids: string[]; resumenes: Map<string, ResumenInfraccion> }) {
  return (
    <Menu position="bottom-start" withinPortal shadow="md">
      <Menu.Target>
        <Button
          variant="subtle"
          size="xs"
          px="xs"
          vars={() => ({ root: { "--button-hover": "light-dark(var(--mantine-color-gray-1), var(--mantine-color-dark-5))" } })}
        >
          {t("infracciones.recurrentes.verInfracciones")}
        </Button>
      </Menu.Target>
      <Menu.Dropdown mah={300} style={{ overflowY: "auto" }}>
        {ids.map((id, indice) => {
          const resumen = resumenes.get(id);
          return (
            <Menu.Item key={id} component={Link} href={`/infracciones/${encodeURIComponent(id)}`}>
              {resumen
                ? [formatearFechaDeInstante(resumen.creado), resumen.matricula].filter(Boolean).join(" · ")
                : t("infracciones.recurrentes.infraccion", { numero: indice + 1 })}
            </Menu.Item>
          );
        })}
      </Menu.Dropdown>
    </Menu>
  );
}

/** Infracciones recurrentes de todas las empresas, para la autoridad (igual que las ve el funcionario). */
export function GestionInfraccionesRecurrentes() {
  const { data, isFetching, isError } = useListarRecurrentesQuery(undefined, {
    refetchOnMountOrArgChange: 30,
  });
  const { data: bandeja } = useListarInfraccionesQuery(undefined, { refetchOnMountOrArgChange: 30 });
  const resumenes = useMemo(() => new Map((bandeja ?? []).map((i) => [i.id, i])), [bandeja]);

  const columnasConInfracciones = useMemo<ColumnaTabla<ResumenInfraccionRecurrente>[]>(
    () => [
      ...columnas,
      {
        clave: "infracciones",
        encabezado: t("infracciones.recurrentes.columns.infracciones"),
        render: (i) => <InfraccionesDetectadas ids={i.infracciones} resumenes={resumenes} />,
      },
    ],
    [resumenes],
  );
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [tipo, setTipo] = useState<TipoInfraccionRecurrente | null>(null);

  const filtradas = useMemo(() => {
    const ordenadas = [...(data ?? [])].sort((a, b) => b.fecha.localeCompare(a.fecha));
    return ordenadas.filter((i) => !tipo || i.tipo === tipo);
  }, [data, tipo]);

  const totalPaginas = Math.ceil(filtradas.length / tamanio);
  const paginaActual = Math.min(pagina, Math.max(totalPaginas, 1));
  const filas = filtradas.slice((paginaActual - 1) * tamanio, paginaActual * tamanio);

  return (
    <TablaPaginada
      etiqueta={t("infracciones.recurrentes.tableLabel")}
      columnas={columnasConInfracciones}
      filas={filas}
      obtenerClave={(i) => i.id}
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
        <FiltroBadgeGuia
          value={tipo}
          onChange={(valor) => {
            setTipo(valor);
            setPagina(1);
          }}
          opciones={OPCIONES_TIPO}
          etiqueta={t("infracciones.filter.tipo")}
          etiquetaQuitar={t("infracciones.filter.clearTipo")}
          ancho={340}
        />
      }
      filtrosActivos={tipo !== null}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("infracciones.recurrentes.empty"),
        sinResultados: t("infracciones.recurrentes.noResults"),
        error: t("infracciones.recurrentes.error"),
        filasPorPagina: t("infracciones.table.rowsPerPage"),
        buscar: "",
        mostrando: (from, to, total) => t("infracciones.table.showing", { from, to, total }),
      }}
    />
  );
}
