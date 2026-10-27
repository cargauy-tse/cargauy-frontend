"use client";

import { useState } from "react";
import {
  Anchor,
  Box,
  Button,
  Collapse,
  Group,
  NumberInput,
  Slider,
  Stack,
  Text,
} from "@mantine/core";
import {
  GoogleMap,
  GoogleMapsProvider,
  PlaceAutocompleteInput,
  type Location,
} from "@cargauy/google-maps";
import type { ExtremoViaje, Zona } from "../../features/dashboard/types";
import { t } from "../../i18n";
import classes from "./Dashboard.module.css";

// Centro de Uruguay, con zoom para ver todo el país
const CENTRO_URUGUAY: Location = { latitude: -32.7, longitude: -56.0 };
const ZOOM_PAIS = 6;
const RADIO_POR_DEFECTO_KM = 25;
// El slider cubre lo habitual (el país mide ~500 km); el número llega al máximo del backend
const RADIO_MAXIMO_SLIDER_KM = 300;
export const RADIO_MAXIMO_KM = 1000;
/** Color de cada zona en el mapa y en los filtros (paleta categórica validada). */
export const COLOR_ZONA: Record<ExtremoViaje, string> = {
  origen: "#2a78d6",
  destino: "#eb6834",
};

const MARCAS_RADIO = [10, 50, 100, 200, 300].map((km) => ({ value: km, label: `${km}` }));

type Props = {
  extremo: ExtremoViaje;
  zona: Zona | null;
  /** La zona del otro extremo, para verla de referencia (no se edita). */
  otraZona: Zona | null;
  onAplicar: (zona: Zona) => void;
  onCancelar: () => void;
};

function redondear(n: number, decimales: number): number {
  const f = 10 ** decimales;
  return Math.round(n * f) / f;
}

/**
 * Contenido del modal de zona. El centro se elige buscando un lugar o con un
 * clic en el mapa; después el círculo se arrastra y el radio se ajusta desde
 * el borde, con el slider o escribiéndolo. Se monta cada vez que se abre el
 * modal, así el borrador arranca de la zona aplicada.
 */
