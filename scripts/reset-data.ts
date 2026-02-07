import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function reset() {
  // Delete in order respecting foreign keys
  await prisma.exam.deleteMany();
  await prisma.activationToken.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.device.deleteMany();
  await prisma.deviceRequest.deleteMany();
  await prisma.deviceStock.deleteMany();

  // Delete trainee users only (keep ADMIN, SYSTEM_ADMIN, etc.)
  await prisma.user.deleteMany({ where: { role: "TRAINEE" } });

  console.log("Reset complete. Users (non-trainee) preserved.");

  // Re-seed stock
  const devices = Array.from({ length: 20 }, (_, i) => {
    const num = String(i + 1).padStart(3, "0");
    return { deviceId: `CPR-DEV-${num}`, verificationId: `VER-${num}`, name: `CPR Manikin ${num}`, status: "AVAILABLE" };
  });
  const result = await prisma.deviceStock.createMany({ data: devices, skipDuplicates: true });
  console.log(`Re-seeded ${result.count} stock devices.`);

  await prisma.$disconnect();
}

reset();
