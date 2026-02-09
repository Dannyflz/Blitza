import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';

const RideCreate = z.object({
  type: z.enum(['PLANNED', 'SPONTANEOUS']),
  title: z.string().optional(),
  note: z.string().optional(),
  startLat: z.number(),
  startLng: z.number(),
  endLat: z.number(),
  endLng: z.number(),
  departAt: z.string(),
  recurrence: z.string().optional(),
  seats: z.number().int().min(1).max(8).default(3),
  pricePerKm: z.number().min(0.05).max(2).default(0.30),
});

export async function GET() {
  const rides = await prisma.ride.findMany({
    orderBy: { departAt: 'asc' },
    take: 50,
    include: { driver: { select: { id: true, name: true, email: true } } },
  });
  return NextResponse.json(rides);
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = RideCreate.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const ride = await prisma.ride.create({
    data: {
      ...parsed.data,
      departAt: new Date(parsed.data.departAt),
      driverId: (session.user as any).id,
    },
  });

  return NextResponse.json(ride);
}
