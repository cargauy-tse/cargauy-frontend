"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Alert, Button, Group, Skeleton, Stack, Table, Text, Title } from "@mantine/core";
import {
  IconBuildingWarehouse,
  IconCertificate,
  IconContainer,
  IconPackage,
  IconRoute,
  IconShieldCheck,
  IconTruck,
} from "@tabler/icons-react";
import { selectCargandoSesion, selectSesion } from "../../features/auth/authSlice";
import { nombreRubro } from "../../features/empresas/rubros";
import { useObtenerEstadisticasQuery } from "../../features/publico/publicoApi";
import type { CeldaEstadistica, EstadisticasPublicas, TablaEstadistica } from "../../features/publico/types";
import { useAppSelector } from "../../lib/hooks";
import { t, type I18nKey } from "../../i18n";
import { formatearFecha, formatearFechaHora } from "../guias/formulario";
import {
  BarrasHorizontales,
  ColumnasMensuales,
  formatearEntero,
  formatearToneladas,
  nombreMesLargo,
  type Barra,
} from "./Graficos";
import classes from "./Publico.module.css";

/** Valor de una celda, o null si el backend no lo publicó (o no hay celda). */
const cantidad = (c?: CeldaEstadistica) => (!c || c.suprimida ? null : c.cantidad);
const valor = (c?: CeldaEstadistica) => (!c || c.suprimida ? null : c.valor);
const empresas = (c?: CeldaEstadistica) => (!c || c.suprimida ? null : c.empresas);

const fila = (tabla: TablaEstadistica, clave: string) => tabla.filas.find((f) => f.clave === clave);

/**
 * Una tabla se muestra solo si el backend publicó todos sus valores y hay
 * datos. Si alguno no alcanzó el umbral de empresas (AC05), la sección entera
 * no se muestra: no se marca qué falta ni por qué.
 */
const completa = (tabla: TablaEstadistica) =>
  !tabla.total.suprimida && (tabla.total.empresas ?? 0) > 0 && tabla.filas.every((f) => !f.suprimida);

const conUnidad = (n: number, uno: I18nKey, varios: I18nKey) =>
  n === 1 ? t(uno) : t(varios, { valor: formatearEntero(n) });

export function InicioPublico() {
  const { data, isLoading, isError, refetch } = useObtenerEstadisticasQuery();

  return (
    <Stack gap="xl" mt="md">
      <Portada />

      {isError && (
        <Alert color="red" variant="light" role="alert">
          <Group justify="space-between" gap="sm">
            <span>{t("publico.inicio.error")}</span>
            <Button size="xs" variant="white" color="red" onClick={() => refetch()}>
              {t("publico.inicio.retry")}
            </Button>
          </Group>
        </Alert>
      )}

      {isLoading && (
        <Stack gap="md" aria-label={t("publico.inicio.loading")} aria-busy>
          <Skeleton height={96} radius="md" />
          <Skeleton height={280} radius="md" />
        </Stack>
      )}

      {data && <Estadisticas datos={data} />}
    </Stack>
  );
}

function Portada() {
  const sesion = useAppSelector(selectSesion);
  const cargandoSesion = useAppSelector(selectCargandoSesion);
  return (
    <section className={classes.hero} aria-labelledby="titulo-inicio">
      <p className={classes.eyebrow}>{t("publico.inicio.eyebrow")}</p>
      <Title id="titulo-inicio" order={1} className={classes.heroTitle}>
        {t("publico.inicio.title")}
      </Title>
      <p className={classes.heroText}>{t("publico.inicio.subtitle")}</p>
      <Group gap="sm">
        <Button
          component={Link}
          href="/empresas/validacion"
          color="secondary"
          leftSection={<IconShieldCheck size={18} />}
        >
          {t("publico.inicio.validate")}
        </Button>
        {!cargandoSesion && !sesion && (
          <Button component={Link} href="/login" variant="white" color="primary">
            {t("publico.inicio.login")}
          </Button>
        )}
      </Group>
    </section>
  );
}

