"use client";

import type { ReactNode } from "react";
import { Alert, Button, Menu, Pagination, Select, Skeleton, Table, Text, TextInput } from "@mantine/core";
import { IconPlus, IconSearch } from "@tabler/icons-react";
import classes from "./TablaPaginada.module.css";

export type ColumnaTabla<T> = {
  clave: string;
  encabezado: ReactNode;
  render: (fila: T) => ReactNode;
  /**
   * Ancho fijo de la columna (px o cualquier valor CSS). La tabla usa
   * table-layout: fixed, así que las columnas sin ancho se reparten lo que sobra
   * en partes iguales.
   */
  ancho?: number | string;
};

export type AccionCrear = {
  texto: string;
  onClick?: () => void;
  opciones?: { texto: string; onClick: () => void }[];
};

export type TextosTabla = {
  vacio: string;
  sinResultados?: string;
  error: string;
  filasPorPagina: string;
  buscar: string;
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
  accionCrear?: AccionCrear;
  busqueda?: string;
  onCambiarBusqueda?: (busqueda: string) => void;
  filtros?: ReactNode;
  filtrosActivos?: boolean;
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
  accionCrear,
  busqueda,
  onCambiarBusqueda,
  filtros,
  filtrosActivos,
}: TablaPaginadaProps<T>) {
  const tx = textos;
  const cargaInicial = cargando && filas.length === 0;
  const sinFilas = !cargaInicial && !error && filas.length === 0;
  const desde = totalElementos === 0 ? 0 : (pagina - 1) * tamanio + 1;
  const hasta = Math.min(pagina * tamanio, totalElementos);

  return (
    <>
      <div className={classes.toolbar}>
        <div className={classes.left}>
          {onCambiarBusqueda && (
            <TextInput
              className={classes.search}
              aria-label={tx.buscar}
              placeholder={tx.buscar}
              value={busqueda}
              onChange={(e) => onCambiarBusqueda(e.currentTarget.value)}
              leftSection={<IconSearch size={16} />}
            />
          )}
          {filtros}
        </div>
        {accionCrear &&
          (accionCrear.opciones ? (
            <Menu position="bottom-end" withinPortal>
              <Menu.Target>
                <Button leftSection={<IconPlus size={18} />}>{accionCrear.texto}</Button>
              </Menu.Target>
              <Menu.Dropdown>
                {accionCrear.opciones.map((o) => (
                  <Menu.Item key={o.texto} onClick={o.onClick}>
                    {o.texto}
                  </Menu.Item>
                ))}
              </Menu.Dropdown>
            </Menu>
          ) : (
            <Button leftSection={<IconPlus size={18} />} onClick={accionCrear.onClick}>
              {accionCrear.texto}
            </Button>
          ))}
      </div>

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
                  <Table.Th key={col.clave} scope="col" w={col.ancho}>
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
                        <Table.Td key={col.clave}>
                          {col.render(fila)}
                        </Table.Td>
                      ))}
                    </Table.Tr>
                  ))}
              {sinFilas && (
                <Table.Tr className={classes.placeholder}>
                  <Table.Td colSpan={columnas.length} className={classes.emptyCell}>
                    {Array.from({ length: tamanio }, (_, i) => (
                      <div key={i} aria-hidden="true" className={classes.emptyRow}>
                        &nbsp;
                      </div>
                    ))}
                    <Text className={classes.emptyMessage}>{(busqueda?.trim() || filtrosActivos) && tx.sinResultados ? tx.sinResultados : tx.vacio}</Text>
                  </Table.Td>
                </Table.Tr>
              )}
              {!cargaInicial &&
                filas.length > 0 &&
                Array.from({ length: Math.max(tamanio - filas.length, 0) }, (_, i) => (
                  <Table.Tr key={`vacia-${i}`} aria-hidden="true" className={classes.placeholder}>
                    {columnas.map((col) => (
                      <Table.Td key={col.clave}>&nbsp;</Table.Td>
                    ))}
                  </Table.Tr>
                ))}
            </Table.Tbody>
          </Table>
        </Table.ScrollContainer>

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
    </>
  );
}
