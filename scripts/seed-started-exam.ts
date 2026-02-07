import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";
dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function seed() {
  const userId = "cmlb8rxif0006zzrvoog1g04l";
  
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    console.log("User not found!");
    await prisma.$disconnect();
    return;
  }
  console.log("Found user:", user.name, user.email);

  const exam = await prisma.exam.create({
    data: {
      userId,
      tokenId: "demo-token-started",
      status: "STARTED",
      streamingUrl: "https://stream.example.com/live/exam-started",
    },
  });
  console.log("Created STARTED exam:", exam.id);

  await prisma.$disconnect();
}

seed();