function Estadisticas({ datos }: { datos: EstadisticasPublicas }) {
  const meses = completa(datos.viajesPorMes);
  const rubros = completa(datos.empresasPorRubro);
  const tiposCarga = completa(datos.viajesPorTipoCarga);
  const permisos = completa(datos.empresasPorPermiso);
  const infracciones = completa(datos.infraccionesPorTipo);
  const indicadores = indicadoresVisibles(datos);
  if (!indicadores.length && !meses && !rubros && !tiposCarga && !permisos && !infracciones) return null;

  return (
    <>
      <Text className={classes.periodo}>
        {t("publico.inicio.period", { desde: formatearFecha(datos.desde), hasta: formatearFecha(datos.hasta) })}
        {" · "}
        {t("publico.inicio.updated", { fecha: formatearFechaHora(datos.generadoEn) })}
      </Text>

      {indicadores.length > 0 && (
        <ul className={classes.indicadores} aria-label={t("publico.inicio.indicadores.label")}>
          {indicadores.map((i) => (
            <Indicador key={i.etiqueta} {...i} />
          ))}
        </ul>
      )}

      <div className={classes.secciones}>
        {meses && (
          <Seccion
            id="viajes-mes"
            titulo={t("publico.inicio.secciones.meses")}
            pista={t("publico.inicio.secciones.mesesHint")}
            ancha
          >
            <ColumnasMensuales
              etiqueta={t("publico.inicio.secciones.meses")}
              columnas={datos.viajesPorMes.filas.map((f) => {
                const viajes = f.cantidad ?? 0;
                const kg = f.valor;
                return {
                  mes: f.clave ?? "",
                  valor: viajes,
                  detalle:
                    `${nombreMesLargo(f.clave ?? "")}: ${conUnidad(viajes, "publico.inicio.unidades.unViaje", "publico.inicio.unidades.viajes")}` +
                    (kg !== null ? ` · ${t("publico.inicio.unidades.carga", { valor: formatearToneladas(kg) })}` : ""),
                };
              })}
            />
          </Seccion>
        )}

        {rubros && (
          <Seccion
            id="rubros"
            titulo={t("publico.inicio.secciones.rubros")}
            pista={t("publico.inicio.secciones.rubrosHint")}
          >
            <TablaRubros tabla={datos.empresasPorRubro} />
          </Seccion>
        )}

        {tiposCarga && (
          <Seccion
            id="tipos-carga"
            titulo={t("publico.inicio.secciones.tiposCarga")}
            pista={t("publico.inicio.secciones.tiposCargaHint")}
          >
            <BarrasHorizontales
              etiqueta={t("publico.inicio.secciones.tiposCarga")}
              barras={barras(datos.viajesPorTipoCarga, (clave) => t(`guias.alta.tiposCarga.${clave}` as I18nKey), (f) => {
                const kg = valor(f);
                return kg === null ? undefined : t("publico.inicio.unidades.carga", { valor: formatearToneladas(kg) });
              }, ["publico.inicio.unidades.unViaje", "publico.inicio.unidades.viajes"])}
            />
          </Seccion>
        )}

        {permisos && (
          <Seccion
            id="permisos"
            titulo={t("publico.inicio.secciones.permisos")}
            pista={t("publico.inicio.secciones.permisosHint")}
          >
            <BarrasHorizontales
              etiqueta={t("publico.inicio.secciones.permisos")}
              barras={barras(
                datos.empresasPorPermiso,
                (clave) => t(`publico.inicio.permisos.${clave}` as I18nKey),
                undefined,
                ["publico.inicio.unidades.empresas", "publico.inicio.unidades.empresas"],
                empresas,
              )}
            />
          </Seccion>
        )}

        {infracciones && (
          <Seccion
            id="infracciones"
            titulo={t("publico.inicio.secciones.infracciones")}
            pista={t("publico.inicio.secciones.infraccionesHint")}
          >
            <BarrasHorizontales
              etiqueta={t("publico.inicio.secciones.infracciones")}
              barras={barras(datos.infraccionesPorTipo, (clave) => t(`publico.inicio.infracciones.${clave}` as I18nKey), undefined, [
                "publico.inicio.unidades.unaInfraccion",
                "publico.inicio.unidades.infracciones",
              ])}
            />
          </Seccion>
        )}
      </div>
    </>
  );
}

/**
 * Barras de una tabla completa (ver {@link completa}). Las filas en cero se
 * omiten: un cero no aporta en un ranking.
 */
function barras(
  tabla: TablaEstadistica,
  etiqueta: (clave: string) => string,
  detalle: ((f: CeldaEstadistica) => string | undefined) | undefined,
  [uno, varios]: [I18nKey, I18nKey],
  medida: (c?: CeldaEstadistica) => number | null = cantidad,
): Barra[] {
  return tabla.filas
    .filter((f) => (medida(f) ?? 0) > 0)
    .map((f) => {
      const n = medida(f) ?? 0;
      return {
        clave: f.clave ?? "",
        etiqueta: etiqueta(f.clave ?? ""),
        valor: n,
        texto: conUnidad(n, uno, varios),
        detalle: detalle?.(f),
      };
    });
}

type DatoIndicador = { icono: ReactNode; etiqueta: string; valor: string; pista?: string };

