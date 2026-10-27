"use client";

import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Group,
  Paper,
  Stack,
  Text,
  Title,
  useMantineTheme,
} from "@mantine/core";
import { IconAlertTriangle, IconMapPin, IconRoute } from "@tabler/icons-react";
import {
  GoogleMap,
  GoogleMapsProvider,
  PlaceAutocompleteInput,
  useReverseGeocode,
  type ComputedRoute,
  type Location,
  type MapMarkerItem,
  type ResolvedPlaceAddress,
} from "@cargauy/google-maps";
import { t, type I18nKey } from "../../i18n";
import {
  direccionParaGuia,
  formatearDuracion,
  formatearKm,
  type FormGuia,
} from "./formulario";
import classes from "./AltaGuia.module.css";

type Punto = "origen" | "destino";

const PUNTOS: Punto[] = ["origen", "destino"];

export function PasoRecorrido({ form }: { form: FormGuia }) {
  return (
    <GoogleMapsProvider>
      <Recorrido form={form} />
    </GoogleMapsProvider>
  );
}

function Recorrido({ form }: { form: FormGuia }) {
  const theme = useMantineTheme();
  const color = theme.colors[theme.primaryColor][theme.primaryShade as number];
  const reverseGeocode = useReverseGeocode();
  const [eligiendo, setEligiendo] = useState<Punto | null>(null);
  const [ultimo, setUltimo] = useState<Punto | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  const fijarPunto = (
    punto: Punto,
    ubicacion: Location,
    direccion: string,
    envio: string,
  ) => {
    form.setFieldValue(punto, direccion);
    form.setFieldValue(`${punto}Envio`, envio);
    form.setFieldValue(`${punto}Latitud`, ubicacion.latitude);
    form.setFieldValue(`${punto}Longitud`, ubicacion.longitude);
    setUltimo(punto);
  };

  const alElegirDireccion = (
    punto: Punto,
    ubicacion: Location,
    direccion: ResolvedPlaceAddress | null,
  ) => {
    setAviso(null);
    fijarPunto(
      punto,
      ubicacion,
      direccion?.formattedAddress ?? form.getValues()[punto],
      direccion ? direccionParaGuia(direccion) : "",
    );
  };

  const alClickearMapa = async (ubicacion: Location) => {
    if (!eligiendo) return;
    const punto = eligiendo;
    setEligiendo(null);
    const { address } = await reverseGeocode(ubicacion);
    setAviso(address ? null : t("guias.alta.route.addressNotFound"));
    fijarPunto(
      punto,
      ubicacion,
      address?.formattedAddress ??
        `${ubicacion.latitude.toFixed(6)}, ${ubicacion.longitude.toFixed(6)}`,
      address ? direccionParaGuia(address) : "",
    );
  };

  const alCalcularRuta = (ruta: ComputedRoute | null) => {
    form.setFieldValue(
      "rutaEsperada",
      ruta && {
        polilinea: ruta.encodedPath,
        distanciaKm: ruta.distanceKm,
        duracionSegundos: ruta.durationSeconds,
      },
    );
    if (ruta) form.clearFieldError("rutaEsperada");
  };

  const valores = form.values;
  const marcadores: MapMarkerItem[] = PUNTOS.flatMap((punto) => {
    const latitude = valores[`${punto}Latitud`];
    const longitude = valores[`${punto}Longitud`];
    if (typeof latitude !== "number" || typeof longitude !== "number")
      return [];
    return [
      {
        id: punto,
        location: { latitude, longitude },
        color,
        title: valores[punto],
      },
    ];
  });

  const origen = marcadores.find((m) => m.id === "origen");
  const destino = marcadores.find((m) => m.id === "destino");
  const ruta =
    origen && destino
      ? {
          origin: origen.location,
          destination: destino.location,
          color,
          onRouteComputed: alCalcularRuta,
        }
      : undefined;
  const rutaEsperada = valores.rutaEsperada;

  return (
    <Stack gap={0}>
      <Paper
        withBorder
        p="xl"
        radius="md"
        className={`${classes.card} ${classes.cardSobreMapa}`}
      >
        <Group gap="md" mb="lg" wrap="nowrap">
          <Box className={classes.sectionIcon} aria-hidden>
            <IconMapPin size={24} />
          </Box>
          <Title order={2} size="h4">
            {t("guias.alta.sections.route")}
          </Title>
        </Group>

        <Group align="stretch" gap="xl" wrap="nowrap">
          {PUNTOS.flatMap((punto, i) => [
            i > 0 ? <Divider key="divisor" orientation="vertical" /> : null,
            <Stack key={punto} gap="sm" style={{ flex: 1, minWidth: 0 }}>
              <PlaceAutocompleteInput
                id={`guia-${punto}`}
                size="md"
                label={t(`guias.alta.fields.${punto}.label` as I18nKey)}
                placeholder={t("guias.alta.route.addressPlaceholder")}
                withAsterisk
                value={valores[punto]}
                error={form.errors[punto]}
                onPlaceSelected={(ubicacion, direccion) =>
                  alElegirDireccion(punto, ubicacion, direccion)
                }
                onSelectionError={() =>
                  setAviso(t("guias.alta.route.placeDetailsError"))
                }
                textoSinResultados={t("guias.alta.route.noPlacesFound")}
                textoError={t("guias.alta.route.unexpectedError")}
              />
              <Button
                variant={eligiendo === punto ? "filled" : "light"}
                leftSection={<IconMapPin size={18} />}
                onClick={() => setEligiendo(eligiendo === punto ? null : punto)}
              >
                {eligiendo === punto
                  ? t("guias.alta.route.pickingOnMap")
                  : t("guias.alta.route.pickOnMap")}
              </Button>
            </Stack>,
          ])}
        </Group>

        {rutaEsperada && (
          <Group gap="xs" mt="md" c="dimmed">
            <IconRoute size={18} aria-hidden />
            <Text size="sm">
              {t("guias.alta.route.estimate", {
                distancia: formatearKm(rutaEsperada.distanciaKm),
                duracion: formatearDuracion(rutaEsperada.duracionSegundos),
              })}
            </Text>
          </Group>
        )}

        {form.errors.rutaEsperada && (
          <Alert color="red" icon={<IconAlertTriangle />} role="alert" mt="md">
            <Text size="sm">{form.errors.rutaEsperada}</Text>
          </Alert>
        )}

        {aviso && (
          <Alert
            color="yellow"
            icon={<IconAlertTriangle />}
            role="alert"
            mt="md"
          >
            <Text size="sm">{aviso}</Text>
          </Alert>
        )}
      </Paper>

      <Box h={640}>
        <GoogleMap
          markers={marcadores}
          selectedMarkerId={ruta ? null : ultimo}
          route={ruta}
          className={classes.mapaBajoCard}
          onMapClick={eligiendo ? alClickearMapa : undefined}
        />
      </Box>
    </Stack>
  );
}
