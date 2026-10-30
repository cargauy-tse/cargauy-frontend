"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Alert, Button, Group, Skeleton, Stack, Text, Title, Tooltip } from "@mantine/core";
import { IconArrowLeft, IconFileTypePdf } from "@tabler/icons-react";
import { descargarActa } from "../../features/infracciones/acta";
import {
  useListarNotificacionesNoLeidasQuery,
  useMarcarNotificacionLeidaMutation,
  useObtenerInfraccionQuery,
} from "../../features/infracciones/infraccionesApi";
import {
  estaPorResolver,
  type DetalleInfraccion as Infraccion,
  type EvidenciaDesvioDeRuta as EvidenciaDesvioDeRutaTipo,
  type EvidenciaExcesoDeCargaExplicito as EvidenciaExcesoDeCargaExplicitoTipo,
  type EvidenciaEventoNoNotificado as EvidenciaEventoNoNotificadoTipo,
  type EvidenciaExcesoDeCargaImplicito as EvidenciaExcesoDeCargaImplicitoTipo,
  type EvidenciaSecuenciaDeEventosImposible as EvidenciaSecuenciaDeEventosImposibleTipo,
  type EvidenciaVehiculoSinHabilitacionVigente as EvidenciaVehiculoSinHabilitacionTipo,
  type EvidenciaViajeSinGuia as EvidenciaViajeSinGuiaTipo,
} from "../../features/infracciones/types";
import { t, type I18nKey } from "../../i18n";
import { esNoEncontrada, formatearFecha, formatearFechaDeInstante, formatearFechaHora, formatearKg } from "../guias/formulario";
import { Autoria } from "./Autoria";
import { EstadoInfraccionBadge } from "./EstadoInfraccionBadge";
import { EvidenciaDesvioDeRuta } from "./EvidenciaDesvioDeRuta";
import { EvidenciaEventoNoNotificado } from "./EvidenciaEventoNoNotificado";
import { EvidenciaExcesoDeCargaExplicito } from "./EvidenciaExcesoDeCargaExplicito";
import { EvidenciaExcesoDeCargaImplicito } from "./EvidenciaExcesoDeCargaImplicito";
import { EvidenciaSecuenciaDeEventosImposible } from "./EvidenciaSecuenciaDeEventosImposible";
import { EvidenciaVehiculoSinHabilitacion } from "./EvidenciaVehiculoSinHabilitacion";
import { EvidenciaViajeSinGuia } from "./EvidenciaViajeSinGuia";
import classes from "./DetalleInfraccion.module.css";

const CAMPOS_KG = new Set([
  "pesoRegistrado",
  "pesoVehiculo",
  "capacidad",
  "toleranciaKg",
  "pesoMaximoPermitido",
  "exceso",
  "cargaAcumulada",
  "cargaMaximaPermitida",
  "diferencia",
  "peso",
  "cargaAntes",
  "pesoDescargado",
]);
/** La decisión se muestra con el badge del estado en que deja a la infracción. */
const ESTADO_DECISION = { CONFIRMAR: "CONFIRMADA", DESESTIMAR: "DESESTIMADA" } as const;

const CAMPOS_METROS = new Set(["toleranciaMetros", "mayorDesvioMetros"]);
const formatoMetros = new Intl.NumberFormat("es-UY", { maximumFractionDigits: 1 });

