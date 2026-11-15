"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import type { I18nKey } from "../../i18n";
import { t } from "../../i18n";
import type { EstadoGuia, Rubro, TipoCarga } from "../../features/guias/types";
import { EstadoGuiaBadge } from "./EstadoGuiaBadge";
import { EtiquetaBadge } from "./EtiquetaBadge";
import { FiltroEstadoGuia } from "./FiltroEstadoGuia";
import { FiltroRubroGuia } from "./FiltroRubroGuia";
import { FiltroTipoCargaGuia } from "./FiltroTipoCargaGuia";
import { formatearFecha } from "./formulario";
import { accionModificarGuia } from "./GestionGuias";

const TAMANIO_INICIAL = 10;

export type GuiaAsignada = {
  id: string;
  rubroCliente: string;
  tipoCarga: string;
  pesoCarga: number;
  fecha: string;
  estado: EstadoGuia;
};

// Los valores vienen del backend: si llega uno que no está en el diccionario, se muestra tal cual.
function traducir(clave: string, valor: string) {
  return t(clave as I18nKey) ?? valor;
}

const rubro = (g: GuiaAsignada) => traducir(`guias.alta.rubros.${g.rubroCliente}`, g.rubroCliente);
const tipoCarga = (g: GuiaAsignada) => traducir(`guias.alta.tiposCarga.${g.tipoCarga}`, g.tipoCarga);

type Props = {
  guias: GuiaAsignada[];
  columnasEncabezados: { rubro: string; tipoCarga: string; fecha: string; estado: string };
  /** Ruta del detalle de las guías: la del funcionario es otra. */
  rutaGuias?: string;
  /** Muestra el botón de modificar en cada fila (solo el encargado). */
  conModificar?: boolean;
};

/**
 * Guías ya cargadas en el detalle de un vehículo o chofer: la página y la
 * búsqueda se resuelven acá, sin pedirle nada más al backend.
 */
export function TablaGuiasAsignadas({
  guias,
  columnasEncabezados: enc,
  rutaGuias = "/guias",
  conModificar = false,
}: Props) {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<EstadoGuia | null>(null);
  const [filtroRubro, setFiltroRubro] = useState<Rubro | null>(null);
  const [filtroTipoCarga, setFiltroTipoCarga] = useState<TipoCarga | null>(null);

  const columnas: ColumnaTabla<GuiaAsignada>[] = [
    {
      clave: "fecha",
      encabezado: enc.fecha,
      render: (g) => (
        <Link
          href={`${rutaGuias}/${encodeURIComponent(g.id)}`}
          onClick={(e) => e.stopPropagation()}
          style={{ color: "inherit", textDecoration: "none" }}
        >
          {formatearFecha(g.fecha)}
        </Link>
      ),
    },
    { clave: "rubro", encabezado: enc.rubro, render: (g) => <EtiquetaBadge>{rubro(g)}</EtiquetaBadge> },
    { clave: "tipoCarga", encabezado: enc.tipoCarga, render: (g) => <EtiquetaBadge>{tipoCarga(g)}</EtiquetaBadge> },
    { clave: "estado", encabezado: enc.estado, render: (g) => <EstadoGuiaBadge estado={g.estado} /> },
  ];

  const cambiarFiltro = <V,>(fijar: (valor: V) => void, valor: V) => {
    fijar(valor);
    setPagina(1);
  };

  const termino = busqueda.trim().toLowerCase();
  const filtradas = guias.filter(
    (g) =>
      (!estado || g.estado === estado) &&
      (!filtroRubro || g.rubroCliente === filtroRubro) &&
      (!filtroTipoCarga || g.tipoCarga === filtroTipoCarga) &&
      (!termino ||
        [rubro(g), tipoCarga(g), t(`guias.alta.estados.${g.estado}`) ?? g.estado]
          .join(" ")
          .toLowerCase()
          .includes(termino)),
  );
  const totalPaginas = Math.max(Math.ceil(filtradas.length / tamanio), 1);
  const paginaActual = Math.min(pagina, totalPaginas);
  const filas = filtradas.slice((paginaActual - 1) * tamanio, paginaActual * tamanio);

  return (
    <TablaPaginada
      etiqueta={t("guias.listado.tableLabel")}
      columnas={columnas}
      filas={filas}
      obtenerClave={(g) => g.id}
      pagina={paginaActual}
      tamanio={tamanio}
      totalElementos={filtradas.length}
      totalPaginas={totalPaginas}
      onCambiarPagina={setPagina}
      onCambiarTamanio={(nuevo) => {
        setTamanio(nuevo);
        setPagina(1);
      }}
      busqueda={busqueda}
      onCambiarBusqueda={(valor) => {
        setBusqueda(valor);
        setPagina(1);
      }}
      filtros={
        <>
          <FiltroRubroGuia value={filtroRubro} onChange={(v) => cambiarFiltro(setFiltroRubro, v)} />
          <FiltroTipoCargaGuia value={filtroTipoCarga} onChange={(v) => cambiarFiltro(setFiltroTipoCarga, v)} />
          <FiltroEstadoGuia value={estado} onChange={(v) => cambiarFiltro(setEstado, v)} />
        </>
      }
      filtrosActivos={estado !== null || filtroRubro !== null || filtroTipoCarga !== null}
      onClickFila={(g) => router.push(`${rutaGuias}/${encodeURIComponent(g.id)}`)}
      accionModificar={conModificar ? accionModificarGuia(router.push) : undefined}
      textos={{
        vacio: t("guias.listado.table.empty"),
        sinResultados: t("guias.listado.table.noResults"),
        error: t("guias.listado.table.error"),
        filasPorPagina: t("guias.listado.table.rowsPerPage"),
        buscar: t("guias.listado.table.searchAsignadas"),
        mostrando: (from, to, total) => t("guias.listado.table.showing", { from, to, total }),
      }}
    />
  );
}
