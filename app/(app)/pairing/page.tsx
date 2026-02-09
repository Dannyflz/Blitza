'use client';

import { useEffect, useMemo, useState } from 'react';
import Map from '@/components/Map';

type Match = {
  id: string;
  score: number;
  sharedKm: number;
  sharedCost: number;
  riderShare: number;
  platformFee: number;
  ride: {
    id: string;
    title: string | null;
    type: 'PLANNED' | 'SPONTANEOUS';
    departAt: string;
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
    pricePerKm: number;
    driver: { id: string; name: string | null };
  };
};

export default function PairingPage() {
  const now = useMemo(() => new Date(), []);

  const [startLat, setStartLat] = useState(50.7753);
  const [startLng, setStartLng] = useState(6.0839);
  const [endLat, setEndLat] = useState(50.9375);
  const [endLng, setEndLng] = useState(6.9603);

  const [earliestAt, setEarliestAt] = useState(new Date(now.getTime() + 1000 * 60 * 10).toISOString().slice(0, 16));
  const [latestAt, setLatestAt] = useState(new Date(now.getTime() + 1000 * 60 * 90).toISOString().slice(0, 16));

  const [matches, setMatches] = useState<Match[]>([]);
  const [selected, setSelected] = useState<Match | null>(null);

  async function useMyLocation() {
    if (!('geolocation' in navigator)) {
      alert('Geolocation nicht verfügbar');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setStartLat(pos.coords.latitude);
        setStartLng(pos.coords.longitude);
      },
      () => alert('Kein Zugriff auf Standort'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  async function pingLocation() {
    if (!('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      await fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
          speedMps: pos.coords.speed ?? undefined,
        }),
      });
    });
  }

  async function findMatches(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/matches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startLat,
        startLng,
        endLat,
        endLng,
        earliestAt: new Date(earliestAt).toISOString(),
        latestAt: new Date(latestAt).toISOString(),
        message: 'Hi, könnte ich ein Stück mitfahren?',
      }),
    });
    if (!res.ok) {
      alert('Matching fehlgeschlagen');
      return;
    }
    const data = await res.json();
    setMatches(data.matches);
    setSelected(data.matches?.[0] ?? null);
  }

  useEffect(() => {
    // PoC: push a location ping every 30s while on this page
    const id = window.setInterval(() => pingLocation(), 30000);
    pingLocation();
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function money(x: number) {
    return x.toLocaleString(undefined, { style: 'currency', currency: 'EUR' });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Pairing (Rider-Modus)</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Ziel eingeben</h2>
          <p className="mt-1 text-sm text-neutral-600">
            PoC: Koordinaten statt Adresse. (Nächster Schritt: Geocoding + Autocomplete.)
          </p>

          <form onSubmit={findMatches} className="mt-4 space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>Start (lat)</span>
                <input type="number" className="w-full rounded border px-2 py-2" value={startLat} onChange={(e) => setStartLat(Number(e.target.value))} />
              </label>
              <label className="space-y-1">
                <span>Start (lng)</span>
                <input type="number" className="w-full rounded border px-2 py-2" value={startLng} onChange={(e) => setStartLng(Number(e.target.value))} />
              </label>
              <label className="space-y-1">
                <span>Ziel (lat)</span>
                <input type="number" className="w-full rounded border px-2 py-2" value={endLat} onChange={(e) => setEndLat(Number(e.target.value))} />
              </label>
              <label className="space-y-1">
                <span>Ziel (lng)</span>
                <input type="number" className="w-full rounded border px-2 py-2" value={endLng} onChange={(e) => setEndLng(Number(e.target.value))} />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>Earliest</span>
                <input type="datetime-local" className="w-full rounded border px-2 py-2" value={earliestAt} onChange={(e) => setEarliestAt(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span>Latest</span>
                <input type="datetime-local" className="w-full rounded border px-2 py-2" value={latestAt} onChange={(e) => setLatestAt(e.target.value)} />
              </label>
            </div>

            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={useMyLocation} className="rounded border px-3 py-2 hover:bg-neutral-50">
                Standort übernehmen
              </button>
              <button className="rounded bg-neutral-900 px-3 py-2 text-white hover:opacity-90">Matches suchen</button>
            </div>
          </form>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Vorschläge</h2>
            <div className="mt-3 space-y-2">
              {matches.length === 0 && <p className="text-sm text-neutral-600">Noch keine Matches.</p>}
              {matches.map((m) => {
                const total = m.sharedCost;
                const riderPays = total * m.riderShare;
                const platform = riderPays * m.platformFee;
                const driverGets = riderPays - platform;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelected(m)}
                    className={`w-full rounded border p-3 text-left text-sm hover:bg-neutral-50 ${selected?.id === m.id ? 'border-neutral-900' : 'border-neutral-200'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{m.ride.title ?? '(ohne Titel)'}</span>
                      <span className="text-xs text-neutral-600">Score {m.score.toFixed(1)}</span>
                    </div>
                    <div className="mt-1 text-xs text-neutral-600">
                      {new Date(m.ride.departAt).toLocaleString()} • {m.sharedKm.toFixed(1)} km
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs">
                      <div className="rounded bg-neutral-50 p-2">
                        <div className="text-neutral-500">Rider zahlt</div>
                        <div className="font-medium">{money(riderPays)}</div>
                      </div>
                      <div className="rounded bg-neutral-50 p-2">
                        <div className="text-neutral-500">Fee (10%)</div>
                        <div className="font-medium">{money(platform)}</div>
                      </div>
                      <div className="rounded bg-neutral-50 p-2">
                        <div className="text-neutral-500">Driver erhält</div>
                        <div className="font-medium">{money(driverGets)}</div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Karte</h2>
            <div className="mt-3">
              <Map
                start={selected ? { lat: selected.ride.startLat, lng: selected.ride.startLng } : { lat: startLat, lng: startLng }}
                end={selected ? { lat: selected.ride.endLat, lng: selected.ride.endLng } : { lat: endLat, lng: endLng }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
