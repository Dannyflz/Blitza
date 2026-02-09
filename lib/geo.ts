export type LatLng = { lat: number; lng: number };

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = deg2rad(b.lat - a.lat);
  const dLng = deg2rad(b.lng - a.lng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const c = s1 * s1 + Math.cos(deg2rad(a.lat)) * Math.cos(deg2rad(b.lat)) * s2 * s2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(c)));
}

export function pointToSegmentDistanceKm(p: LatLng, a: LatLng, b: LatLng): number {
  // PoC: project in equirectangular space
  const x = (lng: number) => deg2rad(lng) * Math.cos(deg2rad((a.lat + b.lat) / 2));
  const y = (lat: number) => deg2rad(lat);

  const ax = x(a.lng), ay = y(a.lat);
  const bx = x(b.lng), by = y(b.lat);
  const px = x(p.lng), py = y(p.lat);

  const abx = bx - ax;
  const aby = by - ay;
  const apx = px - ax;
  const apy = py - ay;

  const ab2 = abx * abx + aby * aby;
  const t = ab2 === 0 ? 0 : clamp((apx * abx + apy * aby) / ab2, 0, 1);
  const cx = ax + t * abx;
  const cy = ay + t * aby;

  const dx = px - cx;
  const dy = py - cy;

  const distRad = Math.sqrt(dx * dx + dy * dy);
  return distRad * 6371;
}

function deg2rad(d: number) {
  return (d * Math.PI) / 180;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}
