"use client";

import { useState } from "react";
import { useDebouncedValue } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { TablaPaginada, type ColumnaTabla } from "@cargauy/tabla-paginada";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import type { ResumenChofer } from "../../features/choferes/types";
import { useListarChoferesQuery } from "../../features/choferes/choferesApi";
import { t } from "../../i18n";

const TAMANIO_INICIAL = 10;

export const columnas: ColumnaTabla<ResumenChofer>[] = [
  { clave: "ci", encabezado: t("choferes.columns.ci"), render: (c) => c.ci },
  { clave: "nombre", encabezado: t("choferes.columns.firstName"), render: (c) => c.nombre },
  { clave: "apellido", encabezado: t("choferes.columns.lastName"), render: (c) => c.apellido },
];

export function GestionChoferes() {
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

  const { data, isFetching, isError } = useListarChoferesQuery(
    { empresaId: empresa?.id ?? "", page: pagina, size: tamanio, search: busquedaDiferida },
    { skip: !empresa },
  );

  return (
    <TablaPaginada
      etiqueta={t("choferes.tableLabel")}
      columnas={columnas}
      filas={data?.contenido ?? []}
      obtenerClave={(c) => c.id}
      pagina={pagina}
      tamanio={tamanio}
      totalElementos={data?.totalElementos ?? 0}
      totalPaginas={data?.totalPaginas ?? 0}
      onCambiarPagina={setPagina}
      onCambiarTamanio={(nuevo) => {
        setTamanio(nuevo);
        setPagina(1);
      }}
      onClickFila={(c) => router.push(`/choferes/${encodeURIComponent(c.id)}`)}
      busqueda={busqueda}
      onCambiarBusqueda={(valor) => {
        setBusqueda(valor);
        setPagina(1);
      }}
      cargando={isFetching || !empresa}
      error={isError}
      accionCrear={{ texto: t("choferes.newDriver"), onClick: () => router.push("/choferes/crear") }}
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