/** Indicadores principales que se pueden publicar; los que no, se omiten. */
function indicadoresVisibles(datos: EstadisticasPublicas): DatoIndicador[] {
  const rubros = datos.empresasPorRubro.total;
  const viajes = datos.viajesPorMes.total;
  const vigentes = empresas(fila(datos.empresasPorPermiso, "VIGENTE"));
  const conPermiso = empresas(datos.empresasPorPermiso.total);
  // el porcentaje se deduce de la tabla de permisos: solo si se publica entera
  const porcentaje =
    completa(datos.empresasPorPermiso) && vigentes !== null && conPermiso
      ? `${Math.round((vigentes / conPermiso) * 100)} %`
      : null;

  const tons = (kg: number | null) => (kg === null ? null : `${formatearToneladas(kg)} t`);
  const entero = (n: number | null) => (n === null ? null : formatearEntero(n));
  const ultimos12 = t("publico.inicio.indicadores.viajesHint");

  const candidatos: (Omit<DatoIndicador, "valor"> & { valor: string | null })[] = [
    { icono: <IconBuildingWarehouse size={22} />, etiqueta: t("publico.inicio.indicadores.empresas"), valor: entero(empresas(rubros)) },
    { icono: <IconTruck size={22} />, etiqueta: t("publico.inicio.indicadores.vehiculos"), valor: entero(cantidad(rubros)) },
    { icono: <IconContainer size={22} />, etiqueta: t("publico.inicio.indicadores.capacidad"), valor: tons(valor(rubros)) },
    { icono: <IconRoute size={22} />, etiqueta: t("publico.inicio.indicadores.viajes"), valor: entero(cantidad(viajes)), pista: ultimos12 },
    { icono: <IconPackage size={22} />, etiqueta: t("publico.inicio.indicadores.carga"), valor: tons(valor(viajes)), pista: ultimos12 },
    { icono: <IconCertificate size={22} />, etiqueta: t("publico.inicio.indicadores.permisos"), valor: porcentaje },
  ];
  return candidatos.filter((c): c is DatoIndicador => c.valor !== null);
}

function Indicador({ icono, etiqueta, valor, pista }: DatoIndicador) {
  return (
    <li className={classes.indicador}>
      <span className={classes.indicadorIcono} aria-hidden>
        {icono}
      </span>
      <div className={classes.indicadorEtiqueta}>{etiqueta}</div>
      <div className={classes.indicadorValor}>{valor}</div>
      {pista && <div className={classes.indicadorPista}>{pista}</div>}
    </li>
  );
}

function Seccion({
  id,
  titulo,
  pista,
  ancha = false,
  children,
}: {
  id: string;
  titulo: string;
  pista: string;
  ancha?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={`${classes.card} ${ancha ? classes.ancha : ""}`} aria-labelledby={`titulo-${id}`}>
      <h2 id={`titulo-${id}`} className={classes.cardTitle}>
        {titulo}
      </h2>
      <p className={classes.cardHint}>{pista}</p>
      {children}
    </section>
  );
}

function TablaRubros({ tabla }: { tabla: TablaEstadistica }) {
  const celda = (n: number | null, formato: (n: number) => string) => (n === null ? null : formato(n));
  const filas = tabla.filas.filter((f) => (f.empresas ?? 0) > 0);
  return (
    <Table.ScrollContainer minWidth={280}>
      <Table className={classes.tabla} verticalSpacing="xs" horizontalSpacing="xs" highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>{t("publico.inicio.tabla.rubro")}</Table.Th>
            <Table.Th ta="right">{t("publico.inicio.tabla.empresas")}</Table.Th>
            <Table.Th ta="right">{t("publico.inicio.tabla.vehiculos")}</Table.Th>
            <Table.Th ta="right">{t("publico.inicio.tabla.capacidad")}</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {filas.map((f) => (
            <Table.Tr key={f.clave}>
              <Table.Td>{nombreRubro(f.clave ?? "")}</Table.Td>
              <Table.Td ta="right">{celda(f.empresas, formatearEntero)}</Table.Td>
              <Table.Td ta="right">{celda(f.cantidad, formatearEntero)}</Table.Td>
              <Table.Td ta="right">{celda(f.valor, formatearToneladas)}</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
        <Table.Tfoot>
          <Table.Tr>
            <Table.Td>{t("publico.inicio.tabla.total")}</Table.Td>
            <Table.Td ta="right">{celda(empresas(tabla.total), formatearEntero)}</Table.Td>
            <Table.Td ta="right">{celda(cantidad(tabla.total), formatearEntero)}</Table.Td>
            <Table.Td ta="right">{celda(valor(tabla.total), formatearToneladas)}</Table.Td>
          </Table.Tr>
        </Table.Tfoot>
      </Table>
    </Table.ScrollContainer>
  );
}
