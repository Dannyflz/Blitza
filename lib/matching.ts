import { pointToSegmentDistanceKm, haversineKm, type LatLng } from './geo';

export type RideLike = {
  startLat: number; startLng: number;
  endLat: number; endLng: number;
  departAt: Date;
  seats: number;
  pricePerKm: number;
};

export type IntentLike = {
  startLat: number; startLng: number;
  endLat: number; endLng: number;
  earliestAt: Date;
  latestAt: Date;
};

export function scoreMatch(ride: RideLike, intent: IntentLike) {
  const rideA: LatLng = { lat: ride.startLat, lng: ride.startLng };
  const rideB: LatLng = { lat: ride.endLat, lng: ride.endLng };
  const iStart: LatLng = { lat: intent.startLat, lng: intent.startLng };
  const iEnd: LatLng = { lat: intent.endLat, lng: intent.endLng };

  // Distance from rider start/end to ride line segment (straight line approximation)
  const dStart = pointToSegmentDistanceKm(iStart, rideA, rideB);
  const dEnd = pointToSegmentDistanceKm(iEnd, rideA, rideB);

  // Time window fit
  const t = ride.departAt.getTime();
  const early = intent.earliestAt.getTime();
  const late = intent.latestAt.getTime();
  const timePenalty = t < early ? (early - t) : t > late ? (t - late) : 0;

  // Shared km approximation: min(total ride km, direct rider km)
  const rideKm = haversineKm(rideA, rideB);
  const riderKm = haversineKm(iStart, iEnd);
  const sharedKm = Math.max(0, Math.min(rideKm, riderKm));

  // Score: closer is better, timePenalty worse
  const score = 100
    - 10 * (dStart + dEnd)
    - 0.00001 * timePenalty;

  // Cost model
  const platformFee = 0.10;
  // In your rule: rider pays (passengers)/(driver+passengers). For PoC: 1 rider.
  const riderShare = 2 / 3;
  const sharedCost = sharedKm * ride.pricePerKm;

  return {
    score,
    dStart,
    dEnd,
    sharedKm,
    sharedCost,
    riderShare,
    platformFee,
  };
}

export function isCandidate(match: ReturnType<typeof scoreMatch>) {
  // PoC thresholds: within 2 km of route at both ends
  return match.dStart <= 2 && match.dEnd <= 2;
}
