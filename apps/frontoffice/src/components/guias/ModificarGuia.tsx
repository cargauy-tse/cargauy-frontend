"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  Button,
  Group,
  Skeleton,
  Stack,
  Stepper,
  Text,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconDeviceFloppy,
  IconLock,
  IconX,
} from "@tabler/icons-react";
import {
  useModificarGuiaMutation,
  useObtenerGuiaQuery,
} from "../../features/guias/guiasApi";
import type {
  ChoferDisponible,
  ConsultaDisponibilidad,
  DetalleGuia,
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
  codigoDeError,
  cuerpoGuia,
  esModificable,
  esNoEncontrada,
  mensajeDeError,
  nombreChofer,
  valoresDeGuia,
  type ValoresGuia,
} from "./formulario";
import classes from "./AltaGuia.module.css";
import detalle from "./DetalleGuia.module.css";

/**
 * Modificación de una guía antes del viaje, con los mismos tres pasos que el
 * alta. El backend reemplaza todos los datos y vuelve a validar el vehículo y
 * el chofer contra la nueva fecha y peso.
 */
export function ModificarGuia({ id }: { id: string }) {
  const rutaDetalle = `/guias/${encodeURIComponent(id)}`;
  // siempre la versión actual: si el viaje empezó en la app, ya no se puede modificar
  const {
    data: guia,
    isLoading,
    isError,
    error,
    refetch,
  } = useObtenerGuiaQuery(id, {
    refetchOnMountOrArgChange: true,
  });

  return (
    <Stack gap="md">
      <Link href={rutaDetalle} className={detalle.volver}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <IconArrowLeft size={18} />
          {t("guias.modificar.cancel")}
        </span>
      </Link>

      {isError && (
        <Alert color="red" variant="light" radius="md" role="alert">
          <Stack gap="sm" align="flex-start">
            <Text size="sm">
              {esNoEncontrada(error)
                ? t("guias.detalle.notFound")
                : t("guias.detalle.error")}
            </Text>
            {!esNoEncontrada(error) && (
              <Button
                variant="light"
                color="red"
                size="xs"
                onClick={() => refetch()}
              >
                {t("guias.detalle.retry")}
              </Button>
            )}
          </Stack>
        </Alert>
      )}

      {isLoading && (
        <Stack
          gap="lg"
          aria-busy="true"
          aria-label={t("guias.detalle.loading")}
        >
          <Skeleton height={48} radius="md" />
          <Skeleton height={260} radius="md" />
        </Stack>
      )}

      {guia &&
        (esModificable(guia) ? (
          // la key descarta lo editado si la guía cambia por otro lado (otra pestaña)
          <FormularioModificarGuia
            key={guia.id}
            guia={guia}
            rutaDetalle={rutaDetalle}
          />
        ) : (
          <Alert
            color="gray"
            variant="light"
            icon={<IconLock />}
            title={t("guias.detalle.lockedTitle")}
          >
            <Stack gap="sm" align="flex-start">
              <Text size="sm">
                {t("guias.alta.errors.GUIA_NO_MODIFICABLE")}
              </Text>
              <Button
                component={Link}
                href={rutaDetalle}
                variant="default"
                size="xs"
              >
                {t("guias.detalle.back")}
              </Button>
            </Stack>
          </Alert>
        ))}
    </Stack>
  );
}

/** Lo que hay que volver a elegir cuando llegue la disponibilidad, con su nombre para el aviso. */
type Pendiente = { id: string; nombre: string } | null;
type Pendientes = { vehiculo: Pendiente; chofer: Pendiente };

function pendiente(id: string | null, nombre: string | null): Pendiente {
  return id ? { id, nombre: nombre ?? "—" } : null;
}

