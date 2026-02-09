import './globals.css';
import Nav from '@/components/Nav';
import Providers from './providers';

export const metadata = {
  title: 'Hitchhike PoC',
  description: 'Carpool/Hitchhike matching proof of concept',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body className="min-h-screen bg-neutral-50 text-neutral-900">
        <Providers>
          <Nav />
          <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
