"use client";

import { useEffect, useRef } from "react";
import { Circle, useMap } from "@vis.gl/react-google-maps";
import type { Location } from "./location";
import { toLatLng } from "./to-lat-lng";

/** Círculo a dibujar sobre el mapa (p. ej. una zona de filtro). */
export interface MapCircle {
  /** Identifica el círculo entre los del mapa. */
  id: string;
  center: Location;
  radiusMeters: number;
  /**
   * Se puede mover arrastrándolo y cambiar el radio desde el borde; cada
   * cambio llega por onChange.
   */
  editable?: boolean;
  onChange?: (circle: { center: Location; radiusMeters: number }) => void;
  /**
   * Encuadra el mapa en el círculo cuando cambia desde afuera (un clic, un
   * lugar buscado, el radio escrito), no mientras se lo arrastra.
   */
  fitBounds?: boolean;
  /** Color del borde y del relleno; por defecto, el azul institucional. */
  color?: string;
}

const COLOR_POR_DEFECTO = "#25418e";
const MARGEN_ENCUADRE_PX = 48;
const EPSILON_GRADOS = 1e-9;
const EPSILON_METROS = 1e-3;

type Valor = { lat: number; lng: number; radio: number };

function iguales(a: Valor | null, b: Valor): boolean {
  return (
    a !== null &&
    Math.abs(a.lat - b.lat) < EPSILON_GRADOS &&
    Math.abs(a.lng - b.lng) < EPSILON_GRADOS &&
    Math.abs(a.radio - b.radio) < EPSILON_METROS
  );
}

export function EditableCircle({
  center,
  radiusMeters,
  editable = false,
  onChange,
  fitBounds = false,
  color = COLOR_POR_DEFECTO,
}: MapCircle) {
  const map = useMap();
  // Último valor que salió del mapa (arrastre): ese no se re-encuadra
  const ultimoDelMapa = useRef<Valor | null>(null);
  const actual: Valor = {
    lat: center.latitude,
    lng: center.longitude,
    radio: radiusMeters,
  };

  useEffect(() => {
    if (!map || !fitBounds) return;
    const valor = { lat: center.latitude, lng: center.longitude, radio: radiusMeters };
    if (iguales(ultimoDelMapa.current, valor)) return;
    const limites = new google.maps.Circle({
      center: { lat: valor.lat, lng: valor.lng },
      radius: valor.radio,
    }).getBounds();
    if (limites) map.fitBounds(limites, MARGEN_ENCUADRE_PX);
  }, [map, fitBounds, center.latitude, center.longitude, radiusMeters]);

  // Google dispara center_changed/radius_changed también cuando el cambio
  // viene de las props: solo se avisa si difiere de lo que ya hay
  const emitir = (nuevo: Valor) => {
    if (!onChange || iguales(actual, nuevo)) return;
    ultimoDelMapa.current = nuevo;
    onChange({
      center: { latitude: nuevo.lat, longitude: nuevo.lng },
      radiusMeters: nuevo.radio,
    });
  };

  return (
    <Circle
      center={toLatLng(center)}
      radius={radiusMeters}
      strokeColor={color}
      strokeOpacity={0.9}
      strokeWeight={2}
      fillColor={color}
      fillOpacity={editable ? 0.18 : 0.1}
      clickable={editable}
      editable={editable}
      draggable={editable}
      onCenterChanged={(c) => {
        if (c) emitir({ ...actual, lat: c.lat(), lng: c.lng() });
      }}
      onRadiusChanged={(radio) => emitir({ ...actual, radio })}
    />
  );
}
