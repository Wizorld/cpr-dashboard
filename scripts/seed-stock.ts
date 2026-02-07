import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function seed() {
  const devices = Array.from({ length: 20 }, (_, i) => {
    const num = String(i + 1).padStart(3, "0");
    return {
      deviceId: `CPR-DEV-${num}`,
      name: `CPR Manikin ${num}`,
      status: "AVAILABLE",
    };
  });

  const result = await prisma.deviceStock.createMany({
    data: devices,
    skipDuplicates: true,
  });

  console.log(`Seeded ${result.count} devices into stock.`);
  await prisma.$disconnect();
}

seed();
