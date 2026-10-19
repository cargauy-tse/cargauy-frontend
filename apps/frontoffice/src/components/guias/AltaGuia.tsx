"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Group, Select, Skeleton, Stack, Stepper, Text } from "@mantine/core";
import { useForm } from "@mantine/form";
import { IconAlertTriangle, IconArrowLeft, IconArrowRight, IconCheck } from "@tabler/icons-react";
import { useCrearGuiaMutation, useMisEmpresasQuery } from "../../features/guias/guiasApi";
import type {
  ChoferDisponible,
  ConsultaDisponibilidad,
  DetalleGuia,
  Rubro,
  TipoCarga,
  VehiculoDisponible,
} from "../../features/guias/types";
import { t } from "../../i18n";
import { GuiaIngresada } from "./GuiaIngresada";
import { PasoAsignacion } from "./PasoAsignacion";
import { PasoDatos } from "./PasoDatos";
import { codigoDeError, hoyEnMontevideo, mensajeDeError, type ValoresGuia } from "./formulario";
import classes from "./AltaGuia.module.css";

/**
 * Alta de guías (CU 3.4.1). Con cacheComponents, Next mantiene la página
 * montada al salir: la key la remonta vacía en cada navegación nueva, pero la
 * conserva al volver con atrás/adelante.
 */
export function AltaGuia() {
  const { bfcacheId } = useRouter();
  return <FormularioAltaGuia key={bfcacheId} />;
}

const VALORES_INICIALES: ValoresGuia = {
  empresaId: "",
  rubroCliente: "",
  tipoCarga: "",
  pesoCarga: "",
  fecha: "",
  origen: "",
  origenLatitud: "",
  origenLongitud: "",
  destino: "",
  destinoLatitud: "",
  destinoLongitud: "",
};

function requerido(v: string | number) {
  return String(v).trim() ? null : t("guias.alta.validation.required");
}

/** Sin nombre del lugar ya hay un error en ese campo: no se repite en las coordenadas. */
function coordenada(v: string | number, lugar: string, limite: number, mensaje: string) {
  if (!lugar.trim()) return null;
  if (v === "" || typeof v !== "number" || Number.isNaN(v)) {
    return t("guias.alta.validation.required");
  }
  return Math.abs(v) > limite ? mensaje : null;
}

