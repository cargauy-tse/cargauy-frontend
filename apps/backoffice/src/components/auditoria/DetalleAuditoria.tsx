"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Alert, Badge, Button, Group, Skeleton, Stack, Text, Title } from "@mantine/core";
import {
  IconArrowLeft,
  IconArrowRight,
  IconBuilding,
  IconCalendar,
  IconCar,
  IconExternalLink,
  IconFingerprint,
  IconFlag,
  IconLock,
  IconUser,
} from "@tabler/icons-react";
import { BadgeAccion } from "./BadgeAccion";
import { useObtenerAuditoriaQuery } from "../../features/auditoria/auditoriaApi";
import { etiquetaAccion, etiquetaEstado, etiquetaTipo, formatearMomento } from "../../features/auditoria/formato";
import { t } from "../../i18n";
import classes from "./DetalleAuditoria.module.css";

function Dato({ icono, etiqueta, valor }: { icono: ReactNode; etiqueta: string; valor?: ReactNode }) {
  return (
    <div className={classes.item}>
      <dt>
        {icono}
        {etiqueta}
      </dt>
      <dd>{valor ?? <span className={classes.vacio}>{t("auditoria.detail.notAvailable")}</span>}</dd>
    </div>
  );
}

export function DetalleAuditoria({ id }: { id: string }) {
  const { data: registro, isLoading, isError, error } = useObtenerAuditoriaQuery(id);
  const noEncontrado = isError && "status" in error && error.status === 404;
  const recurrente = registro?.infraccionRecurrenteId != null;
  const huboTransicion = registro?.estadoAnterior != null || registro?.estadoNuevo != null;

  return (
    <Stack gap="md" mt="md">
      <Link href="/auditoria/infracciones" className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("auditoria.detail.back")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          {noEncontrado ? t("auditoria.detail.notFound") : t("auditoria.detail.error")}
        </Alert>
      )}

      {isLoading && <Skeleton height={420} radius="md" />}

      {registro && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <div className={classes.heroInfo}>
              <Title order={2} size="h2" className={classes.titulo}>
                {etiquetaAccion(registro.accion)}
              </Title>
              <Group gap="xs" mt={6}>
                <BadgeAccion accion={registro.accion} />
                <Text size="sm" c="dimmed">
                  {formatearMomento(registro.timestamp)}
                </Text>
              </Group>
            </div>
          </header>

          <section className={classes.section} aria-labelledby="registro">
            <h2 id="registro" className={classes.sectionTitle}>
              {t("auditoria.detail.record")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconCalendar size={16} />}
                etiqueta={t("auditoria.detail.date")}
                valor={formatearMomento(registro.timestamp)}
              />
              <Dato
                icono={<IconUser size={16} />}
                etiqueta={t("auditoria.detail.user")}
                valor={
                  registro.usuarioNombre ?? (
                    <Text span c="dimmed" fs="italic" fw={400}>
                      {t("auditoria.system")}
                    </Text>
                  )
                }
              />
              <Dato
                icono={<IconFlag size={16} />}
                etiqueta={t("auditoria.detail.previousState")}
                valor={huboTransicion ? (etiquetaEstado(registro.estadoAnterior) ?? "-") : undefined}
              />
              <Dato
                icono={<IconArrowRight size={16} />}
                etiqueta={t("auditoria.detail.newState")}
                valor={
                  huboTransicion ? (
                    (etiquetaEstado(registro.estadoNuevo) ?? "-")
                  ) : (
                    <span className={classes.vacio}>{t("auditoria.detail.noTransition")}</span>
                  )
                }
              />
            </dl>
          </section>

          <section className={classes.section} aria-labelledby="caso">
            <h2 id="caso" className={classes.sectionTitle}>
              {t("auditoria.detail.case")}
            </h2>
            <dl className={classes.grid}>
              <Dato
                icono={<IconFlag size={16} />}
                etiqueta={t("auditoria.detail.caseKind")}
                valor={
                  recurrente ? t("auditoria.detail.recurringInfraction") : t("auditoria.detail.infraction")
                }
              />
              <Dato
                icono={<IconFlag size={16} />}
                etiqueta={t("auditoria.detail.infractionType")}
                valor={etiquetaTipo(registro.tipo)}
              />
              {!recurrente && (
                <Dato
                  icono={<IconFlag size={16} />}
                  etiqueta={t("auditoria.detail.currentState")}
                  valor={
                    registro.estadoInfraccion ? (
                      <Badge variant="light" color="gray" radius="sm">
                        {etiquetaEstado(registro.estadoInfraccion)}
                      </Badge>
                    ) : undefined
                  }
                />
              )}
              <Dato
                icono={<IconBuilding size={16} />}
                etiqueta={t("auditoria.detail.company")}
                valor={registro.empresaNombre ?? undefined}
              />
              {!recurrente && (
                <Dato
                  icono={<IconCar size={16} />}
                  etiqueta={t("auditoria.detail.plate")}
                  valor={registro.matricula ?? undefined}
                />
              )}
              <Dato
                icono={<IconFingerprint size={16} />}
                etiqueta={t("auditoria.detail.caseId")}
                valor={
                  <span className={classes.id}>{registro.infraccionId ?? registro.infraccionRecurrenteId}</span>
                }
              />
            </dl>
          </section>

          <section className={classes.section}>
            <Group justify="space-between" gap="sm">
              <Group gap={6} c="dimmed">
                <IconLock size={14} />
                <Text size="xs" c="dimmed">
                  {t("auditoria.detail.readOnly")}
                </Text>
              </Group>
              {registro.infraccionId && (
                <Button
                  component={Link}
                  href={`/infracciones/${encodeURIComponent(registro.infraccionId)}?auditoria=${encodeURIComponent(registro.id)}`}
                  leftSection={<IconExternalLink size={18} stroke={1.6} />}
                  ml="auto"
                >
                  {t("auditoria.detail.viewInfraction")}
                </Button>
              )}
            </Group>
          </section>
        </article>
      )}
    </Stack>
  );
}
