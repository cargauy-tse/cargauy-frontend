"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Alert, Button, Radio, Skeleton, Stack, Textarea, Title } from "@mantine/core";
import { IconArrowLeft } from "@tabler/icons-react";
import { useObtenerInfraccionQuery, useResolverInfraccionMutation } from "../../features/infracciones/infraccionesApi";
import { estaPorResolver } from "../../features/infracciones/types";
import { t } from "../../i18n";
import { esNoEncontrada } from "../guias/formulario";
import { EstadoInfraccionBadge } from "./EstadoInfraccionBadge";
import classes from "./DetalleInfraccion.module.css";

/** Formulario de resolución de una infracción; al enviarlo vuelve al detalle. */
export function ResolucionInfraccion({ id }: { id: string }) {
  const router = useRouter();
  const rutaDetalle = `/funcionario/infracciones/${encodeURIComponent(id)}`;
  const { data: infraccion, isLoading, error } = useObtenerInfraccionQuery(id);
  const [resolver, { isLoading: enviando, isError }] = useResolverInfraccionMutation();
  const [decision, setDecision] = useState<"CONFIRMAR" | "DESESTIMAR" | null>(null);
  const [fundamento, setFundamento] = useState("");

  const puedeResolver = infraccion ? estaPorResolver(infraccion) : false;

  return (
    <Stack mt="md" gap="md">
      <Link href={rutaDetalle} className={classes.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("infracciones.funcionario.resolverForm.volver")}
        </span>
      </Link>
      {isLoading && <Skeleton height={280} radius="md" aria-label={t("infracciones.detalle.loading")} />}
      {error && (
        <Alert color="red" variant="light" role="alert">
          {t(esNoEncontrada(error) ? "infracciones.detalle.notFound" : "infracciones.detalle.error")}
        </Alert>
      )}
      {infraccion && !puedeResolver && (
        <Alert color="yellow" variant="light" role="alert">
          {t("infracciones.funcionario.resolverForm.noDisponible")}
        </Alert>
      )}
      {infraccion && puedeResolver && (
        <article className={classes.card}>
          <header className={classes.hero}>
            <Title order={2} size="h2" className={classes.titulo}>
              {t("infracciones.funcionario.resolverForm.titulo")}
            </Title>
            <EstadoInfraccionBadge estado={infraccion.estado} size="lg" />
          </header>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!decision) return;
              void resolver({ id, decision, fundamento: fundamento.trim() })
                .unwrap()
                .then(() => router.push(rutaDetalle))
                .catch(() => undefined);
            }}
          >
            <section className={classes.section} aria-labelledby="resolucion-seccion">
              <h2 id="resolucion-seccion" className={classes.sectionTitle}>
                {t("infracciones.funcionario.resolverForm.seccion")}
              </h2>
              <Stack>
                <Radio.Group
                  label={t("infracciones.funcionario.resolverForm.decision")}
                  value={decision}
                  onChange={(v) => setDecision(v as "CONFIRMAR" | "DESESTIMAR")}
                  required
                >
                  <Stack gap="xs" mt="xs">
                    <Radio value="CONFIRMAR" label={t("infracciones.funcionario.resolverForm.confirmar")} />
                    <Radio value="DESESTIMAR" label={t("infracciones.funcionario.resolverForm.desestimar")} />
                  </Stack>
                </Radio.Group>
                <Textarea
                  label={t("infracciones.funcionario.resolverForm.fundamento")}
                  placeholder={t("infracciones.funcionario.resolverForm.placeholder")}
                  value={fundamento}
                  onChange={(e) => setFundamento(e.currentTarget.value)}
                  maxLength={5000}
                  minRows={6}
                  autosize
                  required
                />
                {isError && (
                  <Alert color="red" variant="light" role="alert">
                    {t("infracciones.funcionario.resolverForm.error")}
                  </Alert>
                )}
              </Stack>
            </section>
            <section className={`${classes.section} ${classes.pie}`}>
              <Button type="submit" loading={enviando} disabled={!decision || !fundamento.trim()}>
                {t("infracciones.funcionario.resolverForm.enviar")}
              </Button>
            </section>
          </form>
        </article>
      )}
    </Stack>
  );
}
