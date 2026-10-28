"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDebouncedValue } from "@mantine/hooks";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useListarChoferesQuery } from "../../features/choferes/choferesApi";
import { useListarEncargadosQuery } from "../../features/empresas/empresasApi";
import type { ResumenEncargado } from "../../features/empresas/types";
import { useListarGuiasQuery } from "../../features/guias/guiasApi";
import type { EstadoGuia } from "../../features/guias/types";
import type { ResumenVehiculo } from "../../features/vehiculos/types";
import { useListarVehiculosQuery } from "../../features/vehiculos/vehiculosApi";
import { t } from "../../i18n";
import { columnas as columnasChoferes } from "../choferes/GestionChoferes";
import { FiltroEstadoGuia } from "../guias/FiltroEstadoGuia";
import { columnas as columnasGuias } from "../guias/GestionGuias";
import { columnas as columnasVehiculosBase } from "../vehiculos/GestionVehiculos";
import { VigenciaBadge } from "../vehiculos/VigenciaBadge";

const TAMANIO_INICIAL = 10;

/** Página, tamaño y búsqueda con debounce de una tabla paginada. */
function useConsultaPaginada() {
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  return {
    pagina,
    tamanio,
    busqueda,
    busquedaDiferida,
    setPagina,
    cambiarTamanio: (nuevo: number) => {
      setTamanio(nuevo);
      setPagina(1);
    },
    cambiarBusqueda: (valor: string) => {
      setBusqueda(valor);
      setPagina(1);
    },
  };
}

type Props = { empresaId: string };

const rutaDetalle = (empresaId: string, recurso: string, id: string) =>
  `/empresas/${encodeURIComponent(empresaId)}/${recurso}/${encodeURIComponent(id)}`;

const columnasEncargados: ColumnaTabla<ResumenEncargado>[] = [
  { clave: "ci", encabezado: t("choferes.columns.ci"), render: (e) => e.ci },
  { clave: "nombre", encabezado: t("choferes.columns.firstName"), render: (e) => e.nombre },
  { clave: "apellido", encabezado: t("choferes.columns.lastName"), render: (e) => e.apellido },
];

export function TablaEncargadosEmpresa({ empresaId }: Props) {
  const router = useRouter();
  const q = useConsultaPaginada();
  const { data, isFetching, isError } = useListarEncargadosQuery({
    empresaId,
    page: q.pagina,
    size: q.tamanio,
    search: q.busquedaDiferida,
  });

  return (
    <TablaPaginada
      etiqueta={t("empresas.detalle.managers.tableLabel")}
      columnas={columnasEncargados}
      filas={data?.contenido ?? []}
      obtenerClave={(e) => e.id}
      onClickFila={(e) => router.push(rutaDetalle(empresaId, "encargados", e.id))}
      pagina={q.pagina}
      tamanio={q.tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={q.setPagina}
      onCambiarTamanio={q.cambiarTamanio}
      busqueda={q.busqueda}
      onCambiarBusqueda={q.cambiarBusqueda}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("empresas.detalle.managers.empty"),
        sinResultados: t("empresas.detalle.managers.noResults"),
        error: t("empresas.detalle.managers.error"),
        filasPorPagina: t("choferes.table.rowsPerPage"),
        buscar: t("empresas.detalle.managers.search"),
        mostrando: (from, to, total) => t("choferes.table.showing", { from, to, total }),
      }}
    />
  );
}

const columnasVehiculos: ColumnaTabla<ResumenVehiculo>[] = [
  ...columnasVehiculosBase,
  {
    clave: "itv",
    encabezado: t("vehiculos.columns.itv"),
    render: (v) => <VigenciaBadge vencimiento={v.vencimientoItv} />,
  },
  {
    clave: "pnc",
    encabezado: t("vehiculos.columns.pnc"),
    render: (v) => <VigenciaBadge vencimiento={v.vencimientoPnc} />,
  },
];

