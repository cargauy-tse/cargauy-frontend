"use client";

import type { ReactNode } from "react";
import { Alert, Pagination, Select, Skeleton, Table, Text } from "@mantine/core";
import classes from "./TablaPaginada.module.css";

export type ColumnaTabla<T> = {
  clave: string;
  encabezado: ReactNode;
  render: (fila: T) => ReactNode;
  ancho?: string | number;
  alineacion?: "left" | "center" | "right";
};

export type TextosTabla = {
  vacio: string;
  error: string;
  filasPorPagina: string;
  mostrando: (desde: number, hasta: number, total: number) => string;
};

export type TablaPaginadaProps<T> = {
  etiqueta: string;
  columnas: ColumnaTabla<T>[];
  filas: T[];
  obtenerClave: (fila: T) => string;
  pagina: number;
  tamanio: number;
  totalElementos: number;
  totalPaginas: number;
  onCambiarPagina: (pagina: number) => void;
  onCambiarTamanio?: (tamanio: number) => void;
  opcionesTamanio?: number[];
  cargando?: boolean;
  error?: boolean;
  textos: TextosTabla;
  onClickFila?: (fila: T) => void;
};

export function TablaPaginada<T>({
  etiqueta,
  columnas,
  filas,
  obtenerClave,
  pagina,
  tamanio,
  totalElementos,
  totalPaginas,
  onCambiarPagina,
  onCambiarTamanio,
  opcionesTamanio = [10, 20, 50],
  cargando = false,
  error = false,
  textos,
  onClickFila,
}: TablaPaginadaProps<T>) {
  const tx = textos;
  const cargaInicial = cargando && filas.length === 0;
  const desde = totalElementos === 0 ? 0 : (pagina - 1) * tamanio + 1;
  const hasta = Math.min(pagina * tamanio, totalElementos);

  return (
    <div className={classes.root}>
      {error && (
        <Alert color="red" variant="light" radius={0} role="alert">
          {tx.error}
        </Alert>
      )}

      <Table.ScrollContainer minWidth={480} scrollAreaProps={{ offsetScrollbars: false }}>
        <Table
          aria-label={etiqueta}
          aria-busy={cargando}
          className={classes.table}
          data-loading={cargando && !cargaInicial ? "" : undefined}
        >
          <Table.Thead className={classes.head}>
            <Table.Tr>
              {columnas.map((col) => (
                <Table.Th
                  key={col.clave}
                  scope="col"
                  w={col.ancho}
                  ta={col.alineacion}
                >
                  {col.encabezado}
                </Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {cargaInicial
              ? Array.from({ length: Math.min(tamanio, 5) }, (_, i) => (
                  <Table.Tr key={i}>
                    {columnas.map((col) => (
                      <Table.Td key={col.clave}>
                        <Skeleton height={16} radius="sm" />
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))
              : filas.map((fila) => (
                  <Table.Tr
                    key={obtenerClave(fila)}
                    className={onClickFila ? classes.clickable : undefined}
                    tabIndex={onClickFila ? 0 : undefined}
                    onClick={onClickFila && (() => onClickFila(fila))}
                    onKeyDown={
                      onClickFila &&
                      ((e) => {
                        if (e.key === "Enter" && e.target === e.currentTarget) onClickFila(fila);
                      })
                    }
                  >
                    {columnas.map((col) => (
                      <Table.Td key={col.clave} ta={col.alineacion}>
                        {col.render(fila)}
                      </Table.Td>
                    ))}
                  </Table.Tr>
                ))}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      {!cargaInicial && !error && filas.length === 0 && (
        <Text className={classes.empty}>{tx.vacio}</Text>
      )}

      <div className={classes.footer}>
        <Text size="sm" c="dimmed" aria-live="polite">
          {tx.mostrando(desde, hasta, totalElementos)}
        </Text>

        <div className={classes.controls}>
          {onCambiarTamanio && (
            <Select
              aria-label={tx.filasPorPagina}
              data={opcionesTamanio.map(String)}
              value={String(tamanio)}
              onChange={(valor) => valor && onCambiarTamanio(Number(valor))}
              allowDeselect={false}
              checkIconPosition="right"
              size="xs"
              w={72}
            />
          )}
          {totalPaginas > 1 && (
            <Pagination
              total={totalPaginas}
              value={pagina}
              onChange={onCambiarPagina}
              withEdges
              size="sm"
              radius="sm"
            />
          )}
        </div>
      </div>
    </div>
  );
}
