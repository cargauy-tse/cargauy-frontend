"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Skeleton, Stack, Textarea, Title } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { useObtenerInfraccionQuery, usePresentarDescargoMutation } from "../../features/infracciones/infraccionesApi";
import { t } from "../../i18n";
import { esNoEncontrada } from "../guias/formulario";
import { EstadoInfraccionBadge } from "./EstadoInfraccionBadge";
import classes from "./DetalleInfraccion.module.css";

/** Formulario del descargo de una infracción; al enviarlo vuelve al detalle. */
export function DescargoInfraccion({ id }: { id: string }) {
  const router = useRouter();
  const rutaDetalle = `/infracciones/${encodeURIComponent(id)}`;
  const { data: infraccion, isLoading, error } = useObtenerInfraccionQuery(id);
  const [presentar, { isLoading: enviando, isError }] = usePresentarDescargoMutation();
  const [descripcion, setDescripcion] = useState("");

  return (
    <Stack mt="md" gap="md">
      <Link href={rutaDetalle} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("infracciones.detalle.descargoForm.volver")}
        </span>
      </Link>
      {isLoading && <Skeleton height={280} radius="md" aria-label={t("infracciones.detalle.loading")} />}
      {error && (
        <Alert color="red" variant="light" role="alert">
          {t(esNoEncontrada(error) ? "infracciones.detalle.notFound" : "infracciones.detalle.error")}
        </Alert>
      )}
      {infraccion && !infraccion.puedePresentarDescargo && (
        <Alert color="yellow" variant="light" role="alert">
          {t("infracciones.detalle.descargoForm.noDisponible")}
        </Alert>
      )}
      {infraccion?.puedePresentarDescargo && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Title order={2} size="h2" className={classes.titulo}>
              {t("infracciones.detalle.descargoForm.titulo")}
            </Title>
            <EstadoInfraccionBadge estado={infraccion.estado} size="lg" />
          </header>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void presentar({ id, descripcion: descripcion.trim() })
                .unwrap()
                .then(() => router.push(rutaDetalle))
                .catch(() => undefined);
            }}
          >
            <section className={classes.section} aria-labelledby="descargo-seccion">
              <h2 id="descargo-seccion" className={classes.sectionTitle}>
                {t("infracciones.detalle.descargoForm.seccion")}
              </h2>
              <Stack>
                <Textarea
                  label={t("infracciones.detalle.descargoForm.descripcion")}
                  placeholder={t("infracciones.detalle.descargoForm.placeholder")}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.currentTarget.value)}
                  maxLength={5000}
                  minRows={6}
                  autosize
                  required
                />
                {isError && (
                  <Alert color="red" variant="light" role="alert">
                    {t("infracciones.detalle.descargoForm.error")}
                  </Alert>
                )}
              </Stack>
            </section>
            <section className={`${classes.section} ${classes.pie}`}>
              <Button type="submit" loading={enviando} disabled={!descripcion.trim()}>
                {t("infracciones.detalle.descargoForm.enviar")}
              </Button>
            </section>
          </form>
        </article>
      )}
    </Stack>
  );
}