function Dato({ etiqueta, children, ancho }: { etiqueta: string; children: ReactNode; ancho?: boolean }) {
  return (
    <div className={`${classes.item} ${ancho ? classes.ancho : ""}`}>
      <dt>{etiqueta}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function esUbicacion(valor: object): valor is { latitud: number; longitud: number } {
  return "latitud" in valor && "longitud" in valor && typeof valor.latitud === "number" && typeof valor.longitud === "number";
}

/** Instantes con fecha y hora, fechas con el día, pesos en kg, distancias en metros. */
function valorEvidencia(clave: string, valor: unknown): ReactNode {
  if (valor === null || valor === undefined) return "—";
  if (typeof valor === "string") {
    if (/^\d{4}-\d{2}-\d{2}T/.test(valor)) return formatearFechaHora(valor);
    if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return formatearFecha(valor);
    return valor;
  }
  if (typeof valor === "number") {
    if (CAMPOS_KG.has(clave)) return `${formatearKg(valor)} kg`;
    if (CAMPOS_METROS.has(clave)) return `${formatoMetros.format(valor)} m`;
    return String(valor);
  }
  if (typeof valor === "boolean") {
    if (clave.endsWith("Vigente")) return t(valor ? "infracciones.detalle.vigente" : "infracciones.detalle.vencido");
    return t(valor ? "infracciones.detalle.si" : "infracciones.detalle.no");
  }
  if (Array.isArray(valor)) {
    if (valor.length === 0) return t("infracciones.detalle.sinElementos");
    // colapsada: algunas listas tienen miles de elementos
    return (
      <details>
        <summary>{t("infracciones.detalle.elementos", { cantidad: valor.length })}</summary>
        <ol className={classes.lista}>
          {valor.map((item, i) => (
            <li key={i}>{valorEvidencia(clave, item)}</li>
          ))}
        </ol>
      </details>
    );
  }
  if (typeof valor === "object") {
    if (esUbicacion(valor)) {
      const coordenadas = `${valor.latitud}, ${valor.longitud}`;
      return (
        <a href={`https://www.google.com/maps?q=${valor.latitud},${valor.longitud}`} target="_blank" rel="noreferrer">
          {coordenadas}
        </a>
      );
    }
    return (
      <span className={classes.objeto}>
        {Object.entries(valor).map(([k, v]) => (
          <span key={k}>
            {etiquetaEvidencia(k)}: {valorEvidencia(k, v)}
          </span>
        ))}
      </span>
    );
  }
  return String(valor);
}

function etiquetaEvidencia(clave: string): string {
  return (t(`infracciones.detalle.campos.${clave}` as I18nKey) as string | undefined) ?? clave;
}

/** La evidencia de VIAJE_SIN_GUIA si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function viajeSinGuia(infraccion: Infraccion) {
  const evidencia = infraccion.evidencia as Partial<EvidenciaViajeSinGuiaTipo> | null;
  if (infraccion.tipo !== "VIAJE_SIN_GUIA" || !evidencia?.fecha || !evidencia.matricula) return null;
  return { ...evidencia, fecha: evidencia.fecha, matricula: evidencia.matricula };
}

/** La evidencia de VEHICULO_SIN_HABILITACION_VIGENTE si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function vehiculoSinHabilitacion(infraccion: Infraccion) {
  const evidencia = infraccion.evidencia as Partial<EvidenciaVehiculoSinHabilitacionTipo> | null;
  if (infraccion.tipo !== "VEHICULO_SIN_HABILITACION_VIGENTE" || !evidencia?.fecha || !evidencia.matricula) return null;
  return { ...evidencia, fecha: evidencia.fecha, matricula: evidencia.matricula };
}

/** La evidencia de EXCESO_DE_CARGA_EXPLICITO si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function excesoDeCargaExplicito(infraccion: Infraccion) {
  const e = infraccion.evidencia as Partial<EvidenciaExcesoDeCargaExplicitoTipo> | null;
  if (infraccion.tipo !== "EXCESO_DE_CARGA_EXPLICITO" || !e?.matricula || !e.fechaPesaje) return null;
  const { pesoRegistrado, pesoVehiculo, capacidad, toleranciaKg, pesoMaximoPermitido } = e;
  if (pesoRegistrado == null || pesoVehiculo == null || capacidad == null || toleranciaKg == null || pesoMaximoPermitido == null) {
    return null;
  }
  return {
    matricula: e.matricula,
    fechaPesaje: e.fechaPesaje,
    pesoRegistrado,
    pesoVehiculo,
    capacidad,
    toleranciaKg,
    pesoMaximoPermitido,
    exceso: e.exceso ?? pesoRegistrado - pesoMaximoPermitido,
  };
}

/** La evidencia de EXCESO_DE_CARGA_IMPLICITO si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function excesoDeCargaImplicito(infraccion: Infraccion) {
  const e = infraccion.evidencia as Partial<EvidenciaExcesoDeCargaImplicitoTipo> | null;
  if (infraccion.tipo !== "EXCESO_DE_CARGA_IMPLICITO" || !e?.guiaId || !e.matricula || !e.inicioViaje) return null;
  const { cargaAcumulada, capacidad, toleranciaKg, cargaMaximaPermitida } = e;
  if (cargaAcumulada == null || capacidad == null || toleranciaKg == null || cargaMaximaPermitida == null) return null;
  return {
    ...e,
    guiaId: e.guiaId,
    matricula: e.matricula,
    inicioViaje: e.inicioViaje,
    cargaAcumulada,
    capacidad,
    toleranciaKg,
    cargaMaximaPermitida,
  };
}

/** La evidencia de SECUENCIA_DE_EVENTOS_IMPOSIBLE si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function secuenciaDeEventosImposible(infraccion: Infraccion) {
  const evidencia = infraccion.evidencia as Partial<EvidenciaSecuenciaDeEventosImposibleTipo> | null;
  if (
    infraccion.tipo !== "SECUENCIA_DE_EVENTOS_IMPOSIBLE" ||
    !evidencia?.guiaId ||
    !evidencia.matricula ||
    !evidencia.inicioViaje
  ) {
    return null;
  }
  return { ...evidencia, guiaId: evidencia.guiaId, matricula: evidencia.matricula, inicioViaje: evidencia.inicioViaje };
}

/** La evidencia de EVENTO_NO_NOTIFICADO si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function eventoNoNotificado(infraccion: Infraccion) {
  const e = infraccion.evidencia as Partial<EvidenciaEventoNoNotificadoTipo> | null;
  if (infraccion.tipo !== "EVENTO_NO_NOTIFICADO" || !e?.guiaId || !e.matricula || !e.inicioViaje) return null;
  const { pesajeAnterior, pesajeSiguiente, toleranciaKg } = e;
  if (!pesajeAnterior || !pesajeSiguiente || toleranciaKg == null) return null;
  return {
    ...e,
    guiaId: e.guiaId,
    matricula: e.matricula,
    inicioViaje: e.inicioViaje,
    pesajeAnterior,
    pesajeSiguiente,
    toleranciaKg,
  };
}

/** La evidencia de DESVIO_DE_RUTA si tiene lo necesario para el resumen; si no, se muestra clave a clave. */
function desvioDeRuta(infraccion: Infraccion) {
  const evidencia = infraccion.evidencia as Partial<EvidenciaDesvioDeRutaTipo> | null;
  if (infraccion.tipo !== "DESVIO_DE_RUTA" || !evidencia?.guiaId || !evidencia.matricula || !evidencia.inicioViaje) {
    return null;
  }
  return { ...evidencia, guiaId: evidencia.guiaId, matricula: evidencia.matricula, inicioViaje: evidencia.inicioViaje };
}

function Contenido({ infraccion, comoFuncionario }: { infraccion: Infraccion; comoFuncionario: boolean }) {
  const evidencia = Object.entries(infraccion.evidencia ?? {}).filter(([, v]) => v !== null && v !== undefined);
  const evidenciaViajeSinGuia = viajeSinGuia(infraccion);
  const evidenciaSinHabilitacion = vehiculoSinHabilitacion(infraccion);
  const evidenciaDesvio = desvioDeRuta(infraccion);
  const evidenciaExcesoExplicito = excesoDeCargaExplicito(infraccion);
  const evidenciaExcesoImplicito = excesoDeCargaImplicito(infraccion);
  const evidenciaSecuencia = secuenciaDeEventosImposible(infraccion);
  const evidenciaNoNotificado = eventoNoNotificado(infraccion);
  const [descargando, setDescargando] = useState(false);
  const [errorActa, setErrorActa] = useState(false);

  const bajarActa = async () => {
    setDescargando(true);
    setErrorActa(false);
    try {
      await descargarActa(infraccion.id);
    } catch {
      setErrorActa(true);
    } finally {
      setDescargando(false);
    }
  };

  return (
    <article className={classes.card}>
      <header className={classes.hero}>
        <Title order={2} size="h2" className={classes.titulo}>
          {t(`infracciones.tipos.${infraccion.tipo}`) ?? infraccion.tipo}
        </Title>
        <EstadoInfraccionBadge estado={infraccion.estado} size="lg" />
      </header>

      <section className={classes.section} aria-labelledby="info-infraccion">
        <h2 id="info-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.info")}</h2>
        <dl className={classes.grid}>
          <Dato etiqueta={t("infracciones.detalle.empresa")}>{infraccion.empresaNombre}</Dato>
          {infraccion.matricula && <Dato etiqueta={t("infracciones.detalle.matricula")}>{infraccion.matricula}</Dato>}
          <Dato etiqueta={t("infracciones.detalle.creado")}>{formatearFechaDeInstante(infraccion.creado)}</Dato>
          {infraccion.limiteDescargo && (
            <Dato etiqueta={t("infracciones.detalle.limiteDescargo")}>{formatearFechaDeInstante(infraccion.limiteDescargo)}</Dato>
          )}
        </dl>
      </section>

      <section className={classes.section} aria-labelledby="evidencia-infraccion">
        <h2 id="evidencia-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.evidencia")}</h2>
        {evidencia.length === 0 ? (
          <Text c="dimmed">{t("infracciones.detalle.sinEvidencia")}</Text>
        ) : evidenciaViajeSinGuia ? (
          <EvidenciaViajeSinGuia evidencia={evidenciaViajeSinGuia} />
        ) : evidenciaSinHabilitacion ? (
          <EvidenciaVehiculoSinHabilitacion evidencia={evidenciaSinHabilitacion} />
        ) : evidenciaDesvio ? (
          <EvidenciaDesvioDeRuta evidencia={evidenciaDesvio} comoFuncionario={comoFuncionario} />
        ) : evidenciaExcesoExplicito ? (
          <EvidenciaExcesoDeCargaExplicito evidencia={evidenciaExcesoExplicito} />
        ) : evidenciaExcesoImplicito ? (
          <EvidenciaExcesoDeCargaImplicito evidencia={evidenciaExcesoImplicito} comoFuncionario={comoFuncionario} />
        ) : evidenciaSecuencia ? (
          <EvidenciaSecuenciaDeEventosImposible evidencia={evidenciaSecuencia} comoFuncionario={comoFuncionario} />
        ) : evidenciaNoNotificado ? (
          <EvidenciaEventoNoNotificado evidencia={evidenciaNoNotificado} comoFuncionario={comoFuncionario} />
        ) : (
          <dl className={classes.grid}>
            {evidencia.map(([clave, valor]) => (
              <Dato key={clave} ancho={Array.isArray(valor)} etiqueta={etiquetaEvidencia(clave)}>{valorEvidencia(clave, valor)}</Dato>
            ))}
          </dl>
        )}
        <Autoria
          autor={null}
          accion={t("infracciones.detalle.autoria.detectada", { fecha: formatearFechaHora(infraccion.creado) })}
        />
      </section>

      <section className={classes.section} aria-labelledby="descargo-infraccion">
        <h2 id="descargo-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.descargo")}</h2>
        {infraccion.descargo ? (
          <div className={classes.bloque}>
            {!infraccion.descargo.autor && (
              <p className={classes.meta}>
                {t("infracciones.detalle.presentado", { fecha: formatearFechaDeInstante(infraccion.descargo.presentado) })}
              </p>
            )}
            <p className={classes.cuerpo}>{infraccion.descargo.descripcion}</p>
            {infraccion.descargo.autor && (
              <Autoria
                autor={infraccion.descargo.autor}
                accion={t("infracciones.detalle.autoria.presentado", {
                  fecha: formatearFechaHora(infraccion.descargo.presentado),
                })}
              />
            )}
          </div>
        ) : (
          <Text c="dimmed">{t("infracciones.detalle.sinDescargo")}</Text>
        )}
      </section>

      <section className={classes.section} aria-labelledby="resolucion-infraccion">
        <h2 id="resolucion-infraccion" className={classes.sectionTitle}>{t("infracciones.detalle.resolucion")}</h2>
        {infraccion.resolucion ? (
          <div className={classes.bloque}>
            <div className={classes.cabeceraResolucion}>
              <EstadoInfraccionBadge estado={ESTADO_DECISION[infraccion.resolucion.decision]} />
              {!infraccion.resolucion.autor && (
                <span className={classes.meta}>
                  {t("infracciones.detalle.resuelta", { fecha: formatearFechaDeInstante(infraccion.resolucion.resuelto) })}
                </span>
              )}
            </div>
            <p className={classes.cuerpo}>{infraccion.resolucion.fundamento}</p>
            {infraccion.resolucion.autor && (
              <Autoria
                autor={infraccion.resolucion.autor}
                accion={t("infracciones.detalle.autoria.resuelta", {
                  fecha: formatearFechaHora(infraccion.resolucion.resuelto),
                })}
              />
            )}
          </div>
        ) : (
          <Text c="dimmed">{t("infracciones.detalle.sinResolucion")}</Text>
        )}
      </section>

      <section className={`${classes.section} ${classes.acciones}`}>
        {errorActa && (
          <Alert color="red" variant="light" role="alert">
            {t("infracciones.detalle.actaError")}
          </Alert>
        )}
        <Group gap="sm" justify="flex-end">
          <Button
            leftSection={<IconFileTypePdf size={18} stroke={1.6} />}
            loading={descargando}
            onClick={bajarActa}
          >
            {t("infracciones.detalle.actaBoton")}
          </Button>
          {comoFuncionario ? (
            !infraccion.resolucion && (
              <Tooltip label={t("infracciones.funcionario.resolverNoDisponible")} disabled={estaPorResolver(infraccion)}>
                <span>
                  <Button
                    component={Link}
                    href={`/funcionario/infracciones/${encodeURIComponent(infraccion.id)}/resolucion`}
                    disabled={!estaPorResolver(infraccion)}
                  >
                    {t("infracciones.funcionario.resolverBoton")}
                  </Button>
                </span>
              </Tooltip>
            )
          ) : (
            <Tooltip label={t("infracciones.detalle.descargoNoDisponible")} disabled={infraccion.puedePresentarDescargo}>
              <span>
                <Button
                  component={Link}
                  href={`/infracciones/${encodeURIComponent(infraccion.id)}/descargo`}
                  disabled={!infraccion.puedePresentarDescargo}
                >
                  {t("infracciones.detalle.descargoBoton")}
                </Button>
              </span>
            </Tooltip>
          )}
        </Group>
      </section>
    </article>
  );
}

