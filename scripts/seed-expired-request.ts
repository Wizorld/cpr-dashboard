import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function seed() {
  // Find an admin
  const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
  if (!admin) {
    console.log("No admin found. Create an admin first.");
    await prisma.$disconnect();
    return;
  }

  // Find available stock
  const stockItem = await prisma.deviceStock.findFirst({ where: { status: "AVAILABLE" } });
  if (!stockItem) {
    console.log("No available stock. Run seed-stock first.");
    await prisma.$disconnect();
    return;
  }

  // Create a delivered request with expired subscription (end date: Feb 6, 2026)
  const request = await prisma.deviceRequest.create({
    data: {
      quantity: 1,
      days: 30,
      status: "DELIVERED",
      deliveredAt: new Date("2026-01-07T10:00:00Z"),
      requestedById: admin.id,
    },
  });

  // Create device slot
  const device = await prisma.device.create({
    data: {
      slotLabel: "Device 1",
      deviceId: stockItem.deviceId,
      verificationId: stockItem.verificationId,
      status: "EXPIRED",
      requestId: request.id,
    },
  });

  // Create expired subscription (end date: Feb 6, 2026 - yesterday)
  await prisma.subscription.create({
    data: {
      deviceId: device.id,
      startDate: new Date("2026-01-07T00:00:00Z"),
      endDate: new Date("2026-02-06T23:59:59Z"),
      status: "EXPIRED",
    },
  });

  // Mark stock as assigned
  await prisma.deviceStock.update({
    where: { id: stockItem.id },
    data: { status: "ASSIGNED", assignedTo: device.id },
  });

  console.log(`Created expired request for admin: ${admin.email}`);
  console.log(`Request ID: ${request.id}`);
  console.log(`Device: ${stockItem.deviceId}`);
  console.log(`Subscription ended: Feb 6, 2026 (ready for return)`);

  await prisma.$disconnect();
}

seed();
