"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Group, Skeleton, Stack, Stepper, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconAlertTriangle, IconArrowLeft, IconArrowRight, IconCheck } from "@tabler/icons-react";
import { useEmpresaActiva } from "../../features/empresas/useEmpresaActiva";
import { useCrearGuiaMutation } from "../../features/guias/guiasApi";
import type {
  ChoferDisponible,
  ConsultaDisponibilidad,
  VehiculoDisponible,
} from "../../features/guias/types";
import { t } from "../../i18n";
import { PasoAsignacion } from "./PasoAsignacion";
import { PasoDatos } from "./PasoDatos";
import { PasoRecorrido } from "./PasoRecorrido";
import {
  CAMPOS_DATOS_VIAJE,
  CAMPOS_RECORRIDO,
  VALIDACION_GUIA,
  VALORES_INICIALES,
  codigoDeError,
  cuerpoGuia,
  mensajeDeError,
  type ValoresGuia,
} from "./formulario";
import classes from "./AltaGuia.module.css";

export function AltaGuia() {
  const { bfcacheId } = useRouter();
  const { empresa } = useEmpresaActiva();
  return <FormularioAltaGuia key={`${bfcacheId}:${empresa?.id ?? ""}`} />;
}

function FormularioAltaGuia() {
  const router = useRouter();
  const { consulta: empresas, activas, empresa } = useEmpresaActiva();
  const empresaId = empresa?.id ?? "";
  const [paso, setPaso] = useState(0);
  const [consulta, setConsulta] = useState<ConsultaDisponibilidad | null>(null);
  const [vehiculo, setVehiculo] = useState<VehiculoDisponible | null>(null);
  const [chofer, setChofer] = useState<ChoferDisponible | null>(null);
  const [crear, { isLoading: guardando, error: errorGuardado, reset: limpiarError }] =
    useCrearGuiaMutation();

  const form = useForm<ValoresGuia>({
    mode: "controlled",
    initialValues: VALORES_INICIALES,
    validate: VALIDACION_GUIA,
  });

  const continuar = () => {
    // el recorrido se valida en su propio paso
    const invalidos = CAMPOS_DATOS_VIAJE.filter((campo) => form.validateField(campo).hasError);
    if (invalidos.length) return;
    const { fecha, pesoCarga } = form.getValues();
    const nueva = { empresaId, fecha, pesoCarga: Number(pesoCarga) };
    const cambio =
      !consulta ||
      consulta.empresaId !== nueva.empresaId ||
      consulta.fecha !== nueva.fecha ||
      consulta.pesoCarga !== nueva.pesoCarga;
    if (cambio) {
      // lo elegido antes puede no servir para la nueva fecha o peso
      setVehiculo(null);
      setChofer(null);
      setConsulta(nueva);
    }
    limpiarError();
    setPaso(1);
  };

  const continuarARecorrido = () => {
    const invalidos = CAMPOS_RECORRIDO.filter(
      (campo) => form.validateField(campo).hasError,
    );
    if (invalidos.length) return;
    limpiarError();
    setPaso(2);
  };

  const volverADatos = (campo?: keyof ValoresGuia) => {
    setPaso(0);
    if (campo) {
      // espera a que se monte el paso 1
      requestAnimationFrame(() => document.getElementById(`guia-${campo}`)?.focus());
    }
  };

  const ingresar = async () => {
    const res = await crear({
      empresaId,
      ...cuerpoGuia(form.getValues(), vehiculo?.id ?? null, chofer?.id ?? null),
    });
    if ("data" in res && res.data) {
      router.push(`/guias/${encodeURIComponent(res.data.id)}`);
    }
  };

  if (empresas.isLoading) {
    return (
      <Stack gap="lg" mt="xl" aria-busy="true" aria-label={t("guias.alta.loadingCompanies")}>
        <Skeleton height={48} radius="md" />
        <Skeleton height={260} radius="md" />
      </Stack>
    );
  }

  if (empresas.isError) {
    return (
      <Alert color="red" icon={<IconAlertTriangle />} title={t("guias.alta.saveErrorTitle")} role="alert" mt="xl">
        <Stack gap="sm" align="flex-start">
          <Text size="sm">{mensajeDeError(empresas.error)}</Text>
          <Button variant="light" color="red" onClick={() => empresas.refetch()}>
            {t("guias.alta.assignment.retry")}
          </Button>
        </Stack>
      </Alert>
    );
  }

  if (!empresas.data?.length) {
    return (
      <Alert color="yellow" icon={<IconAlertTriangle />} title={t("guias.alta.noCompaniesTitle")} mt="xl">
        {t("guias.alta.noCompanies")}
      </Alert>
    );
  }

  if (!activas.length) {
    return (
      <Alert color="yellow" icon={<IconAlertTriangle />} title={t("guias.alta.noActiveCompaniesTitle")} mt="xl">
        {t("guias.alta.noActiveCompanies")}
      </Alert>
    );
  }

  const codigoError = codigoDeError(errorGuardado);

  return (
    <Stack gap="lg">
      <Stepper
        active={paso}
        onStepClick={(i) => (i === 0 ? volverADatos() : i === 1 && setPaso(1))}
        allowNextStepsSelect={false}
        className={classes.stepper}
      >
        <Stepper.Step
          label={t("guias.alta.steps.trip.label")}
          description={t("guias.alta.steps.trip.description")}
        >
          <PasoDatos form={form} />
          <Group justify="flex-end" mt="xl">
            <Button size="md" rightSection={<IconArrowRight size={18} />} onClick={continuar}>
              {t("guias.alta.next")}
            </Button>
          </Group>
        </Stepper.Step>

        <Stepper.Step
          label={t("guias.alta.steps.route.label")}
          description={t("guias.alta.steps.route.description")}
        >
          <PasoRecorrido form={form} />
          <Group justify="space-between" mt="xl">
            <Button
              variant="default"
              size="md"
              leftSection={<IconArrowLeft size={18} />}
              onClick={() => volverADatos()}
            >
              {t("guias.alta.back")}
            </Button>
            <Button size="md" rightSection={<IconArrowRight size={18} />} onClick={continuarARecorrido}>
              {t("guias.alta.next")}
            </Button>
          </Group>
        </Stepper.Step>

        <Stepper.Step
          label={t("guias.alta.steps.assignment.label")}
          description={t("guias.alta.steps.assignment.description")}
        >
          {consulta && (
            <PasoAsignacion
              consulta={consulta}
              vehiculo={vehiculo}
              chofer={chofer}
              onVehiculo={setVehiculo}
              onChofer={setChofer}
              onCambiarFecha={() => volverADatos("fecha")}
              errorGuardado={codigoError}
            />
          )}

          {errorGuardado && (
            <Alert
              color="red"
              icon={<IconAlertTriangle />}
              title={t("guias.alta.saveErrorTitle")}
              role="alert"
              mt="lg"
            >
              {mensajeDeError(errorGuardado)}
            </Alert>
          )}

          <Group justify="space-between" mt="xl">
            <Button
              variant="default"
              size="md"
              leftSection={<IconArrowLeft size={18} />}
              onClick={() => setPaso(1)}
            >
              {t("guias.alta.back")}
            </Button>
            <Button size="md" leftSection={<IconCheck size={18} />} loading={guardando} onClick={ingresar}>
              {t("guias.alta.submit")}
            </Button>
          </Group>
        </Stepper.Step>
      </Stepper>
    </Stack>
  );
}