export function SelectorZona({ extremo, zona, otraZona, onAplicar, onCancelar }: Props) {
  const [centro, setCentro] = useState<Location | null>(
    zona ? { latitude: zona.latitud, longitude: zona.longitud } : null,
  );
  const [radioKm, setRadioKm] = useState<number | string>(
    zona?.radioKm ?? RADIO_POR_DEFECTO_KM,
  );
  const [lugar, setLugar] = useState("");
  const [coordenadasAbiertas, setCoordenadasAbiertas] = useState(false);

  const radio = typeof radioKm === "number" ? radioKm : Number.parseFloat(radioKm);
  const radioValido = Number.isFinite(radio) && radio > 0 && radio <= RADIO_MAXIMO_KM;

  const cambiarCoordenada = (eje: keyof Location, valor: number | string) => {
    const numero = typeof valor === "number" ? valor : Number.parseFloat(valor);
    if (!Number.isFinite(numero)) return;
    setCentro((actual) => ({ ...(actual ?? CENTRO_URUGUAY), [eje]: numero }));
  };

  return (
    <GoogleMapsProvider>
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {t(extremo === "origen" ? "dashboard.zone.helpOrigin" : "dashboard.zone.helpDestination")}
        </Text>
        <PlaceAutocompleteInput
          id={`dashboard-zona-${extremo}`}
          label={t("dashboard.zone.search")}
          placeholder={t("dashboard.zone.searchPlaceholder")}
          value={lugar}
          onPlaceSelected={(ubicacion, direccion) => {
            setCentro(ubicacion);
            setLugar(direccion?.formattedAddress ?? "");
          }}
          textoSinResultados={t("dashboard.zone.searchEmpty")}
          textoError={t("dashboard.zone.searchError")}
        />
        <Box className={classes.mapa}>
          <GoogleMap
            markers={[]}
            circles={[
              ...(otraZona
                ? [
                    {
                      id: "otra",
                      center: { latitude: otraZona.latitud, longitude: otraZona.longitud },
                      radiusMeters: otraZona.radioKm * 1000,
                      color: COLOR_ZONA[extremo === "origen" ? "destino" : "origen"],
                    },
                  ]
                : []),
              ...(centro && radioValido
                ? [
                    {
                      id: extremo,
                      center: centro,
                      radiusMeters: radio * 1000,
                      color: COLOR_ZONA[extremo],
                      editable: true,
                      fitBounds: true,
                      onChange: (c: { center: Location; radiusMeters: number }) => {
                        setCentro(c.center);
                        setRadioKm(redondear(c.radiusMeters / 1000, 1));
                      },
                    },
                  ]
                : []),
            ]}
            defaultCenter={
              centro ??
              (otraZona ? { latitude: otraZona.latitud, longitude: otraZona.longitud } : CENTRO_URUGUAY)
            }
            defaultZoom={ZOOM_PAIS}
            onMapClick={setCentro}
          />
        </Box>

        {otraZona && (
          <Text size="xs" c="dimmed" mt={-8}>
            {t(extremo === "origen" ? "dashboard.zone.otherDestination" : "dashboard.zone.otherOrigin")}
          </Text>
        )}
        <Group align="flex-end" gap="md" wrap="nowrap">
          <Box style={{ flex: 1 }} pb={22}>
            <Text size="sm" fw={500} mb={6}>
              {t("dashboard.zone.radius")}
            </Text>
            <Slider
              min={1}
              max={RADIO_MAXIMO_SLIDER_KM}
              step={1}
              marks={MARCAS_RADIO}
              value={radioValido ? Math.min(radio, RADIO_MAXIMO_SLIDER_KM) : RADIO_POR_DEFECTO_KM}
              onChange={setRadioKm}
              label={(v) => `${v} km`}
              aria-label={t("dashboard.zone.radius")}
              color={COLOR_ZONA[extremo]}
            />
          </Box>
          <NumberInput
            aria-label={t("dashboard.zone.radius")}
            value={radioKm}
            onChange={setRadioKm}
            min={1}
            max={RADIO_MAXIMO_KM}
            step={5}
            decimalScale={1}
            suffix=" km"
            w={120}
            error={
              radioValido ? undefined : t("dashboard.zone.radiusError", { max: RADIO_MAXIMO_KM })
            }
          />
        </Group>

        <div>
          <Group justify="space-between" gap="xs">
            <Text size="sm" c="dimmed">
              {centro
                ? t("dashboard.zone.center", {
                    lat: centro.latitude.toFixed(4),
                    lng: centro.longitude.toFixed(4),
                  })
                : t("dashboard.zone.noCenter")}
            </Text>
            <Anchor
              component="button"
              type="button"
              size="sm"
              onClick={() => setCoordenadasAbiertas((v) => !v)}
            >
              {t("dashboard.zone.manual")}
            </Anchor>
          </Group>
          <Collapse expanded={coordenadasAbiertas}>
            <Group grow mt="sm">
              <NumberInput
                label={t("dashboard.zone.latitude")}
                value={centro?.latitude ?? ""}
                onChange={(v) => cambiarCoordenada("latitude", v)}
                min={-90}
                max={90}
                decimalScale={6}
                hideControls
              />
              <NumberInput
                label={t("dashboard.zone.longitude")}
                value={centro?.longitude ?? ""}
                onChange={(v) => cambiarCoordenada("longitude", v)}
                min={-180}
                max={180}
                decimalScale={6}
                hideControls
              />
            </Group>
          </Collapse>
        </div>

        <Group justify="flex-end">
          <Button variant="default" onClick={onCancelar}>
            {t("dashboard.zone.cancel")}
          </Button>
          <Button
            disabled={!centro || !radioValido}
            onClick={() =>
              centro &&
              onAplicar({
                latitud: redondear(centro.latitude, 6),
                longitud: redondear(centro.longitude, 6),
                radioKm: radio,
              })
            }
          >
            {t("dashboard.zone.apply")}
          </Button>
        </Group>
      </Stack>
    </GoogleMapsProvider>
  );
}
