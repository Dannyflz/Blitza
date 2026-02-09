'use client';

import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';

export default function Nav() {
  const { data } = useSession();
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-semibold">Hitchhike PoC</Link>
        <nav className="flex items-center gap-3 text-sm">
          <Link href="/docs" className="hover:underline">Docs</Link>
          {data?.user ? (
            <>
              <Link href="/dashboard" className="hover:underline">Dashboard</Link>
              <Link href="/rides" className="hover:underline">Fahrten</Link>
              <Link href="/pairing" className="hover:underline">Pairing</Link>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="rounded border px-2 py-1 hover:bg-neutral-50"
              >
                Logout
              </button>
            </>
          ) : (
            <Link href="/login" className="rounded border px-2 py-1 hover:bg-neutral-50">Login</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
