"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Select, Text, VisuallyHidden } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconArrowRight } from "@tabler/icons-react";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useListarGuiasQuery } from "../../features/guias/guiasApi";
import {
  ESTADOS_GUIA,
  ESTADOS_VIGENTES,
  type EstadoGuia,
  type ResumenGuia,
} from "../../features/guias/types";
import { t, type I18nKey } from "../../i18n";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import { formatearFecha, formatearKg, nombreChofer } from "./formulario";
import classes from "./AltaGuia.module.css";

const TAMANIO_INICIAL = 10;

type Filtro = "VIGENTES" | "TODAS" | EstadoGuia;

/** Por defecto las vigentes, de la más próxima a la más lejana. */
const FILTRO_INICIAL: Filtro = "VIGENTES";

function estadosDe(filtro: Filtro): readonly EstadoGuia[] {
  if (filtro === "TODAS") return [];
  if (filtro === "VIGENTES") return ESTADOS_VIGENTES;
  return [filtro];
}

/**
 * Las que están por hacerse se ordenan de la más próxima a la más lejana; las
 * terminadas, de la más reciente a la más vieja.
 */
function ordenDe(filtro: Filtro): string {
  return filtro === "TODAS" || filtro === "FINALIZADA" || filtro === "NO_REALIZADA"
    ? "fecha,desc"
    : "fecha,asc";
}

const OPCIONES_FILTRO = [
  { value: "VIGENTES", label: t("guias.listado.filter.VIGENTES") },
  { value: "TODAS", label: t("guias.listado.filter.TODAS") },
  ...ESTADOS_GUIA.map((e) => ({ value: e, label: t(`guias.alta.estados.${e}` as I18nKey) })),
];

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
    clave: "recorrido",
    encabezado: t("guias.listado.columns.recorrido"),
    render: (g) => (
      <Box component="span" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
        {g.origen}
        <IconArrowRight size={14} aria-hidden />
        <VisuallyHidden>{t("guias.listado.to")}</VisuallyHidden>
        {g.destino}
      </Box>
    ),
  },
  {
    clave: "carga",
    encabezado: t("guias.listado.columns.carga"),
    render: (g) =>
      `${t(`guias.alta.tiposCarga.${g.tipoCarga}` as I18nKey)} · ${formatearKg(g.pesoCarga)} kg`,
  },
  {
    clave: "vehiculo",
    encabezado: t("guias.listado.columns.vehiculo"),
    render: (g) =>
      g.vehiculoMatricula ? <span className={classes.plate}>{g.vehiculoMatricula}</span> : <SinAsignar />,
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
  const [filtro, setFiltro] = useState<Filtro>(FILTRO_INICIAL);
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
      estados: estadosDe(filtro),
      sort: ordenDe(filtro),
    },
    // la lista cambia cuando el chofer registra eventos desde la app
    { skip: !empresa, refetchOnMountOrArgChange: 30 },
  );

  return (
    <Box mt="md">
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
          <Select
            aria-label={t("guias.listado.filter.label")}
            data={OPCIONES_FILTRO}
            value={filtro}
            onChange={(valor) => {
              if (!valor) return;
              setFiltro(valor as Filtro);
              setPagina(1);
            }}
            allowDeselect={false}
            checkIconPosition="right"
            w={170}
          />
        }
        filtrosActivos={filtro !== "TODAS"}
        cargando={isFetching || !empresa}
        error={isError}
        accionCrear={{ texto: t("guias.listado.newGuide"), onClick: () => router.push("/guias/nueva") }}
        textos={{
          vacio: t("guias.listado.table.empty"),
          sinResultados: t("guias.listado.table.noResults"),
          error: t("guias.listado.table.error"),
          filasPorPagina: t("guias.listado.table.rowsPerPage"),
          buscar: t("guias.listado.table.search"),
          mostrando: (from, to, total) => t("guias.listado.table.showing", { from, to, total }),
        }}
      />
    </Box>
  );
}
