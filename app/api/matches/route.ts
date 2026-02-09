import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { z } from 'zod';
import { scoreMatch, isCandidate } from '@/lib/matching';

const IntentCreate = z.object({
  startLat: z.number(),
  startLng: z.number(),
  endLat: z.number(),
  endLng: z.number(),
  earliestAt: z.string(),
  latestAt: z.string(),
  message: z.string().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json();
  const parsed = IntentCreate.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.message }, { status: 400 });

  const intent = await prisma.rideIntent.create({
    data: {
      ...parsed.data,
      earliestAt: new Date(parsed.data.earliestAt),
      latestAt: new Date(parsed.data.latestAt),
      riderId: (session.user as any).id,
    },
  });

  const rides = await prisma.ride.findMany({
    where: { status: 'OPEN' },
    orderBy: { departAt: 'asc' },
    take: 100,
  });

  const scored = rides
    .map((r) => {
      const s = scoreMatch(
        { ...r, departAt: r.departAt },
        { ...intent, earliestAt: intent.earliestAt, latestAt: intent.latestAt }
      );
      return { ride: r, ...s };
    })
    .filter((x) => isCandidate(x))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  // persist matches
  await prisma.match.createMany({
    data: scored.map((x) => ({
      rideId: x.ride.id,
      intentId: intent.id,
      score: x.score,
      sharedKm: x.sharedKm,
      sharedCost: x.sharedCost,
      riderShare: x.riderShare,
      platformFee: x.platformFee,
    })),
    skipDuplicates: true,
  });

  const matches = await prisma.match.findMany({
    where: { intentId: intent.id },
    include: { ride: { include: { driver: { select: { id: true, name: true } } } } },
    orderBy: { score: 'desc' },
  });

  return NextResponse.json({ intent, matches });
}