function FormularioAltaGuia() {
  const empresas = useMisEmpresasQuery();
  // las dadas de baja no ingresan guías (el backend responde EMPRESA_DADA_DE_BAJA)
  const activas = empresas.data?.filter((e) => !e.fechaBaja) ?? [];
  const [paso, setPaso] = useState(0);
  const [consulta, setConsulta] = useState<ConsultaDisponibilidad | null>(null);
  const [vehiculo, setVehiculo] = useState<VehiculoDisponible | null>(null);
  const [chofer, setChofer] = useState<ChoferDisponible | null>(null);
  const [creada, setCreada] = useState<DetalleGuia | null>(null);
  const [crear, { isLoading: guardando, error: errorGuardado, reset: limpiarError }] =
    useCrearGuiaMutation();

  const form = useForm<ValoresGuia>({
    mode: "controlled",
    initialValues: VALORES_INICIALES,
    validate: {
      empresaId: requerido,
      rubroCliente: requerido,
      tipoCarga: requerido,
      pesoCarga: (v) => {
        if (v === "") return t("guias.alta.validation.required");
        return typeof v === "number" && v > 0 ? null : t("guias.alta.validation.pesoPositive");
      },
      fecha: (v) => {
        if (!v) return t("guias.alta.validation.required");
        // fechas ISO: la comparación de strings respeta el orden
        return v < hoyEnMontevideo() ? t("guias.alta.validation.fechaPasada") : null;
      },
      origen: requerido,
      destino: requerido,
      origenLatitud: (v, valores) =>
        coordenada(v, valores.origen, 90, t("guias.alta.validation.latitud")),
      origenLongitud: (v, valores) =>
        coordenada(v, valores.origen, 180, t("guias.alta.validation.longitud")),
      destinoLatitud: (v, valores) =>
        coordenada(v, valores.destino, 90, t("guias.alta.validation.latitud")),
      destinoLongitud: (v, valores) => {
        const error = coordenada(v, valores.destino, 180, t("guias.alta.validation.longitud"));
        if (error || !valores.destino.trim()) return error;
        const mismoLugar =
          valores.origenLatitud === valores.destinoLatitud &&
          valores.origenLongitud === valores.destinoLongitud;
        return mismoLugar ? t("guias.alta.validation.mismoLugar") : null;
      },
    },
  });

  // con una sola empresa no hay nada que elegir
  useEffect(() => {
    if (activas.length === 1 && !form.values.empresaId) {
      form.setFieldValue("empresaId", activas[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresas.data]);

  const continuar = () => {
    if (form.validate().hasErrors) return;
    const { empresaId, fecha, pesoCarga } = form.getValues();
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

  const volverADatos = (campo?: keyof ValoresGuia) => {
    setPaso(0);
    if (campo) {
      // espera a que se monte el paso 1
      requestAnimationFrame(() => document.getElementById(`guia-${campo}`)?.focus());
    }
  };

  const ingresar = async () => {
    const v = form.getValues();
    // el paso 1 ya validó que no haya campos vacíos
    const res = await crear({
      empresaId: v.empresaId,
      rubroCliente: v.rubroCliente as Rubro,
      tipoCarga: v.tipoCarga as TipoCarga,
      pesoCarga: Number(v.pesoCarga),
      fecha: v.fecha,
      origen: v.origen.trim(),
      destino: v.destino.trim(),
      ubicacionOrigen: { latitud: Number(v.origenLatitud), longitud: Number(v.origenLongitud) },
      ubicacionDestino: { latitud: Number(v.destinoLatitud), longitud: Number(v.destinoLongitud) },
      vehiculoId: vehiculo?.id ?? null,
      choferId: chofer?.id ?? null,
    });
    if ("data" in res && res.data) {
      setCreada(res.data);
      setPaso(2);
    }
  };

  const otraGuia = () => {
    form.reset();
    if (activas.length === 1) form.setFieldValue("empresaId", activas[0].id);
    setConsulta(null);
    setVehiculo(null);
    setChofer(null);
    setCreada(null);
    limpiarError();
    setPaso(0);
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

  if (paso === 2 && creada) {
    return <GuiaIngresada guia={creada} vehiculo={vehiculo} chofer={chofer} onOtra={otraGuia} />;
  }

  const empresa = activas.find((e) => e.id === form.values.empresaId);
  const codigoError = codigoDeError(errorGuardado);

  return (
    <Stack gap="lg">
      {activas.length > 1 && (
        <Select
          id="guia-empresaId"
          className={classes.empresa}
          size="md"
          label={t("guias.alta.company")}
          placeholder={t("guias.alta.companyPlaceholder")}
          data={activas.map((e) => ({ value: e.id, label: `${e.nombre} (N.º ${e.numero})` }))}
          allowDeselect={false}
          disabled={paso > 0}
          {...form.getInputProps("empresaId")}
        />
      )}

      <Stepper
        active={paso}
        onStepClick={(i) => i === 0 && volverADatos()}
        allowNextStepsSelect={false}
        className={classes.stepper}
      >
        <Stepper.Step
          label={t("guias.alta.steps.data.label")}
          description={t("guias.alta.steps.data.description")}
        >
          <PasoDatos form={form} />
          <Group justify="flex-end" mt="xl">
            <Button size="md" rightSection={<IconArrowRight size={18} />} onClick={continuar}>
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
              valores={form.values}
              empresa={activas.length > 1 ? empresa : undefined}
              vehiculo={vehiculo}
              chofer={chofer}
              onVehiculo={setVehiculo}
              onChofer={setChofer}
              onCambiarFecha={() => volverADatos("fecha")}
              onEditar={() => volverADatos()}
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
              onClick={() => volverADatos()}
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
