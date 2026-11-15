"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDebouncedValue } from "@mantine/hooks";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useListarTodasGuiasQuery } from "../../features/guias/guiasApi";
import type { EstadoGuia, ResumenGuia, Rubro, TipoCarga } from "../../features/guias/types";
import { t } from "../../i18n";
import {
  columnaEstado,
  columnaFecha,
  columnaRubro,
  columnaTipoCarga,
  ordenDe,
} from "./ColumnasGuias";
import { FiltroEstadoGuia } from "./FiltroEstadoGuia";
import { FiltroRubroGuia } from "./FiltroRubroGuia";
import { FiltroTipoCargaGuia } from "./FiltroTipoCargaGuia";

const TAMANIO_INICIAL = 10;

/** Sin vehículo ni chofer: la autoridad ve de qué empresa es cada guía y qué lleva. */
const columnas: ColumnaTabla<ResumenGuia>[] = [
  columnaFecha,
  {
    clave: "empresa",
    encabezado: t("guias.listado.columns.empresa"),
    render: (g) => g.empresaNombre ?? "-",
  },
  columnaRubro,
  columnaTipoCarga,
  columnaEstado,
];

/** Guías de todas las empresas, para la autoridad (igual que las ve el funcionario). */
export function GestionGuias() {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const [filtro, setFiltro] = useState<EstadoGuia | null>(null);
  const [rubro, setRubro] = useState<Rubro | null>(null);
  const [tipoCarga, setTipoCarga] = useState<TipoCarga | null>(null);

  const { data, isFetching, isError } = useListarTodasGuiasQuery(
    {
      page: pagina,
      size: tamanio,
      search: busquedaDiferida,
      estados: filtro ? [filtro] : [],
      rubros: rubro ? [rubro] : [],
      tiposCarga: tipoCarga ? [tipoCarga] : [],
      sort: ordenDe(filtro),
    },
    // la lista cambia cuando los choferes registran eventos desde la app
    { refetchOnMountOrArgChange: 30 },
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
      cargando={isFetching}
      error={isError}
      textos={{
        vacio: t("guias.listado.table.emptyAll"),
        sinResultados: t("guias.listado.table.noResults"),
        error: t("guias.listado.table.error"),
        filasPorPagina: t("guias.listado.table.rowsPerPage"),
        buscar: t("guias.listado.table.searchAll"),
        mostrando: (from, to, total) =>
          t("guias.listado.table.showing", { from, to, total }),
      }}
    />
  );
}
