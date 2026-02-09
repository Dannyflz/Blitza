import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo1234", 10);

  const [driver, rider] = await Promise.all([
    prisma.user.upsert({
      where: { email: "driver@demo.local" },
      update: {
        name: "Demo Driver",
        passwordHash,
        role: "DRIVER",
      },
      create: {
        email: "driver@demo.local",
        name: "Demo Driver",
        passwordHash,
        role: "DRIVER", // String statt Enum
      },
    }),
    prisma.user.upsert({
      where: { email: "rider@demo.local" },
      update: {
        name: "Demo Rider",
        passwordHash,
        role: "RIDER",
      },
      create: {
        email: "rider@demo.local",
        name: "Demo Rider",
        passwordHash,
        role: "RIDER", // String statt Enum
      },
    }),
  ]);

  // Optional: Ride nur anlegen, wenn es noch keinen ähnlichen Demo-Ride gibt
  const existingRide = await prisma.ride.findFirst({
    where: {
      driverId: driver.id,
      title: "Pendeln Aachen → Köln",
    },
    select: { id: true },
  });

  if (!existingRide) {
    // Aachen -> Köln (rough)
    await prisma.ride.create({
      data: {
        type: "PLANNED", // String statt Enum
        status: "OPEN",  // String statt Enum (falls du status default hast, optional)
        driverId: driver.id,
        title: "Pendeln Aachen → Köln",
        startLat: 50.7753,
        startLng: 6.0839,
        endLat: 50.9375,
        endLng: 6.9603,
        departAt: new Date(Date.now() + 1000 * 60 * 60 * 3),
        recurrence: "WEEKLY:MO,TU,WE,TH,FR",
        seats: 3,
        pricePerKm: 0.30,
        note: "PoC: Gerade als Route.",
      },
    });
  }

  console.log("Seed complete:", { driver: driver.email, rider: rider.email });
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
