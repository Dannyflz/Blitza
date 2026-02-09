'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Props = {
  start?: { lat: number; lng: number };
  end?: { lat: number; lng: number };
  height?: number;
};

export default function Map({ start, end, height = 360 }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!ref.current || mapRef.current) return;
    const map = L.map(ref.current).setView([50.7753, 6.0839], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);

    const layer = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = layer;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    const points: [number, number][] = [];
    if (start) {
      L.marker([start.lat, start.lng]).addTo(layer).bindPopup('Start');
      points.push([start.lat, start.lng]);
    }
    if (end) {
      L.marker([end.lat, end.lng]).addTo(layer).bindPopup('Ziel');
      points.push([end.lat, end.lng]);
    }
    if (start && end) {
      L.polyline(
        [
          [start.lat, start.lng],
          [end.lat, end.lng],
        ],
        { weight: 4 }
      ).addTo(layer);
    }

    if (points.length === 1) {
      map.setView(points[0], 12);
    } else if (points.length === 2) {
      map.fitBounds(points as any, { padding: [24, 24] });
    }
  }, [start, end]);

  return <div ref={ref} style={{ height }} className="w-full rounded-xl border" />;
}
