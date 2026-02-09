import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const Ping = z.object({
  lat: z.number(),
  lng: z.number(),
  accuracyM: z.number().optional(),
  speedMps: z.number().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = Ping.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const ping = await prisma.locationPing.create({
    data: {
      userId: (session.user as any).id,
      ...parsed.data,
    },
  });

  return NextResponse.json(ping);
}

export async function GET() {
  // For PoC: show last known location pings (admin/dev view)
  const since = new Date(Date.now() - 1000 * 60 * 15);
  const pings = await prisma.locationPing.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { user: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(pings);
}