function FormularioModificarGuia({
  guia,
  rutaDetalle,
}: {
  guia: DetalleGuia;
  rutaDetalle: string;
}) {
  const router = useRouter();

  const [paso, setPaso] = useState(0);
  const [consulta, setConsulta] = useState<ConsultaDisponibilidad | null>(null);
  const [vehiculo, setVehiculo] = useState<VehiculoDisponible | null>(null);
  const [chofer, setChofer] = useState<ChoferDisponible | null>(null);
  // lo asignado se vuelve a elegir cuando llega la disponibilidad, si sigue disponible
  const [pendientes, setPendientes] = useState<Pendientes>({
    vehiculo: pendiente(guia.vehiculoId, guia.vehiculoMatricula),
    chofer: pendiente(guia.choferId, nombreChofer(guia)),
  });
  const [perdidos, setPerdidos] = useState<{
    vehiculo: string | null;
    chofer: string | null;
  }>({
    vehiculo: null,
    chofer: null,
  });
  const [
    modificar,
    { isLoading: guardando, error: errorGuardado, reset: limpiarError },
  ] = useModificarGuiaMutation();

  const form = useForm<ValoresGuia>({
    mode: "controlled",
    initialValues: valoresDeGuia(guia),
    validate: VALIDACION_GUIA,
  });

  const alResolverPendiente = useCallback(
    (cual: "vehiculo" | "chofer", disponible: boolean) => {
      const nombre = pendientes[cual]?.nombre ?? null;
      setPendientes((p) => ({ ...p, [cual]: null }));
      setPerdidos((p) => ({ ...p, [cual]: disponible ? null : nombre }));
    },
    [pendientes],
  );

  const continuar = () => {
    // el recorrido se valida en su propio paso
    const invalidos = CAMPOS_DATOS_VIAJE.filter(
      (campo) => form.validateField(campo).hasError,
    );
    if (invalidos.length) return;
    const { fecha, pesoCarga } = form.getValues();
    const nueva: ConsultaDisponibilidad = {
      empresaId: guia.empresaId,
      fecha,
      pesoCarga: Number(pesoCarga),
      guiaId: guia.id,
    };
    const cambio =
      !consulta ||
      consulta.fecha !== nueva.fecha ||
      consulta.pesoCarga !== nueva.pesoCarga;
    if (cambio) {
      // con otra fecha o peso se vuelve a buscar lo elegido en la nueva disponibilidad
      setPendientes((p) => ({
        vehiculo: vehiculo
          ? pendiente(vehiculo.id, vehiculo.matricula)
          : p.vehiculo,
        chofer: chofer
          ? pendiente(chofer.id, `${chofer.apellido}, ${chofer.nombre}`)
          : p.chofer,
      }));
      setPerdidos({ vehiculo: null, chofer: null });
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
      requestAnimationFrame(() =>
        document.getElementById(`guia-${campo}`)?.focus(),
      );
    }
  };

  const guardar = async () => {
    const res = await modificar({
      id: guia.id,
      ...cuerpoGuia(form.getValues(), vehiculo?.id ?? null, chofer?.id ?? null),
    });
    if ("data" in res && res.data) router.push(rutaDetalle);
  };

  const codigoError = codigoDeError(errorGuardado);
  const noModificable = codigoError === "GUIA_NO_MODIFICABLE";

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
          <Group justify="space-between" mt="xl">
            <Button
              component={Link}
              href={rutaDetalle}
              variant="default"
              size="md"
              leftSection={<IconX size={18} />}
            >
              {t("guias.modificar.cancel")}
            </Button>
            <Button
              size="md"
              rightSection={<IconArrowRight size={18} />}
              onClick={continuar}
            >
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
            <Button
              size="md"
              rightSection={<IconArrowRight size={18} />}
              onClick={continuarARecorrido}
            >
              {t("guias.alta.next")}
            </Button>
          </Group>
        </Stepper.Step>

        <Stepper.Step
          label={t("guias.alta.steps.assignment.label")}
          description={t("guias.alta.steps.assignment.description")}
        >
          {perdidos.vehiculo && (
            <Alert
              color="yellow"
              variant="light"
              icon={<IconAlertTriangle />}
              title={t("guias.modificar.previousVehicleTitle")}
              mb="lg"
              withCloseButton
              onClose={() => setPerdidos((p) => ({ ...p, vehiculo: null }))}
            >
              {t("guias.modificar.previousVehicle", {
                matricula: perdidos.vehiculo,
              })}
            </Alert>
          )}
          {perdidos.chofer && (
            <Alert
              color="yellow"
              variant="light"
              icon={<IconAlertTriangle />}
              title={t("guias.modificar.previousDriverTitle")}
              mb="lg"
              withCloseButton
              onClose={() => setPerdidos((p) => ({ ...p, chofer: null }))}
            >
              {t("guias.modificar.previousDriver", { nombre: perdidos.chofer })}
            </Alert>
          )}

          {consulta && (
            <PasoAsignacion
              consulta={consulta}
              vehiculo={vehiculo}
              chofer={chofer}
              onVehiculo={setVehiculo}
              onChofer={setChofer}
              onCambiarFecha={() => volverADatos("fecha")}
              errorGuardado={codigoError}
              pendientes={{
                vehiculoId: pendientes.vehiculo?.id ?? null,
                choferId: pendientes.chofer?.id ?? null,
              }}
              onPendienteResuelto={alResolverPendiente}
            />
          )}

          {errorGuardado && (
            <Alert
              color="red"
              icon={<IconAlertTriangle />}
              title={t("guias.modificar.saveErrorTitle")}
              role="alert"
              mt="lg"
            >
              <Stack gap="sm" align="flex-start">
                <Text size="sm">{mensajeDeError(errorGuardado)}</Text>
                {noModificable && (
                  <Button
                    component={Link}
                    href={rutaDetalle}
                    variant="light"
                    color="red"
                    size="xs"
                  >
                    {t("guias.detalle.back")}
                  </Button>
                )}
              </Stack>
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
            <Button
              size="md"
              leftSection={<IconDeviceFloppy size={18} />}
              loading={guardando}
              disabled={noModificable}
              onClick={guardar}
            >
              {t("guias.modificar.submit")}
            </Button>
          </Group>
        </Stepper.Step>
      </Stepper>
    </Stack>
  );
}
