import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import * as dotenv from "dotenv";
dotenv.config();

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

function genDepth(dur: number, avg: number) {
  const pts = [];
  for (let t = 0; t <= dur; t += 0.5) {
    const v = avg + Math.sin(t * 3.5) * 15 + (Math.random() - 0.5) * 6;
    pts.push({ time: parseFloat(t.toFixed(1)), value: parseFloat(Math.max(0, Math.min(80, v)).toFixed(1)) });
  }
  return pts;
}

function genRate(dur: number, avg: number) {
  const pts = [];
  for (let t = 0; t <= dur; t += 2) {
    const v = avg + Math.sin(t * 0.1) * 8 + (Math.random() - 0.5) * 10;
    pts.push({ time: t, value: parseFloat(Math.max(60, Math.min(140, v)).toFixed(0)) });
  }
  return pts;
}

async function seed() {
  const userId = "cmlb87sy10006ourvlo59bj18";
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) { console.log("User not found!"); await prisma.$disconnect(); return; }
  console.log("Found user:", user.name, user.email);

  const exam1 = await prisma.exam.create({
    data: {
      userId,
      tokenId: "demo-token",
      status: "STARTED",
      streamingUrl: "https://stream.example.com/live/exam-001",
    },
  });
  console.log("Created STARTED exam:", exam1.id);

  const exam2 = await prisma.exam.create({
    data: {
      userId,
      tokenId: "demo-token-2",
      status: "COMPLETED",
      avgDepth: 54.2,
      avgRate: 112,
      score: 88,
      duration: 120,
      depthData: genDepth(120, 54.2),
      rateData: genRate(120, 112),
      completedAt: new Date(),
    },
  });
  console.log("Created COMPLETED exam:", exam2.id);

  await prisma.$disconnect();
}

seed();
