'use client';

import { useEffect, useState } from 'react';
import Map from '@/components/Map';

type Ride = {
  id: string;
  type: 'PLANNED' | 'SPONTANEOUS';
  title: string | null;
  note: string | null;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  departAt: string;
  recurrence: string | null;
  seats: number;
  pricePerKm: number;
  driver: { id: string; name: string | null; email: string };
};

export default function RidesPage() {
  const [rides, setRides] = useState<Ride[]>([]);
  const [selected, setSelected] = useState<Ride | null>(null);

  const [form, setForm] = useState({
    type: 'PLANNED' as 'PLANNED' | 'SPONTANEOUS',
    title: 'Meine Fahrt',
    note: '',
    startLat: 50.7753,
    startLng: 6.0839,
    endLat: 50.9375,
    endLng: 6.9603,
    departAt: new Date(Date.now() + 1000 * 60 * 60).toISOString().slice(0, 16),
    recurrence: 'WEEKLY:MO,TU,WE,TH,FR',
    seats: 3,
    pricePerKm: 0.3,
  });

  async function load() {
    const res = await fetch('/api/rides');
    const data = await res.json();
    setRides(data);
    if (!selected && data.length) setSelected(data[0]);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function createRide(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      ...form,
      departAt: new Date(form.departAt).toISOString(),
    };
    const res = await fetch('/api/rides', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      alert('Fehler beim Anlegen');
      return;
    }
    await load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Fahrten</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Neue Fahrt anlegen</h2>
          <form onSubmit={createRide} className="mt-4 space-y-3 text-sm">
            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>Typ</span>
                <select
                  className="w-full rounded border px-2 py-2"
                  value={form.type}
                  onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as any }))}
                >
                  <option value="PLANNED">Geplant</option>
                  <option value="SPONTANEOUS">Spontan</option>
                </select>
              </label>
              <label className="space-y-1">
                <span>Abfahrt</span>
                <input
                  type="datetime-local"
                  className="w-full rounded border px-2 py-2"
                  value={form.departAt}
                  onChange={(e) => setForm((f) => ({ ...f, departAt: e.target.value }))}
                />
              </label>
            </div>

            <label className="space-y-1 block">
              <span>Titel</span>
              <input
                className="w-full rounded border px-2 py-2"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>Start (lat)</span>
                <input
                  type="number"
                  className="w-full rounded border px-2 py-2"
                  value={form.startLat}
                  onChange={(e) => setForm((f) => ({ ...f, startLat: Number(e.target.value) }))}
                />
              </label>
              <label className="space-y-1">
                <span>Start (lng)</span>
                <input
                  type="number"
                  className="w-full rounded border px-2 py-2"
                  value={form.startLng}
                  onChange={(e) => setForm((f) => ({ ...f, startLng: Number(e.target.value) }))}
                />
              </label>
              <label className="space-y-1">
                <span>Ziel (lat)</span>
                <input
                  type="number"
                  className="w-full rounded border px-2 py-2"
                  value={form.endLat}
                  onChange={(e) => setForm((f) => ({ ...f, endLat: Number(e.target.value) }))}
                />
              </label>
              <label className="space-y-1">
                <span>Ziel (lng)</span>
                <input
                  type="number"
                  className="w-full rounded border px-2 py-2"
                  value={form.endLng}
                  onChange={(e) => setForm((f) => ({ ...f, endLng: Number(e.target.value) }))}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span>Sitze</span>
                <input
                  type="number"
                  className="w-full rounded border px-2 py-2"
                  value={form.seats}
                  onChange={(e) => setForm((f) => ({ ...f, seats: Number(e.target.value) }))}
                />
              </label>
              <label className="space-y-1">
                <span>€/km (PoC)</span>
                <input
                  type="number"
                  step="0.01"
                  className="w-full rounded border px-2 py-2"
                  value={form.pricePerKm}
                  onChange={(e) => setForm((f) => ({ ...f, pricePerKm: Number(e.target.value) }))}
                />
              </label>
            </div>

            <label className="space-y-1 block">
              <span>Recurrence (optional)</span>
              <input
                className="w-full rounded border px-2 py-2"
                value={form.recurrence}
                onChange={(e) => setForm((f) => ({ ...f, recurrence: e.target.value }))}
              />
            </label>

            <label className="space-y-1 block">
              <span>Notiz (optional)</span>
              <input
                className="w-full rounded border px-2 py-2"
                value={form.note}
                onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
              />
            </label>

            <button className="rounded bg-neutral-900 px-3 py-2 text-white hover:opacity-90">Anlegen</button>
          </form>
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Vorhandene Fahrten</h2>
            <div className="mt-3 space-y-2">
              {rides.map((r) => (
                <button
                  key={r.id}
                  onClick={() => setSelected(r)}
                  className={`w-full rounded border p-3 text-left text-sm hover:bg-neutral-50 ${
                    selected?.id === r.id ? 'border-neutral-900' : 'border-neutral-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{r.title ?? '(ohne Titel)'}</span>
                    <span className="text-xs text-neutral-600">{r.type}</span>
                  </div>
                  <div className="mt-1 text-xs text-neutral-600">
                    {new Date(r.departAt).toLocaleString()}
                  </div>
                  <div className="mt-1 text-xs text-neutral-600">Driver: {r.driver.name ?? r.driver.email}</div>
                </button>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="font-semibold">Karte (Geraden-Route)</h2>
            <div className="mt-3">
              <Map
                start={selected ? { lat: selected.startLat, lng: selected.startLng } : undefined}
                end={selected ? { lat: selected.endLat, lng: selected.endLng } : undefined}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
