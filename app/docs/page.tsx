import Link from 'next/link';

export default function DocsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">PoC-Doku (kurz)</h1>
      <div className="space-y-3 text-sm text-neutral-700">
        <p>
          Dieser PoC ist bewusst pragmatisch: wir approximieren Routen als Gerade (Start → Ziel) und matchen
          über <b>Distanz + Zeitfenster</b>. Für ein echtes Produkt würdest du Routing (Polyline),
          Background-Location, Push, Betrugsschutz, Identitätsprüfung und rechtliche Einordnung erweitern.
        </p>
        <p>
          Siehe <Link className="underline" href="/">Home</Link> und <Link className="underline" href="/dashboard">Dashboard</Link>.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Was ist drin?</h2>
        <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-1">
          <li>Auth (Demo): E-Mail + Passwort via NextAuth Credentials</li>
          <li>Geolocation im Browser (Rider/Driver: Standort einmalig abfragen)</li>
          <li>Planned Rides + Rider Requests</li>
          <li>Matching-API (Haversine + Zeitfenster)</li>
          <li>Preisformel (km-Satz + 10% Fee) als Preview</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Nächste sinnvolle Schritte</h2>
        <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-1">
          <li>Routen über Routing-API (z. B. OSRM) als Polyline speichern</li>
          <li>Route-Overlap: Punkt-zu-Polyline + Detour-Kosten</li>
          <li>Push Notifications (Web Push) & PWA-Installation</li>
          <li>Identity & Safety: Verifizierung, Reporting/Block, Notfall-Button</li>
          <li>Datenschutz: Minimierung, Verschlüsselung, Löschfristen</li>
        </ul>
      </section>
    </div>
  );
}