export function TablaVehiculosEmpresa({ empresaId }: Props) {
  const router = useRouter();
  const q = useConsultaPaginada();
  const { data, isFetching, isError } = useListarVehiculosQuery({
    empresaId,
    page: q.pagina,
    size: q.tamanio,
    search: q.busquedaDiferida,
  });

  return (
    <TablaPaginada
      etiqueta={t("vehiculos.tableLabel")}
      columnas={columnasVehiculos}
      filas={data?.contenido ?? []}
      obtenerClave={(v) => v.id}
      onClickFila={(v) => router.push(rutaDetalle(empresaId, "vehiculos", v.id))}
      pagina={q.pagina}
      tamanio={q.tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={q.setPagina}
      onCambiarTamanio={q.cambiarTamanio}
      busqueda={q.busqueda}
      onCambiarBusqueda={q.cambiarBusqueda}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("vehiculos.table.empty"),
        sinResultados: t("vehiculos.table.noResults"),
        error: t("vehiculos.table.error"),
        filasPorPagina: t("vehiculos.table.rowsPerPage"),
        buscar: t("vehiculos.table.search"),
        mostrando: (from, to, total) => t("vehiculos.table.showing", { from, to, total }),
      }}
    />
  );
}

export function TablaChoferesEmpresa({ empresaId }: Props) {
  const router = useRouter();
  const q = useConsultaPaginada();
  const { data, isFetching, isError } = useListarChoferesQuery({
    empresaId,
    page: q.pagina,
    size: q.tamanio,
    search: q.busquedaDiferida,
  });

  return (
    <TablaPaginada
      etiqueta={t("choferes.tableLabel")}
      columnas={columnasChoferes}
      filas={data?.contenido ?? []}
      obtenerClave={(c) => c.id}
      onClickFila={(c) => router.push(rutaDetalle(empresaId, "choferes", c.id))}
      pagina={q.pagina}
      tamanio={q.tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={q.setPagina}
      onCambiarTamanio={q.cambiarTamanio}
      busqueda={q.busqueda}
      onCambiarBusqueda={q.cambiarBusqueda}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("choferes.table.empty"),
        sinResultados: t("choferes.table.noResults"),
        error: t("choferes.table.error"),
        filasPorPagina: t("choferes.table.rowsPerPage"),
        buscar: t("choferes.table.search"),
        mostrando: (from, to, total) => t("choferes.table.showing", { from, to, total }),
      }}
    />
  );
}

export function TablaGuiasEmpresa({ empresaId }: Props) {
  const router = useRouter();
  const q = useConsultaPaginada();
  const [filtro, setFiltro] = useState<EstadoGuia | null>(null);
  const { data, isFetching, isError } = useListarGuiasQuery({
    empresaId,
    page: q.pagina,
    size: q.tamanio,
    search: q.busquedaDiferida,
    estados: filtro ? [filtro] : [],
    sort: "fecha,desc",
  });

  return (
    <TablaPaginada
      etiqueta={t("guias.listado.tableLabel")}
      columnas={columnasGuias}
      filas={data?.contenido ?? []}
      obtenerClave={(g) => g.id}
      onClickFila={(g) => router.push(`/funcionario/guias/${encodeURIComponent(g.id)}`)}
      pagina={q.pagina}
      tamanio={q.tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={q.setPagina}
      onCambiarTamanio={q.cambiarTamanio}
      busqueda={q.busqueda}
      onCambiarBusqueda={q.cambiarBusqueda}
      filtros={
        <FiltroEstadoGuia
          value={filtro}
          onChange={(estado) => {
            setFiltro(estado);
            q.setPagina(1);
          }}
        />
      }
      filtrosActivos={filtro !== null}
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("guias.listado.table.empty"),
        sinResultados: t("guias.listado.table.noResults"),
        error: t("guias.listado.table.error"),
        filasPorPagina: t("guias.listado.table.rowsPerPage"),
        buscar: t("guias.listado.table.search"),
        mostrando: (from, to, total) => t("guias.listado.table.showing", { from, to, total }),
      }}
    />
  );
}