/** Detalle de una infracción; al abrirla se marca como vista (notificación leída). */
export function DetalleInfraccion({ id, comoFuncionario = false }: { id: string; comoFuncionario?: boolean }) {
  const { data: infraccion, isLoading, error } = useObtenerInfraccionQuery(id);
  const { data: noLeidas } = useListarNotificacionesNoLeidasQuery(undefined, { skip: comoFuncionario });
  const [marcarLeida] = useMarcarNotificacionLeidaMutation();

  const clave = (noLeidas ?? []).filter((n) => n.infraccionId === id).map((n) => n.id).join(",");
  useEffect(() => {
    // solo una vez cargado el detalle
    if (!infraccion || !clave) return;
    clave.split(",").forEach((nid) => void marcarLeida(nid));
  }, [infraccion, clave, marcarLeida]);

  return (
    <Stack mt="md" gap="md">
      <Link href={comoFuncionario ? "/funcionario/infracciones" : "/infracciones"} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("infracciones.detalle.back")}
        </span>
      </Link>
      {isLoading && <Skeleton height={320} radius="md" aria-label={t("infracciones.detalle.loading")} />}
      {error && (
        <Alert color="red" variant="light" role="alert">
          {t(esNoEncontrada(error) ? "infracciones.detalle.notFound" : "infracciones.detalle.error")}
        </Alert>
      )}
      {infraccion && <Contenido infraccion={infraccion} comoFuncionario={comoFuncionario} />}
    </Stack>
  );
}
