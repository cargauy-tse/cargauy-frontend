"use client";

import { useMap } from "@vis.gl/react-google-maps";
import { useEffect } from "react";

const FLY_TO_DURATION_MS = 750;
const ZOOM_IN_THRESHOLD = 15;
const ZOOM_IN_TARGET = 17;

function easeInOutQuad(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function animateFlyTo(
  map: google.maps.Map,
  target: google.maps.LatLngLiteral,
  durationMs: number,
): () => void {
  const startCenter = map.getCenter();
  const startZoom = map.getZoom();

  if (!startCenter) {
    map.moveCamera({ center: target });
    return () => {};
  }

  const startLat = startCenter.lat();
  const startLng = startCenter.lng();
  const zoomIn =
    startZoom !== undefined && startZoom < ZOOM_IN_THRESHOLD
      ? { from: startZoom, to: ZOOM_IN_TARGET }
      : null;
  const startTime = performance.now();
  let frameId: number;

  const step = (now: number) => {
    const t = Math.min((now - startTime) / durationMs, 1);
    const eased = easeInOutQuad(t);

    map.moveCamera({
      center: {
        lat: startLat + (target.lat - startLat) * eased,
        lng: startLng + (target.lng - startLng) * eased,
      },
      ...(zoomIn
        ? { zoom: zoomIn.from + (zoomIn.to - zoomIn.from) * eased }
        : {}),
    });

    if (t < 1) {
      frameId = requestAnimationFrame(step);
    }
  };

  frameId = requestAnimationFrame(step);

  return () => cancelAnimationFrame(frameId);
}

export function useFlyToCamera(
  target: google.maps.LatLngLiteral | null,
  durationMs: number = FLY_TO_DURATION_MS,
) {
  const map = useMap();

  useEffect(() => {
    if (!map || !target) return;

    return animateFlyTo(map, target, durationMs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, target?.lat, target?.lng, durationMs]);
}
