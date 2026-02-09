import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import Link from 'next/link';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <p className="text-sm text-neutral-700">
          Eingeloggt als <b>{session?.user?.email}</b> ({(session?.user as any)?.role}).
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/rides" className="rounded border px-3 py-2 text-sm hover:bg-neutral-50">Fahrten verwalten</Link>
          <Link href="/pairing" className="rounded border px-3 py-2 text-sm hover:bg-neutral-50">Pairing starten</Link>
        </div>
      </div>
    </div>
  );
}
