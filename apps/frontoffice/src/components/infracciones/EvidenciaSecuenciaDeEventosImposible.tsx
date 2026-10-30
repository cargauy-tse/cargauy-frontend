"use client";

import Link from "next/link";
import { Anchor, Stack, Text } from "@mantine/core";
import type { EvidenciaSecuenciaDeEventosImposible as Evidencia } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { formatearFechaDeInstante } from "../guias/formulario";
import { kg, movimientos, TablaEventosCarga } from "./TablaEventosCarga";
import classes from "./DetalleInfraccion.module.css";

/**
 * Evidencia de SECUENCIA_DE_EVENTOS_IMPOSIBLE: un resumen del viaje y, por cada descarga mayor a la carga que
 * llevaba el vehículo, la explicación y las cargas y descargas que la forman.
 */
export function EvidenciaSecuenciaDeEventosImposible({
  evidencia,
  comoFuncionario,
}: {
  evidencia: Partial<Evidencia> & { guiaId: string; matricula: string; inicioViaje: string };
  comoFuncionario: boolean;
}) {
  const inconsistencias = evidencia.inconsistencias ?? [];
  const varias = inconsistencias.length > 1;
  const rutaGuia = `${comoFuncionario ? "/funcionario/guias" : "/guias"}/${encodeURIComponent(evidencia.guiaId)}`;
  // "{guia}" queda sin reemplazar para poner el link en su lugar
  const [antes, despues] = t("infracciones.detalle.secuenciaImposible.resumen", {
    fecha: formatearFechaDeInstante(evidencia.inicioViaje),
    matricula: evidencia.matricula,
  }).split("{guia}");

  return (
    <>
      <Text className={classes.resumen}>
        {antes}
        <Anchor component={Link} href={rutaGuia} inherit fw={600}>
          {t("infracciones.detalle.secuenciaImposible.guia")}
        </Anchor>
        {despues}
        {inconsistencias.length > 0 && (
          <>
            {" "}
            {inconsistencias.length === 1
              ? t("infracciones.detalle.secuenciaImposible.una")
              : t("infracciones.detalle.secuenciaImposible.cantidad", { cantidad: inconsistencias.length })}
          </>
        )}
      </Text>
      <Stack gap="lg">
        {inconsistencias.map((inc, i) => {
          const numero = i + 1;
          // cada inconsistencia arranca vacía: el backend sigue como si se hubiera descargado todo
          const lista = movimientos(inc.eventos ?? []);
          const ultima = lista.at(-1);
          return (
            <section key={i} aria-labelledby={varias ? `inconsistencia-${numero}` : undefined}>
              {/* con una sola no hace falta numerarla */}
              {varias && (
                <Text id={`inconsistencia-${numero}`} fw={600} mb={4}>
                  {t("infracciones.detalle.secuenciaImposible.titulo", { numero })}
                </Text>
              )}
              <Text className={classes.resumen}>
                {inc.pesoDescargado != null &&
                  inc.cargaAntes != null &&
                  t("infracciones.detalle.secuenciaImposible.detalle", {
                    descargado: kg(inc.pesoDescargado),
                    cargaAntes: kg(inc.cargaAntes),
                    diferencia: kg(inc.pesoDescargado - inc.cargaAntes),
                  })}
                {lista.length > 0 && (
                  <>
                    {" "}
                    {t("infracciones.detalle.secuenciaImposible.eventos", {
                      desde: t(
                        i === 0
                          ? "infracciones.detalle.secuenciaImposible.desdeInicio"
                          : "infracciones.detalle.secuenciaImposible.desdeAnterior",
                      ),
                    })}
                  </>
                )}
              </Text>
              {lista.length > 0 && (
                <TablaEventosCarga
                  movimientos={lista}
                  // en rojo la descarga que deja la carga en negativo
                  resaltar={(m) => m === ultima && m.acumulada < 0}
                  label={
                    varias
                      ? t("infracciones.detalle.secuenciaImposible.listaLabel", { numero })
                      : t("infracciones.detalle.secuenciaImposible.listaLabelUna")
                  }
                />
              )}
              {i < inconsistencias.length - 1 && (
                <Text size="sm" c="dimmed" mt="xs">
                  {t("infracciones.detalle.secuenciaImposible.reinicio")}
                </Text>
              )}
            </section>
          );
        })}
      </Stack>
    </>
  );
}
