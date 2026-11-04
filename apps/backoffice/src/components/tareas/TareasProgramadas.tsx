"use client";

import type { ReactNode } from "react";
import {
  Alert,
  Box,
  Button,
  Group,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  IconAlertTriangle,
  IconClock,
  IconPlayerPlay,
  IconRoute,
  IconScale,
  type Icon,
} from "@tabler/icons-react";
import {
  useEjecutarAuditoriaPesajeMutation,
  useEjecutarAuditoriaTrackingMutation,
} from "../../features/tareas/tareasApi";
import type {
  ResultadoAuditoriaPesaje,
  ResultadoAuditoriaTracking,
} from "../../features/tareas/types";
import type { ErrorApi } from "../../features/auth/types";
import { t, type I18nKey } from "../../i18n";
import classes from "./TareasProgramadas.module.css";

type Tarea = "tracking" | "pesaje";

function mensajeDeError(error: unknown): string {
  const data = (error as { data?: Partial<ErrorApi> } | undefined)?.data;
  if (data?.codigo === "TAREA_EN_EJECUCION" || data?.codigo === "BALANZAS_NO_DISPONIBLE") {
    return t(`tareas.errors.${data.codigo}`);
  }
  return data?.mensaje ?? t("tareas.errorGeneric");
}

function formatearInstante(iso: string): string {
  const fecha = new Date(iso);
  return Number.isNaN(fecha.getTime())
    ? iso
    : fecha.toLocaleString("es-UY", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
}

// Fecha sin hora (YYYY-MM-DD): se formatea a mano para no correrla de día por la zona horaria
function formatearDia(fecha: string): string {
  const [anio, mes, dia] = fecha.split("-");
  return anio && mes && dia ? `${dia}/${mes}/${anio}` : fecha;
}

type Indicador = { clave: string; valor: number; destacado?: boolean };

function Resultado({
  tarea,
  desde,
  hasta,
  indicadores,
  children,
}: {
  tarea: Tarea;
  desde: string;
  hasta: string;
  indicadores: Indicador[];
  children?: ReactNode;
}) {
  return (
    <Box className={classes.result} aria-live="polite">
      <Text fw={600} size="sm" mb={4}>
        {t("tareas.lastRunTitle")}
      </Text>
      <Text size="sm" c="dimmed" mb="md">
        {t("tareas.window")}: {t("tareas.windowRange", { desde, hasta })}
      </Text>
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="sm">
        {indicadores.map(({ clave, valor, destacado }) => (
          <Box key={clave} className={classes.stat}>
            <Text
              className={classes.statValue}
              c={destacado && valor > 0 ? "primary.7" : undefined}
            >
              {valor.toLocaleString("es-UY")}
            </Text>
            <Text size="xs" c="dimmed">
              {t(`tareas.jobs.${tarea}.results.${clave}` as I18nKey)}
            </Text>
          </Box>
        ))}
      </SimpleGrid>
      {children}
    </Box>
  );
}

function ResultadoTracking({ r }: { r: ResultadoAuditoriaTracking }) {
  return (
    <Resultado
      tarea="tracking"
      desde={formatearInstante(r.desde)}
      hasta={formatearInstante(r.hasta)}
      indicadores={[
        { clave: "matriculasConActividad", valor: r.matriculasConActividad },
        { clave: "viajesSinGuia", valor: r.viajesSinGuia, destacado: true },
        { clave: "sinHabilitacionVigente", valor: r.sinHabilitacionVigente, destacado: true },
        { clave: "matriculasNoIdentificadas", valor: r.matriculasNoIdentificadas },
      ]}
    />
  );
}

function ResultadoPesaje({ r }: { r: ResultadoAuditoriaPesaje }) {
  return (
    <Resultado
      tarea="pesaje"
      desde={formatearDia(r.desde)}
      hasta={formatearDia(r.hasta)}
      indicadores={[
        { clave: "pesajes", valor: r.pesajes },
        { clave: "sinVehiculo", valor: r.sinVehiculo },
        { clave: "excesos", valor: r.excesos, destacado: true },
        { clave: "errores", valor: r.errores },
      ]}
    >
      {r.errores > 0 && (
        <Alert
          mt="md"
          color="yellow"
          icon={<IconAlertTriangle />}
          title={t("tareas.jobs.pesaje.errorsTitle")}
        >
          {t("tareas.jobs.pesaje.errors", { cantidad: r.errores })}
        </Alert>
      )}
      {r.nodosSinRespuesta?.length > 0 && (
        <Alert
          mt="md"
          color="yellow"
          icon={<IconAlertTriangle />}
          title={t("tareas.jobs.pesaje.missingNodesTitle")}
        >
          {t("tareas.jobs.pesaje.missingNodes", { nodos: r.nodosSinRespuesta.join(", ") })}
        </Alert>
      )}
    </Resultado>
  );
}

type TarjetaTareaProps = {
  tarea: Tarea;
  icon: Icon;
  hora: string;
  ejecutar: () => void;
  ejecutando: boolean;
  error: unknown;
  resultado: ReactNode;
};

function TarjetaTarea({
  tarea,
  icon: TareaIcon,
  hora,
  ejecutar,
  ejecutando,
  error,
  resultado,
}: TarjetaTareaProps) {
  const [confirmando, { open: pedirConfirmacion, close: cancelar }] = useDisclosure(false);
  const titulo = t(`tareas.jobs.${tarea}.title`);

  const confirmar = () => {
    cancelar();
    ejecutar();
  };

  return (
    <Paper withBorder p="xl" radius="md" className={classes.card}>
      <Group justify="space-between" align="flex-start" gap="lg">
        <Group gap="md" wrap="nowrap" align="flex-start" className={classes.header}>
          <Box className={classes.sectionIcon} aria-hidden>
            <TareaIcon size={24} />
          </Box>
          <Box>
            <Title order={2} size="h4">
              {titulo}
            </Title>
            <Text size="sm" c="dimmed" maw="62ch">
              {t(`tareas.jobs.${tarea}.description`)}
            </Text>
            <Group gap={6} mt="xs" c="dimmed">
              <IconClock size={16} aria-hidden />
              <Text size="sm">{t("tareas.schedule", { hora })}</Text>
            </Group>
          </Box>
        </Group>
        <Button
          leftSection={<IconPlayerPlay size={18} />}
          onClick={pedirConfirmacion}
          loading={ejecutando}
        >
          {t("tareas.run")}
        </Button>
      </Group>

      {ejecutando && (
        <Text size="sm" c="dimmed" mt="lg" aria-live="polite">
          {t("tareas.running")}
        </Text>
      )}
      {!ejecutando && error != null && (
        <Alert
          mt="lg"
          color="red"
          icon={<IconAlertTriangle />}
          title={t("tareas.errorTitle")}
          role="alert"
        >
          {mensajeDeError(error)}
        </Alert>
      )}
      {!ejecutando && resultado}

      <Modal
        opened={confirmando}
        onClose={cancelar}
        title={t("tareas.confirm.title", { tarea: titulo.toLowerCase() })}
        centered
      >
        <Text size="sm">{t("tareas.confirm.body")}</Text>
        <Group justify="flex-end" mt="xl">
          <Button variant="default" onClick={cancelar}>
            {t("tareas.confirm.cancel")}
          </Button>
          <Button onClick={confirmar}>{t("tareas.confirm.accept")}</Button>
        </Group>
      </Modal>
    </Paper>
  );
}

export function TareasProgramadas() {
  // fixedCacheKey: la corrida sigue en el store aunque el admin cambie de página
  const [ejecutarTracking, tracking] = useEjecutarAuditoriaTrackingMutation({
    fixedCacheKey: "auditoria-tracking",
  });
  const [ejecutarPesaje, pesaje] = useEjecutarAuditoriaPesajeMutation({
    fixedCacheKey: "auditoria-pesaje",
  });

  return (
    <Stack gap="lg">
      <TarjetaTarea
        tarea="tracking"
        icon={IconRoute}
        hora="02:00"
        ejecutar={() => ejecutarTracking()}
        ejecutando={tracking.isLoading}
        error={tracking.error}
        resultado={tracking.data && <ResultadoTracking r={tracking.data} />}
      />
      <TarjetaTarea
        tarea="pesaje"
        icon={IconScale}
        hora="03:00"
        ejecutar={() => ejecutarPesaje()}
        ejecutando={pesaje.isLoading}
        error={pesaje.error}
        resultado={pesaje.data && <ResultadoPesaje r={pesaje.data} />}
      />
    </Stack>
  );
}
