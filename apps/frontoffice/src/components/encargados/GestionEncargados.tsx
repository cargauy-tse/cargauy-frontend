"use client";

import { useState } from "react";
import { useDebouncedValue } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import type { ResumenEncargado } from "../../features/encargados/types";
import { useListarEncargadosQuery } from "../../features/encargados/encargadosApi";
import { t } from "../../i18n";

const TAMANIO_INICIAL = 10;

export const columnas: ColumnaTabla<ResumenEncargado>[] = [
  { clave: "ci", encabezado: t("encargados.columns.ci"), render: (e) => e.ci },
  { clave: "nombre", encabezado: t("encargados.columns.firstName"), render: (e) => e.nombre },
  { clave: "apellido", encabezado: t("encargados.columns.lastName"), render: (e) => e.apellido },
];

export function GestionEncargados() {
  const router = useRouter();
  const { empresa } = useEmpresaActiva();
  const [pagina, setPagina] = useState(1);
  const [tamanio, setTamanio] = useState(TAMANIO_INICIAL);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDiferida] = useDebouncedValue(busqueda.trim(), 300);
  const [empresaPrevia, setEmpresaPrevia] = useState(empresa?.id);

  if (empresa?.id !== empresaPrevia) {
    setEmpresaPrevia(empresa?.id);
    setPagina(1);
  }

  const { data, isFetching, isError } = useListarEncargadosQuery(
    { empresaId: empresa?.id ?? "", page: pagina, size: tamanio, search: busquedaDiferida },
    { skip: !empresa },
  );

  return (
    <TablaPaginada
      etiqueta={t("encargados.tableLabel")}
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
      onClickFila={(e) => router.push(`/encargados/${encodeURIComponent(e.id)}`)}
      busqueda={busqueda}
      onCambiarBusqueda={(valor) => {
        setBusqueda(valor);
        setPagina(1);
      }}
      cargando={isFetching || !empresa}
      error={isError}
      accionCrear={{ texto: t("encargados.newManager"), onClick: () => router.push("/encargados/crear") }}
      textos={{
        vacio: t("encargados.table.empty"),
        sinResultados: t("encargados.table.noResults"),
        error: t("encargados.table.error"),
        filasPorPagina: t("encargados.table.rowsPerPage"),
        buscar: t("encargados.table.search"),
        mostrando: (from, to, total) => t("encargados.table.showing", { from, to, total }),
      }}
    />
  );
}
