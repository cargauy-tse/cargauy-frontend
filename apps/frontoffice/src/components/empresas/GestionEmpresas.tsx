"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useDebouncedValue } from "@mantine/hooks";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useListarEmpresasQuery } from "../../features/empresas/empresasApi";
import type { Rubro } from "../../features/empresas/rubros";
import type { ResumenEmpresa } from "../../features/empresas/types";
import { t } from "../../i18n";
import { FiltroRubroEmpresa } from "./FiltroRubroEmpresa";
import { RubroBadge } from "./RubroBadge";

const TAMANIO_INICIAL = 10;

const columnas: ColumnaTabla<ResumenEmpresa>[] = [
  {
    clave: "numero",
    encabezado: t("empresas.listado.columns.numero"),
    render: (e) => e.numero,
  },
  {
    clave: "nombre",
    encabezado: t("empresas.listado.columns.nombre"),
    render: (e) => e.nombre,
  },
  {
    clave: "razonSocial",
    encabezado: t("empresas.listado.columns.razonSocial"),
    render: (e) => e.razonSocial,
  },
  {
    clave: "rubro",
    encabezado: t("empresas.listado.columns.rubro"),
    render: (e) => <RubroBadge rubro={e.rubro} />,
  },
];

/** Todas las empresas, para el funcionario. */
export function GestionEmpresas() {
  const router = useRouter();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const [filtro, setFiltro] = useState<Rubro | null>(null);

  const { data, isFetching, isError } = useListarEmpresasQuery({
    page: pagina,
    size: tamanio,
    search: busquedaDiferida,
    rubros: filtro ? [filtro] : [],
    sort: "numero,asc",
  });

  return (
    <TablaPaginada
      etiqueta={t("empresas.listado.tableLabel")}
      columnas={columnas}
      filas={data?.contenido ?? []}
      obtenerClave={(e) => e.id}
      pagina={pagina}
      tamanio={tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={setPagina}
      onCambiarTamanio={(nuevo) => {
        setTamanio(nuevo);
        setPagina(1);
      }}
      onClickFila={(e) => router.push(`/empresas/${encodeURIComponent(e.id)}`)}
      busqueda={busqueda}
      onCambiarBusqueda={(valor) => {
        setBusqueda(valor);
        setPagina(1);
      }}
      filtros={
        <FiltroRubroEmpresa
          value={filtro}
          onChange={(rubro) => {
            setFiltro(rubro);
            setPagina(1);
          }}
        />
      }
      filtrosActivos={filtro !== null}
      cargando={isFetching}
      error={isError}
      accionCrear={{
        texto: t("layout.nav.newCompany"),
        onClick: () => router.push("/empresas/alta"),
      }}
      textos={{
        vacio: t("empresas.listado.table.empty"),
        sinResultados: t("empresas.listado.table.noResults"),
        error: t("empresas.listado.table.error"),
        filasPorPagina: t("empresas.listado.table.rowsPerPage"),
        buscar: t("empresas.listado.table.search"),
        mostrando: (from, to, total) =>
          t("empresas.listado.table.showing", { from, to, total }),
      }}
    />
  );
}
