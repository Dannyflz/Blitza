import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Hitchhike / Carpool PoC</h1>
      <p className="text-neutral-700">
        Ziel: geplante und spontane Mitfahrgelegenheiten matchen (ohne Taxi-Funktion). Dieser PoC
        implementiert: Auth, Fahrten anlegen, Ride-Intent starten, Matching + Kostenmodell.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Demo-Accounts</h2>
          <ul className="mt-2 text-sm text-neutral-700">
            <li>Driver: driver@demo.local / demo1234</li>
            <li>Rider: rider@demo.local / demo1234</li>
          </ul>
          <div className="mt-4">
            <Link className="rounded border px-3 py-2 text-sm hover:bg-neutral-50" href="/login">
              Zum Login
            </Link>
          </div>
        </div>
        <div className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Nächste Schritte</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-neutral-700">
            <li>Route-Overlap über echte Polylines (Directions API)</li>
            <li>Push Notifications (Web Push / PWA)</li>
            <li>Verifikation, Safety-Features, DSGVO</li>
          </ul>
          <div className="mt-4">
            <Link className="rounded border px-3 py-2 text-sm hover:bg-neutral-50" href="/docs">
              Doku ansehen
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
